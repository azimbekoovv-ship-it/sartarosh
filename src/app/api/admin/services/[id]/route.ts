import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { services } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

const updateServiceSchema = z.object({
  title: z.string().trim().min(2).optional(),
  category: z.enum(["haircuts", "beard", "complex"]).optional(),
  description: z.string().trim().min(2).optional(),
  priceUzs: z.number().int().min(0).optional(),
  durationMin: z.number().int().min(5).max(300).optional(),
  sortOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number.parseInt(id, 10);
  if (!Number.isFinite(numericId)) {
    return NextResponse.json({ error: "Неверный ID" }, { status: 400 });
  }

  try {
    await ensureDatabaseReady();
    const body = await request.json();
    const parsed = updateServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(services)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(services.id, numericId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/tg");

    return NextResponse.json({ service: updated });
  } catch (err) {
    console.error("PATCH /api/admin/services/[id] failed:", err);
    return NextResponse.json(
      { error: "Не удалось обновить услугу" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number.parseInt(id, 10);
  if (!Number.isFinite(numericId)) {
    return NextResponse.json({ error: "Неверный ID" }, { status: 400 });
  }

  await ensureDatabaseReady();
  const db = getDb();
  const [deleted] = await db
    .delete(services)
    .where(eq(services.id, numericId))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
  }

  revalidatePath("/");
  revalidatePath("/tg");

  return NextResponse.json({ deletedId: numericId });
}

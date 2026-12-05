import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { mapUserMessage } from "@/db/queries";
import { userMessages } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { formatUzPhone, isValidUzPhone } from "@/lib/format";

const updateMessageSchema = z.object({
  clientName: z.string().trim().min(2).optional(),
  phone: z.string().trim().min(9).optional(),
  serviceTitle: z.string().trim().optional(),
  barberName: z.string().trim().optional(),
  preferredDate: z.string().trim().optional(),
  message: z.string().trim().min(1).optional(),
  status: z.enum(["new", "confirmed", "replied", "archived"]).optional(),
  adminNote: z.string().trim().optional(),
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
    const parsed = updateMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 }
      );
    }

    const patch: Record<string, unknown> = {
      ...parsed.data,
      updatedAt: new Date(),
    };
    if (parsed.data.phone) {
      const formatted = formatUzPhone(parsed.data.phone);
      if (!isValidUzPhone(formatted)) {
        return NextResponse.json(
          {
            error:
              "Телефон должен быть в узбекском формате +998 XX XXX-XX-XX",
          },
          { status: 400 }
        );
      }
      patch.phone = formatted;
    }

    const db = getDb();
    const [updated] = await db
      .update(userMessages)
      .set(patch)
      .where(eq(userMessages.id, numericId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Сообщение не найдено" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: mapUserMessage(updated) });
  } catch (err) {
    console.error("PATCH /api/admin/messages/[id] failed:", err);
    return NextResponse.json(
      { error: "Не удалось обновить сообщение" },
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
    .delete(userMessages)
    .where(eq(userMessages.id, numericId))
    .returning();

  if (!deleted) {
    return NextResponse.json(
      { error: "Сообщение не найдено" },
      { status: 404 }
    );
  }

  return NextResponse.json({ deletedId: numericId });
}

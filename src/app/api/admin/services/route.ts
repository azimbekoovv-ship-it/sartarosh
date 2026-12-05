import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { asc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { services } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

const createServiceSchema = z.object({
  title: z.string().trim().min(2),
  category: z.enum(["haircuts", "beard", "complex"]),
  description: z.string().trim().min(2),
  priceUzs: z.number().int().min(0),
  durationMin: z.number().int().min(5).max(300),
  sortOrder: z.number().int().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }
  await ensureDatabaseReady();
  const db = getDb();
  const rows = await db
    .select()
    .from(services)
    .orderBy(asc(services.sortOrder), asc(services.id));
  return NextResponse.json({ services: rows });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  try {
    await ensureDatabaseReady();
    const body = await request.json();
    const parsed = createServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(services)
      .values({
        title: parsed.data.title,
        category: parsed.data.category,
        description: parsed.data.description,
        priceUzs: parsed.data.priceUzs,
        durationMin: parsed.data.durationMin,
        sortOrder: parsed.data.sortOrder,
        isActive: parsed.data.isActive,
      })
      .returning();

    revalidatePath("/");
    revalidatePath("/tg");

    return NextResponse.json({ service: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/services failed:", err);
    return NextResponse.json(
      { error: "Не удалось создать услугу" },
      { status: 500 }
    );
  }
}

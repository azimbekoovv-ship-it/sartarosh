import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { asc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { barbers } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

const createBarberSchema = z.object({
  name: z.string().trim().min(2),
  role: z.string().trim().min(2),
  experienceYears: z.number().int().min(0).max(60),
  specialty: z.string().trim().min(2),
  bio: z.string().trim().min(2),
  photoUrl: z.string().trim().min(1),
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
    .from(barbers)
    .orderBy(asc(barbers.sortOrder), asc(barbers.id));
  return NextResponse.json({ barbers: rows });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  try {
    await ensureDatabaseReady();
    const body = await request.json();
    const parsed = createBarberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(barbers)
      .values(parsed.data)
      .returning();

    revalidatePath("/");
    revalidatePath("/tg");

    return NextResponse.json({ barber: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/barbers failed:", err);
    return NextResponse.json(
      { error: "Не удалось добавить мастера" },
      { status: 500 }
    );
  }
}

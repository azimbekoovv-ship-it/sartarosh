import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { qaEntries } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { normalizeQuestion } from "@/lib/format";

const createQaSchema = z.object({
  question: z.string().trim().min(2),
  answer: z.string().trim().min(2),
  keywords: z.string().trim().optional().default(""),
  isApproved: z.boolean().optional().default(true),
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
    .from(qaEntries)
    .orderBy(desc(qaEntries.id));

  return NextResponse.json({
    qaEntries: rows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  try {
    await ensureDatabaseReady();
    const body = await request.json();
    const parsed = createQaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 }
      );
    }

    const normalized = normalizeQuestion(parsed.data.question);
    const keywords = parsed.data.keywords || normalized;

    const db = getDb();
    const [created] = await db
      .insert(qaEntries)
      .values({
        question: parsed.data.question,
        normalizedQuestion: normalized,
        answer: parsed.data.answer,
        keywords,
        source: "admin",
        isApproved: parsed.data.isApproved,
        isActive: parsed.data.isActive,
        hitCount: 0,
      })
      .returning();

    return NextResponse.json(
      { qa: { ...created, createdAt: created.createdAt.toISOString() } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/qa failed:", err);
    return NextResponse.json(
      { error: "Не удалось добавить Q&A" },
      { status: 500 }
    );
  }
}

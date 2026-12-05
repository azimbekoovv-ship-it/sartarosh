import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { qaEntries } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { normalizeQuestion } from "@/lib/format";

const updateQaSchema = z.object({
  question: z.string().trim().min(2).optional(),
  answer: z.string().trim().min(2).optional(),
  keywords: z.string().trim().optional(),
  isApproved: z.boolean().optional(),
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
    const parsed = updateQaSchema.safeParse(body);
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
    if (parsed.data.question) {
      patch.normalizedQuestion = normalizeQuestion(parsed.data.question);
    }

    const db = getDb();
    const [updated] = await db
      .update(qaEntries)
      .set(patch)
      .where(eq(qaEntries.id, numericId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
    }

    return NextResponse.json({
      qa: { ...updated, createdAt: updated.createdAt.toISOString() },
    });
  } catch (err) {
    console.error("PATCH /api/admin/qa/[id] failed:", err);
    return NextResponse.json(
      { error: "Не удалось обновить запись Q&A" },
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
    .delete(qaEntries)
    .where(eq(qaEntries.id, numericId))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
  }

  return NextResponse.json({ deletedId: numericId });
}

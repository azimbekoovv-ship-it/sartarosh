import { NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { getPublicSiteData } from "@/db/queries";
import { qaEntries } from "@/db/schema";
import { generateBarbershopAiReply } from "@/lib/ai";
import { normalizeQuestion } from "@/lib/format";
import { findBestQaMatch } from "@/lib/qa-matcher";
import type { QaEntry } from "@/types/cms";

const askSchema = z.object({
  question: z
    .string()
    .trim()
    .min(2, "Введите вопрос (минимум 2 символа)")
    .max(500, "Вопрос слишком длинный"),
});

export async function POST(request: Request) {
  try {
    await ensureDatabaseReady();
    const body = await request.json();
    const parsed = askSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректный вопрос" },
        { status: 400 }
      );
    }

    const question = parsed.data.question;
    const db = getDb();

    const rows = await db
      .select()
      .from(qaEntries)
      .where(eq(qaEntries.isActive, true))
      .orderBy(desc(qaEntries.hitCount), desc(qaEntries.id));

    const mapped: QaEntry[] = rows.map((r) => ({
      id: r.id,
      question: r.question,
      normalizedQuestion: r.normalizedQuestion,
      answer: r.answer,
      keywords: r.keywords,
      source: r.source === "ai" ? "ai" : "admin",
      isApproved: r.isApproved,
      isActive: r.isActive,
      hitCount: r.hitCount,
      createdAt: r.createdAt.toISOString(),
    }));

    const matched = findBestQaMatch(question, mapped);

    if (matched) {
      await db
        .update(qaEntries)
        .set({
          hitCount: sql`${qaEntries.hitCount} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(qaEntries.id, matched.id));

      return NextResponse.json({
        answer: matched.answer,
        source: "admin_db",
        savedToDb: false,
        matchedQaId: matched.id,
      });
    }

    const siteData = await getPublicSiteData();
    const aiReply = await generateBarbershopAiReply(question, {
      settings: siteData.settings,
      services: siteData.services,
      barbers: siteData.barbers,
    });

    const normalized = normalizeQuestion(question);
    const [inserted] = await db
      .insert(qaEntries)
      .values({
        question,
        normalizedQuestion: normalized,
        answer: aiReply.answer,
        keywords: normalized,
        source: "ai",
        isApproved: false,
        isActive: true,
        hitCount: 1,
      })
      .returning();

    return NextResponse.json({
      answer: aiReply.answer,
      source: "ai_agent",
      provider: aiReply.provider,
      savedToDb: true,
      matchedQaId: inserted.id,
    });
  } catch (err) {
    console.error("POST /api/assistant/ask failed:", err);
    return NextResponse.json(
      { error: "Не удалось получить ответ ассистента" },
      { status: 500 }
    );
  }
}

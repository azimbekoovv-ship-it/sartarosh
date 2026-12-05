import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { mapUserMessage } from "@/db/queries";
import { userMessages } from "@/db/schema";
import { formatUzPhone, isValidUzPhone } from "@/lib/format";
import { sendTelegramFeedbackNotification } from "@/lib/telegram";

const createMessageSchema = z.object({
  clientName: z.string().trim().min(2, "Укажите имя (минимум 2 символа)"),
  phone: z.string().trim().min(9, "Укажите номер телефона в формате +998"),
  serviceTitle: z.string().trim().optional().default(""),
  barberName: z.string().trim().optional().default(""),
  preferredDate: z.string().trim().optional().default(""),
  message: z.string().trim().min(1, "Введите текст сообщения"),
  source: z
    .enum(["web", "telegram_mini_app"])
    .optional()
    .default("web"),
});

export async function POST(request: Request) {
  try {
    await ensureDatabaseReady();
    const body = await request.json();
    const parsed = createMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 }
      );
    }

    const formattedPhone = formatUzPhone(parsed.data.phone);
    if (!isValidUzPhone(formattedPhone)) {
      return NextResponse.json(
        {
          error:
            "Введите корректный номер Узбекистана в формате +998 XX XXX-XX-XX",
        },
        { status: 400 }
      );
    }

    const db = getDb();
    const [inserted] = await db
      .insert(userMessages)
      .values({
        clientName: parsed.data.clientName,
        phone: formattedPhone,
        serviceTitle: parsed.data.serviceTitle,
        barberName: parsed.data.barberName,
        preferredDate: parsed.data.preferredDate,
        message: parsed.data.message,
        source: parsed.data.source,
        status: "new",
        adminNote: "",
        telegramSent: false,
        telegramMessageId: "",
      })
      .returning();

    const tgResult = await sendTelegramFeedbackNotification({
      id: inserted.id,
      clientName: inserted.clientName,
      phone: inserted.phone,
      serviceTitle: inserted.serviceTitle,
      barberName: inserted.barberName,
      preferredDate: inserted.preferredDate,
      message: inserted.message,
      source: inserted.source,
    });

    let finalRow = inserted;
    if (tgResult.sent) {
      const [updated] = await db
        .update(userMessages)
        .set({
          telegramSent: true,
          telegramMessageId: tgResult.messageId ?? "",
          updatedAt: new Date(),
        })
        .where(eq(userMessages.id, inserted.id))
        .returning();
      if (updated) finalRow = updated;
    }

    return NextResponse.json(
      {
        message: mapUserMessage(finalRow),
        telegramSent: finalRow.telegramSent,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/messages failed:", err);
    return NextResponse.json(
      { error: "Не удалось сохранить заявку" },
      { status: 500 }
    );
  }
}

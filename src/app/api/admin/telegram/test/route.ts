import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { sendTelegramBotMessage } from "@/lib/telegram";

export async function POST() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim() || "";
  if (!process.env.TELEGRAM_BOT_TOKEN?.trim() || !chatId) {
    return NextResponse.json({
      sent: false,
      message:
        "Задайте TELEGRAM_BOT_TOKEN и TELEGRAM_ADMIN_CHAT_ID в .env.local для отправки в Telegram-бота.",
    });
  }

  const result = await sendTelegramBotMessage(
    chatId,
    "<b>SARTAROSH</b>: тестовое уведомление из админ-панели. Интеграция обратной связи активна."
  );

  if (!result.sent) {
    return NextResponse.json(
      {
        sent: false,
        message: `Ошибка Telegram API: ${result.reason ?? "неизвестно"}`,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    sent: true,
    messageId: result.messageId ?? null,
    message: "Тестовое сообщение успешно отправлено в Telegram-бота.",
  });
}

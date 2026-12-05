import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/db/queries";
import { formatUZS } from "@/lib/format";
import { sendTelegramBotMessage } from "@/lib/telegram";

interface TelegramUpdate {
  message?: {
    message_id?: number;
    text?: string;
    chat?: { id?: number | string };
    from?: { first_name?: string; username?: string };
  };
}

export async function POST(request: Request) {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (expectedSecret) {
    const headerSecret = request.headers.get("x-telegram-bot-api-secret-token");
    if (headerSecret !== expectedSecret) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  try {
    const update = (await request.json()) as TelegramUpdate;
    const text = update.message?.text?.trim() ?? "";
    const chatId = update.message?.chat?.id
      ? String(update.message.chat.id)
      : "";
    const firstName = update.message?.from?.first_name?.trim() || "Гость";

    const siteData = await getPublicSiteData();
    const appUrl = (
      process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000"
    ).replace(/\/$/, "");
    const miniAppUrl = `${appUrl}/tg`;

    const command = text.split(/\s+/)[0]?.toLowerCase() ?? "";
    let replyText = "";
    let replyMarkup: Record<string, unknown> | undefined;

    if (command === "/prices") {
      const lines = siteData.services
        .filter((s) => s.isActive)
        .map(
          (s) =>
            `• ${s.title} — <b>${formatUZS(s.priceUzs)}</b> (${s.durationMin} мин)`
        );
      replyText = [
        `<b>Прайс ${siteData.settings.brandName} (Ташкент)</b>`,
        "",
        ...lines,
        "",
        `Адрес: ${siteData.settings.address}`,
        `Телефон: ${siteData.settings.phone}`,
      ].join("\n");
      replyMarkup = {
        inline_keyboard: [
          [{ text: "Записаться в Mini App", web_app: { url: miniAppUrl } }],
        ],
      };
    } else if (command === "/contacts") {
      replyText = [
        `<b>${siteData.settings.brandName}</b>`,
        `Адрес: ${siteData.settings.address}`,
        `Телефон: ${siteData.settings.phone}`,
        `График: ${siteData.settings.workingHours}`,
      ].join("\n");
    } else {
      replyText = [
        `Здравствуйте, ${firstName}!`,
        `Добро пожаловать в ${siteData.settings.brandName} (${siteData.settings.address}).`,
        "Откройте Telegram Mini App ниже, чтобы посмотреть прайс в сумах, выбрать мастера и записаться.",
        "Команды: /prices — прайс в сумах, /contacts — адрес и телефон.",
      ].join("\n");
      replyMarkup = {
        inline_keyboard: [
          [{ text: "Открыть SARTAROSH Mini App", web_app: { url: miniAppUrl } }],
        ],
      };
    }

    let delivered = false;
    if (chatId && process.env.TELEGRAM_BOT_TOKEN?.trim()) {
      const res = await sendTelegramBotMessage(chatId, replyText, replyMarkup);
      delivered = res.sent;
    }

    return NextResponse.json({
      ok: true,
      command: command || "message",
      delivered,
      replyText,
      miniAppUrl,
    });
  } catch (err) {
    console.error("POST /api/telegram/webhook failed:", err);
    return NextResponse.json(
      { ok: false, error: "Webhook error" },
      { status: 500 }
    );
  }
}

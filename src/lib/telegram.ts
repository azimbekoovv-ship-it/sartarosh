import crypto from "node:crypto";

export interface TelegramFeedbackPayload {
  id: number;
  clientName: string;
  phone: string;
  serviceTitle: string;
  barberName: string;
  preferredDate: string;
  message: string;
  source: string;
}

export interface TelegramSendResult {
  sent: boolean;
  messageId?: string;
  reason?: string;
}

export interface TelegramUserData {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
}

function getTelegramBaseUrl(): string {
  return (
    process.env.TELEGRAM_API_BASE_URL?.trim() || "https://api.telegram.org"
  ).replace(/\/$/, "");
}

export async function sendTelegramBotMessage(
  chatId: string,
  text: string,
  replyMarkup?: Record<string, unknown>
): Promise<TelegramSendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) {
    return { sent: false, reason: "TELEGRAM_BOT_TOKEN не настроен" };
  }
  if (!chatId.trim()) {
    return { sent: false, reason: "Chat ID не задан" };
  }

  try {
    const res = await fetch(
      `${getTelegramBaseUrl()}/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId.trim(),
          text,
          parse_mode: "HTML",
          ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
        }),
      }
    );

    const data = (await res.json()) as {
      ok?: boolean;
      result?: { message_id?: number };
      description?: string;
    };

    if (!res.ok || !data.ok) {
      return {
        sent: false,
        reason: data.description || `HTTP ${res.status}`,
      };
    }

    return {
      sent: true,
      messageId: data.result?.message_id
        ? String(data.result.message_id)
        : undefined,
    };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Network error",
    };
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export async function sendTelegramFeedbackNotification(
  payload: TelegramFeedbackPayload
): Promise<TelegramSendResult> {
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim() || "";
  if (!process.env.TELEGRAM_BOT_TOKEN?.trim() || !chatId) {
    return {
      sent: false,
      reason: "Бот или TELEGRAM_ADMIN_CHAT_ID не настроены",
    };
  }

  const sourceLabel =
    payload.source === "telegram_mini_app" ? "Telegram Mini App" : "Сайт";
  const lines = [
    `<b>SARTAROSH — новая заявка #${payload.id}</b>`,
    `Источник: ${escapeHtml(sourceLabel)}`,
    `Гость: ${escapeHtml(payload.clientName)}`,
    `Телефон: ${escapeHtml(payload.phone)}`,
    payload.serviceTitle
      ? `Услуга: ${escapeHtml(payload.serviceTitle)}`
      : null,
    payload.barberName ? `Мастер: ${escapeHtml(payload.barberName)}` : null,
    payload.preferredDate
      ? `Время: ${escapeHtml(payload.preferredDate)}`
      : null,
    `Сообщение: ${escapeHtml(payload.message)}`,
  ].filter(Boolean);

  return sendTelegramBotMessage(chatId, lines.join("\n"));
}

export function verifyTelegramInitData(
  initData: string,
  botToken: string
): { valid: boolean; user?: TelegramUserData; error?: string } {
  if (!initData.trim() || !botToken.trim()) {
    return { valid: false, error: "Пустые данные initData или botToken" };
  }

  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) {
    return { valid: false, error: "Отсутствует hash в initData" };
  }

  const pairs: string[] = [];
  params.forEach((value, key) => {
    if (key !== "hash") {
      pairs.push(`${key}=${value}`);
    }
  });
  pairs.sort();
  const dataCheckString = pairs.join("\n");

  const secretKey = crypto
    .createHmac("sha256", "WebAppData")
    .update(botToken)
    .digest();

  const expectedHash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  const valid =
    expectedHash.length === hash.length &&
    crypto.timingSafeEqual(
      Buffer.from(expectedHash, "utf8"),
      Buffer.from(hash, "utf8")
    );

  if (!valid) {
    return { valid: false, error: "Неверная подпись Telegram initData" };
  }

  const rawUser = params.get("user");
  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser) as TelegramUserData;
      return { valid: true, user: parsed };
    } catch {
      return { valid: true };
    }
  }

  return { valid: true };
}

import { NextResponse } from "next/server";
import { getDbMode } from "@/db";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000"
  ).replace(/\/$/, "");

  return NextResponse.json({
    dbMode: getDbMode(),
    aiProvider:
      process.env.AI_PROVIDER?.trim().toLowerCase() === "groq"
        ? "groq"
        : "gemini",
    geminiModel: process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite",
    groqModel: process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile",
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    groqConfigured: Boolean(process.env.GROQ_API_KEY?.trim()),
    telegramBotConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim()),
    telegramChatConfigured: Boolean(process.env.TELEGRAM_ADMIN_CHAT_ID?.trim()),
    miniAppUrl: `${appUrl}/tg`,
  });
}

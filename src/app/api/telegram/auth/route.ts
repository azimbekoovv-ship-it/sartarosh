import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyTelegramInitData } from "@/lib/telegram";

const authSchema = z.object({
  initData: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = authSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, error: "Отсутствует initData" },
        { status: 400 }
      );
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!botToken) {
      return NextResponse.json({
        valid: false,
        configured: false,
        error: "TELEGRAM_BOT_TOKEN не задан в окружении",
      });
    }

    const result = verifyTelegramInitData(parsed.data.initData, botToken);
    if (!result.valid) {
      return NextResponse.json(
        { valid: false, configured: true, error: result.error },
        { status: 401 }
      );
    }

    return NextResponse.json({
      valid: true,
      configured: true,
      user: result.user ?? null,
    });
  } catch (err) {
    console.error("POST /api/telegram/auth failed:", err);
    return NextResponse.json(
      { valid: false, error: "Ошибка проверки Telegram initData" },
      { status: 500 }
    );
  }
}

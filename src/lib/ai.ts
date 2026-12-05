import { GoogleGenAI } from "@google/genai";
import { formatUZS } from "@/lib/format";
import type { BarberItem, ServiceItem, SiteSettings } from "@/types/cms";

export interface AiContext {
  settings: SiteSettings;
  services: ServiceItem[];
  barbers: BarberItem[];
}

export interface AiReplyResult {
  answer: string;
  provider: string;
}

function buildSystemInstruction(ctx: AiContext): string {
  const activeServices = ctx.services
    .filter((s) => s.isActive)
    .map((s) => `- ${s.title}: ${formatUZS(s.priceUzs)} (${s.durationMin} мин)`)
    .join("\n");

  const activeBarbers = ctx.barbers
    .filter((b) => b.isActive)
    .map(
      (b) =>
        `- ${b.name} (${b.role}, опыт ${b.experienceYears} лет): ${b.specialty}`
    )
    .join("\n");

  return [
    `Ты — дружелюбный и точный консьерж мужской парикмахерской ${ctx.settings.brandName} в Ташкенте.`,
    "Отвечай кратко (2-4 предложения), по-русски, без выдуманных фактов и эмодзи.",
    "Все цены называй строго в узбекских сумах (сум), телефон — в формате +998.",
    `Адрес: ${ctx.settings.address}`,
    `Телефон: ${ctx.settings.phone}`,
    `График: ${ctx.settings.workingHours}`,
    `Telegram-бот: ${ctx.settings.telegramHandle}`,
    `Оплата: ${ctx.settings.paymentMethods.join(", ")}`,
    "Услуги студии:",
    activeServices,
    "Мастера студии:",
    activeBarbers,
    "Если вопрос касается записи, раннего/позднего визита или индивидуальных пожеланий, предложи оставить заявку в форме на сайте, в Telegram Mini App или позвонить по номеру студии.",
  ].join("\n");
}

async function askGemini(
  question: string,
  systemInstruction: string
): Promise<AiReplyResult | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  const configured =
    process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
  const candidates =
    configured === "gemini-3.1-flash-lite"
      ? ["gemini-3.1-flash-lite", "gemini-3.1-flash-lite-preview"]
      : [configured, "gemini-3.1-flash-lite"];

  for (const model of candidates) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: question,
        config: { systemInstruction },
      });
      const text = response.text?.trim();
      if (text) {
        return { answer: text, provider: model };
      }
    } catch {
      // Переходим к следующей модели или провайдеру
    }
  }
  return null;
}

async function askGroq(
  question: string,
  systemInstruction: string
): Promise<AiReplyResult | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  const model =
    process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";

  try {
    const res = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 300,
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: question },
          ],
        }),
      }
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (text) {
      return { answer: text, provider: `groq:${model}` };
    }
  } catch {
    return null;
  }
  return null;
}

function buildStudioFallbackReply(
  question: string,
  ctx: AiContext
): AiReplyResult {
  const lower = question.toLowerCase();
  const activeServices = ctx.services.filter((s) => s.isActive);
  const matchedService = activeServices.find((s) =>
    lower
      .split(/\s+/)
      .some((w) => w.length >= 4 && s.title.toLowerCase().includes(w))
  );

  if (matchedService) {
    return {
      answer: `Услуга «${matchedService.title}» стоит ${formatUZS(matchedService.priceUzs)} и длится ${matchedService.durationMin} минут. Записаться можно через форму на сайте, в ${ctx.settings.telegramHandle} или по номеру ${ctx.settings.phone}.`,
      provider: "studio-ai-fallback",
    };
  }

  if (
    lower.includes("мастер") ||
    lower.includes("барбер") ||
    lower.includes("тимур") ||
    lower.includes("азамат") ||
    lower.includes("фаррух")
  ) {
    const list = ctx.barbers
      .filter((b) => b.isActive)
      .map((b) => `${b.name} (${b.role})`)
      .join(", ");
    return {
      answer: `В студии ${ctx.settings.brandName} работают мастера: ${list}. Выберите специалиста в блоке «Команда мастеров» или укажите имя при записи по номеру ${ctx.settings.phone}.`,
      provider: "studio-ai-fallback",
    };
  }

  const baseHaircut = activeServices[0];
  const priceHint = baseHaircut
    ? `Базовая услуга «${baseHaircut.title}» стоит ${formatUZS(baseHaircut.priceUzs)}. `
    : "";

  return {
    answer: `Студия ${ctx.settings.brandName} работает по графику: ${ctx.settings.workingHours} (${ctx.settings.address}). ${priceHint}По нестандартным запросам, раннему выезду или индивидуальной укладке оставьте заявку на сайте или позвоните администратору на ${ctx.settings.phone} — мы быстро подтвердим удобное окно.`,
    provider: "studio-ai-fallback",
  };
}

export async function generateBarbershopAiReply(
  question: string,
  ctx: AiContext
): Promise<AiReplyResult> {
  const systemInstruction = buildSystemInstruction(ctx);
  const preferGroq =
    process.env.AI_PROVIDER?.trim().toLowerCase() === "groq";

  const first = preferGroq
    ? await askGroq(question, systemInstruction)
    : await askGemini(question, systemInstruction);
  if (first) return first;

  const second = preferGroq
    ? await askGemini(question, systemInstruction)
    : await askGroq(question, systemInstruction);
  if (second) return second;

  return buildStudioFallbackReply(question, ctx);
}

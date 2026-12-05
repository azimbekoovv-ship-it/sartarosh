"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Send, X } from "lucide-react";
import { normalizeQuestion } from "@/lib/format";
import type { AssistantReply, QaEntry } from "@/types/cms";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  badge?: string;
}

interface AiAssistantWidgetProps {
  qaEntries: QaEntry[];
  onAskServer?: (question: string) => Promise<AssistantReply>;
}

const STARTER_PROMPTS = [
  "Сколько стоит мужская стрижка?",
  "Где вы находитесь?",
  "Комплекс стрижка и борода",
  "Какие способы оплаты?",
];

function matchLocalQa(question: string, qaEntries: QaEntry[]): QaEntry | null {
  const norm = normalizeQuestion(question);
  if (!norm) return null;
  const queryTokens = norm.split(" ").filter((t) => t.length >= 3);

  let best: { entry: QaEntry; score: number } | null = null;

  for (const entry of qaEntries) {
    if (!entry.isActive) continue;
    const entryNorm = entry.normalizedQuestion || normalizeQuestion(entry.question);
    const haystack = `${entryNorm} ${entry.keywords.toLowerCase()}`;

    if (entryNorm === norm || entryNorm.includes(norm) || norm.includes(entryNorm)) {
      return entry;
    }

    let score = 0;
    for (const token of queryTokens) {
      if (haystack.includes(token)) {
        score += 1;
      }
    }

    if (score >= 2 && (!best || score > best.score)) {
      best = { entry, score };
    }
  }

  return best?.entry ?? null;
}

export function AiAssistantWidget({
  qaEntries,
  onAskServer,
}: AiAssistantWidgetProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Здравствуйте. Подскажу цены в сумах, график мастеров и условия записи в SARTAROSH.",
      badge: "Консьерж",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef(0);

  function nextId(prefix: string): string {
    seqRef.current += 1;
    return `${prefix}-${seqRef.current}`;
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  async function askQuestion(rawQuestion: string) {
    const trimmed = rawQuestion.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: nextId("u"),
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      if (onAskServer) {
        const reply = await onAskServer(trimmed);
        setMessages((prev) => [
          ...prev,
          {
            id: nextId("a"),
            role: "assistant",
            text: reply.answer,
            badge:
              reply.source === "admin_db"
                ? "База студии"
                : `AI-консьерж${reply.savedToDb ? " (сохранено в БД)" : ""}`,
          },
        ]);
      } else {
        const matched = matchLocalQa(trimmed, qaEntries);
        if (matched) {
          setMessages((prev) => [
            ...prev,
            {
              id: nextId("a"),
              role: "assistant",
              text: matched.answer,
              badge: "База студии",
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: nextId("a"),
              role: "assistant",
              text: "В локальном предпросмотре точного ответа в базе админки не найдено. После подключения Neon БД и Gemini 3.1 Flash Lite / Groq этот вопрос будет обработан AI-агентом и автоматически записан в базу студии.",
              badge: "AI-консьерж",
            },
          ]);
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("err"),
          role: "assistant",
          text: "Не удалось получить ответ. Позвоните администратору по номеру +998 71 200-45-90.",
          badge: "Связь",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Ассистент SARTAROSH"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[520px] max-h-[78vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] shadow-xl sm:w-[390px]"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#141816] px-4 py-3.5 text-[#FAFBF8]">
              <div>
                <h2 className="text-sm font-semibold">Консьерж SARTAROSH</h2>
                <p className="text-xs text-[#A9B2AC]">
                  Отвечает по базе студии и AI
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Закрыть ассистента"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[#A9B2AC] transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto bg-[var(--bg)]/50 p-4"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-sm px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                        : "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.badge && (
                    <span className="mt-1 text-[11px] font-medium text-[var(--ink-muted)]">
                      {msg.badge}
                    </span>
                  )}
                </div>
              ))}
              {loading && (
                <div className="text-xs text-[var(--ink-muted)]">
                  Подбираю ответ...
                </div>
              )}
            </div>

            <div className="border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2.5">
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => askQuestion(prompt)}
                    className="rounded-sm border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  askQuestion(input);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Задайте вопрос о стрижке или цене..."
                  className="h-10 flex-1 rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Отправить вопрос"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[var(--accent)] text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Открыть AI-консьержа"
        className="inline-flex h-12 items-center gap-2.5 rounded-sm border border-white/15 bg-[#141816] px-4 text-sm font-semibold text-[#FAFBF8] shadow-lg transition-colors hover:bg-[#1E2421]"
      >
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-[var(--accent)] text-white">
          <MessageCircle className="h-3.5 w-3.5" />
        </span>
        <span>Консьерж</span>
      </button>
    </div>
  );
}

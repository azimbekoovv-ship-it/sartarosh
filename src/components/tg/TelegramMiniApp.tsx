"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, Check, Send } from "lucide-react";
import { BrandMark } from "@/components/site/BrandMark";
import { formatUZS, formatUzPhone, isValidUzPhone } from "@/lib/format";
import type { AssistantReply, SiteBundle } from "@/types/cms";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        initData?: string;
        initDataUnsafe?: {
          user?: {
            first_name?: string;
            last_name?: string;
            username?: string;
          };
        };
        HapticFeedback?: {
          impactOccurred: (style: "light" | "medium" | "heavy") => void;
        };
      };
    };
  }
}

type TgTab = "prices" | "booking" | "assistant";

interface TelegramMiniAppProps {
  initialData: SiteBundle;
}

interface TgChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  badge?: string;
}

export function TelegramMiniApp({ initialData }: TelegramMiniAppProps) {
  const [activeTab, setActiveTab] = useState<TgTab>("prices");
  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [serviceTitle, setServiceTitle] = useState(
    initialData.services[0]?.title ?? ""
  );
  const [barberName, setBarberName] = useState(
    initialData.barbers[0]?.name ?? ""
  );
  const [preferredDate, setPreferredDate] = useState("Сегодня, 18:00");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);

  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [chat, setChat] = useState<TgChatMessage[]>([
    {
      id: "tg-welcome",
      role: "assistant",
      text: "Задайте вопрос о прайсе в сумах, мастерах или записи в SARTAROSH.",
      badge: "Консьерж",
    },
  ]);

  const seqRef = useRef(0);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;
    tg.ready();
    tg.expand();

    if (tg.initData) {
      void fetch("/api/telegram/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData: tg.initData }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then(
          (
            data: {
              valid?: boolean;
              user?: { first_name?: string; last_name?: string };
            } | null
          ) => {
            if (data?.valid && data.user?.first_name) {
              const full = [data.user.first_name, data.user.last_name]
                .filter(Boolean)
                .join(" ");
              setClientName((prev) => prev || full);
            }
          }
        )
        .catch(() => undefined);
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSubmittedOk(false);

    if (clientName.trim().length < 2) {
      setFormError("Укажите ваше имя (минимум 2 символа).");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setFormError(
        "Введите корректный номер Узбекистана в формате +998 XX XXX-XX-XX."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: clientName.trim(),
          phone,
          serviceTitle,
          barberName,
          preferredDate: preferredDate.trim(),
          message:
            message.trim() ||
            `Запись из Telegram Mini App на «${serviceTitle}» к мастеру ${barberName}`,
          source: "telegram_mini_app",
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setFormError(data.error || "Ошибка отправки заявки.");
        return;
      }
      window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
      setSubmittedOk(true);
      setMessage("");
    } catch {
      setFormError("Не удалось отправить заявку.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = aiInput.trim();
    if (!trimmed || aiLoading) return;

    seqRef.current += 1;
    const uId = `tg-u-${seqRef.current}`;
    setChat((prev) => [...prev, { id: uId, role: "user", text: trimmed }]);
    setAiInput("");
    setAiLoading(true);

    try {
      const res = await fetch("/api/assistant/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = (await res.json()) as AssistantReply;
      seqRef.current += 1;
      setChat((prev) => [
        ...prev,
        {
          id: `tg-a-${seqRef.current}`,
          role: "assistant",
          text: data.answer,
          badge:
            data.source === "admin_db"
              ? "База студии"
              : "AI-консьерж (сохранено в БД)",
        },
      ]);
    } catch {
      seqRef.current += 1;
      setChat((prev) => [
        ...prev,
        {
          id: `tg-err-${seqRef.current}`,
          role: "assistant",
          text: `Ошибка связи. Позвоните на ${initialData.settings.phone}.`,
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  }

  const tabs: { id: TgTab; label: string }[] = [
    { id: "prices", label: "Прайс" },
    { id: "booking", label: "Запись" },
    { id: "assistant", label: "Консьерж" },
  ];

  return (
    <div className="mx-auto min-h-screen max-w-md bg-[var(--bg)] pb-10 text-[var(--ink)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3.5 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-5 w-5 text-[var(--accent)]" />
            <div>
              <h1 className="font-display text-sm font-semibold text-[var(--ink)]">
                {initialData.settings.brandName}
              </h1>
              <p className="text-[11px] text-[var(--ink-muted)]">
                {initialData.settings.address}
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex h-8 items-center gap-1 rounded-sm border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-medium text-[var(--ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Сайт
          </Link>
        </div>

        <nav
          aria-label="Навигация Mini App"
          className="mt-3 grid grid-cols-3 gap-1 rounded-sm border border-[var(--border)] bg-[var(--surface-raised)] p-1"
        >
          {tabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className="relative rounded-[2px] py-2 text-xs font-semibold"
              >
                {active && (
                  <motion.span
                    layoutId="tg-tab"
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-[2px] bg-[var(--surface)] shadow-xs"
                  />
                )}
                <span
                  className={`relative z-10 ${
                    active ? "text-[var(--ink)]" : "text-[var(--ink-muted)]"
                  }`}
                >
                  {t.label}
                </span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="px-4 pt-5">
        {activeTab === "prices" && (
          <div className="space-y-3">
            <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] divide-y divide-[var(--border)]">
              {initialData.services
                .filter((s) => s.isActive)
                .map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink)]">
                        {service.title}
                      </p>
                      <p className="tabular-nums mt-0.5 text-xs text-[var(--ink-muted)]">
                        {service.durationMin} мин
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="tabular-nums text-sm font-semibold text-[var(--ink)]">
                        {formatUZS(service.priceUzs)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setServiceTitle(service.title);
                          setActiveTab("booking");
                        }}
                        className="rounded-sm bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Выбрать
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {activeTab === "booking" && (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-sm border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <div>
              <label
                htmlFor="tg-name"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                Ваше имя
              </label>
              <input
                id="tg-name"
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Имя"
                className="mt-1 h-10 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="tg-phone"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                Телефон (+998)
              </label>
              <input
                id="tg-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                placeholder="+998 90 123-45-67"
                className="tabular-nums mt-1 h-10 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="tg-service"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                Услуга
              </label>
              <select
                id="tg-service"
                value={serviceTitle}
                onChange={(e) => setServiceTitle(e.target.value)}
                className="mt-1 h-10 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 text-sm"
              >
                {initialData.services
                  .filter((s) => s.isActive)
                  .map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title} — {formatUZS(s.priceUzs)}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tg-barber"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                Мастер
              </label>
              <select
                id="tg-barber"
                value={barberName}
                onChange={(e) => setBarberName(e.target.value)}
                className="mt-1 h-10 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 text-sm"
              >
                {initialData.barbers
                  .filter((b) => b.isActive)
                  .map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tg-date"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                День и время
              </label>
              <input
                id="tg-date"
                type="text"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="mt-1 h-10 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="tg-message"
                className="block text-xs font-semibold text-[var(--ink)]"
              >
                Сообщение / пожелание
              </label>
              <textarea
                id="tg-message"
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Пожелания по стрижке"
                className="mt-1 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] p-3 text-sm"
              />
            </div>

            {formError && (
              <p className="text-xs font-medium text-red-700" role="alert">
                {formError}
              </p>
            )}

            {submittedOk && (
              <div className="flex items-center gap-2 rounded-sm border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-2.5 text-xs font-semibold text-[var(--accent)]">
                <Check className="h-4 w-4 shrink-0" />
                Заявка сохранена в админке и передана в Telegram-бот.
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full items-center justify-center rounded-sm bg-[var(--accent)] text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {submitting ? "Отправка..." : "Отправить заявку"}
            </button>
          </form>
        )}

        {activeTab === "assistant" && (
          <div className="flex h-[460px] flex-col overflow-hidden rounded-sm border border-[var(--border)] bg-[var(--surface)]">
            <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--bg)]/50 p-4">
              {chat.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-sm px-3 py-2 text-sm ${
                      m.role === "user"
                        ? "bg-[var(--accent)] text-white"
                        : "border border-[var(--border)] bg-[var(--surface)]"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.badge && (
                    <span className="mt-1 text-[11px] text-[var(--ink-muted)]">
                      {m.badge}
                    </span>
                  )}
                </div>
              ))}
              {aiLoading && (
                <p className="text-xs text-[var(--ink-muted)]">
                  Подбираю ответ...
                </p>
              )}
            </div>

            <form
              onSubmit={handleAsk}
              className="flex items-center gap-2 border-t border-[var(--border)] p-3"
            >
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Спросите о стрижке или ценах..."
                className="h-10 flex-1 rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiInput.trim()}
                aria-label="Отправить"
                className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-[var(--accent)] text-white disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

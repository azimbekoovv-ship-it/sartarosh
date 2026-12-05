"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, MessageSquare, Send } from "lucide-react";
import { formatUZS, formatUzPhone, isValidUzPhone } from "@/lib/format";
import type { BarberItem, ServiceItem, SiteSettings } from "@/types/cms";

interface BookingFeedbackSectionProps {
  settings: SiteSettings;
  services: ServiceItem[];
  barbers: BarberItem[];
  selectedService: string;
  selectedBarber: string;
  onServiceChange: (title: string) => void;
  onBarberChange: (name: string) => void;
  onSubmitted?: (payload: {
    clientName: string;
    phone: string;
    serviceTitle: string;
    barberName: string;
    preferredDate: string;
    message: string;
  }) => Promise<void> | void;
}

export function BookingFeedbackSection({
  settings,
  services,
  barbers,
  selectedService,
  selectedBarber,
  onServiceChange,
  onBarberChange,
  onSubmitted,
}: BookingFeedbackSectionProps) {
  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [preferredDate, setPreferredDate] = useState("Сегодня, 18:00");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);

  const serviceTitle = selectedService || services[0]?.title || "";
  const barberName = selectedBarber || barbers[0]?.name || "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmittedOk(false);

    if (clientName.trim().length < 2) {
      setError("Укажите ваше имя (минимум 2 символа).");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setError("Введите корректный номер Узбекистана в формате +998 XX XXX-XX-XX.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        clientName: clientName.trim(),
        phone,
        serviceTitle,
        barberName,
        preferredDate: preferredDate.trim(),
        message:
          message.trim() ||
          `Запись на услугу «${serviceTitle}» к мастеру ${barberName}`,
      };
      if (onSubmitted) {
        await onSubmitted(payload);
      }
      setSubmittedOk(true);
      setMessage("");
    } catch {
      setError("Не удалось отправить заявку. Проверьте соединение и повторите.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="booking"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
              Запись и обратная связь
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              Заявка сразу попадает к администратору и дублируется в Telegram-бота
              студии. Подтверждаем время за 10 минут.
            </p>

            <dl className="mt-8 space-y-4 border-t border-[var(--border)] pt-6 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--ink-muted)]">Адрес</dt>
                <dd className="text-right font-medium text-[var(--ink)]">
                  {settings.address}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--ink-muted)]">Телефон</dt>
                <dd className="tabular-nums text-right font-medium text-[var(--ink)]">
                  {settings.phone}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--ink-muted)]">Режим работы</dt>
                <dd className="tabular-nums text-right font-medium text-[var(--ink)]">
                  {settings.workingHours}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--ink-muted)]">Telegram-бот</dt>
                <dd className="text-right font-medium text-[var(--accent)]">
                  {settings.telegramHandle}
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                Способы оплаты в студии
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {settings.paymentMethods.map((method) => (
                  <span
                    key={method}
                    className="rounded-sm border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink)]"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Запись через Telegram Mini App
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                  Открывайте прайс в сумах и бронируйте окно прямо внутри
                  Telegram.
                </p>
              </div>
              <Link
                href="/tg"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--surface-raised)]"
              >
                <Send className="h-3.5 w-3.5 text-[var(--accent)]" />
                Открыть Mini App
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-xs font-semibold text-[var(--ink)]"
                >
                  Ваше имя
                </label>
                <input
                  id="booking-name"
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Например, Тимур"
                  className="mt-1.5 h-11 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-semibold text-[var(--ink)]"
                >
                  Телефон (+998)
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                  placeholder="+998 90 123-45-67"
                  className="tabular-nums mt-1.5 h-11 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-service"
                  className="block text-xs font-semibold text-[var(--ink)]"
                >
                  Услуга (цены в сумах)
                </label>
                <select
                  id="booking-service"
                  value={serviceTitle}
                  onChange={(e) => onServiceChange(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                >
                  {services
                    .filter((s) => s.isActive)
                    .map((service) => (
                      <option key={service.id} value={service.title}>
                        {service.title} — {formatUZS(service.priceUzs)}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-barber"
                  className="block text-xs font-semibold text-[var(--ink)]"
                >
                  Мастер
                </label>
                <select
                  id="booking-barber"
                  value={barberName}
                  onChange={(e) => onBarberChange(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)]"
                >
                  {barbers
                    .filter((b) => b.isActive)
                    .map((barber) => (
                      <option key={barber.id} value={barber.name}>
                        {barber.name} ({barber.role})
                      </option>
                    ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="booking-date"
                  className="block text-xs font-semibold text-[var(--ink)]"
                >
                  Удобный день и время
                </label>
                <input
                  id="booking-date"
                  type="text"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  placeholder="Например, завтра к 19:00"
                  className="mt-1.5 h-11 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="booking-message"
                  className="block text-xs font-semibold text-[var(--ink)]"
                >
                  Сообщение или пожелание к стрижке
                </label>
                <textarea
                  id="booking-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Напишите пожелания по длине, переходу или вопрос администратору"
                  className="mt-1.5 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] p-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-sm border border-red-700/20 bg-red-700/10 px-3.5 py-2.5 text-xs font-medium text-red-800"
              >
                {error}
              </p>
            )}

            <AnimatePresence>
              {submittedOk && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="mt-4 flex items-center gap-2.5 rounded-sm border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3.5 py-3 text-sm font-medium text-[var(--accent)]"
                >
                  <Check className="h-4 w-4 shrink-0" />
                  <span>
                    Заявка принята и сохранена. Администратор свяжется по номеру{" "}
                    <span className="tabular-nums font-semibold">{phone}</span>.
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                <MessageSquare className="h-3.5 w-3.5" />
                Сообщение также редактируется администратором в панели
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 items-center justify-center rounded-sm bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
              >
                {submitting ? "Отправка..." : "Отправить заявку"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

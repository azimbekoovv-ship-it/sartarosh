"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { formatUZS } from "@/lib/format";
import type { ServiceCategory, ServiceItem } from "@/types/cms";

interface ServicesLedgerProps {
  services: ServiceItem[];
  onSelectService: (service: ServiceItem) => void;
}

const CATEGORIES: { id: "all" | ServiceCategory; label: string }[] = [
  { id: "all", label: "Все услуги" },
  { id: "haircuts", label: "Стрижки" },
  { id: "beard", label: "Борода и бритьё" },
  { id: "complex", label: "Комплексы" },
];

export function ServicesLedger({
  services,
  onSelectService,
}: ServicesLedgerProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | ServiceCategory>(
    "all"
  );

  const visibleServices = useMemo(() => {
    const activeOnly = services
      .filter((s) => s.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    if (activeCategory === "all") return activeOnly;
    return activeOnly.filter((s) => s.category === activeCategory);
  }, [services, activeCategory]);

  return (
    <section
      id="services"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
            Прайс-лист в узбекских сумах
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            В стоимость каждой стрижки включены мытьё головы, сушка и укладка
            матовыми средствами.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Категории услуг"
          className="inline-flex flex-wrap gap-1 rounded-sm border border-[var(--border)] bg-[var(--surface-raised)] p-1"
        >
          {CATEGORIES.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(tab.id)}
                className="relative rounded-[2px] px-3.5 py-2 text-sm font-medium transition-colors"
              >
                {isActive && (
                  <motion.span
                    layoutId="services-active-tab"
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-[2px] bg-[var(--surface)] shadow-xs"
                  />
                )}
                <span
                  className={`relative z-10 ${
                    isActive
                      ? "text-[var(--ink)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 overflow-hidden rounded-sm border border-[var(--border)] bg-[var(--surface)]">
        <div className="divide-y divide-[var(--border)]">
          {visibleServices.map((service) => (
            <div
              key={service.id}
              className="flex flex-col gap-4 px-5 py-5 transition-colors hover:bg-[var(--bg)]/60 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="min-w-0 max-w-xl">
                <h3 className="text-base font-semibold text-[var(--ink)]">
                  {service.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {service.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 sm:shrink-0 sm:justify-end sm:gap-6">
                <span className="tabular-nums text-xs font-medium text-[var(--ink-muted)]">
                  {service.durationMin} мин
                </span>
                <span className="tabular-nums text-base font-semibold text-[var(--ink)] sm:min-w-[126px] sm:text-right">
                  {formatUZS(service.priceUzs)}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectService(service)}
                  className="inline-flex h-9 items-center justify-center rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
                >
                  Выбрать
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

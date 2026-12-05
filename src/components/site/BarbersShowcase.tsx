"use client";

import React from "react";
import Image from "next/image";
import type { BarberItem } from "@/types/cms";

interface BarbersShowcaseProps {
  barbers: BarberItem[];
  onSelectBarber: (barber: BarberItem) => void;
}

export function BarbersShowcase({
  barbers,
  onSelectBarber,
}: BarbersShowcaseProps) {
  const activeBarbers = barbers
    .filter((b) => b.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section
      id="barbers"
      className="border-t border-[var(--border)] bg-[var(--surface)]/70"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
              Команда мастеров
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              Каждый барбер ведёт запись по личному расписанию, чтобы не
              торопить посадку и уделить внимание деталям.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          {activeBarbers.map((barber) => (
            <article
              key={barber.id}
              className="flex flex-col justify-between border-b border-[var(--border)] pb-6 md:border-b-0 md:pb-0"
            >
              <div>
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-[var(--border)] bg-[var(--surface-raised)]">
                  <Image
                    src={barber.photoUrl}
                    alt={`${barber.name} — ${barber.role}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold text-[var(--ink)]">
                    {barber.name}
                  </h3>
                  <span className="tabular-nums text-xs font-medium text-[var(--ink-muted)]">
                    Опыт {barber.experienceYears} лет
                  </span>
                </div>

                <p className="mt-0.5 text-sm font-medium text-[var(--accent-text)]">
                  {barber.role}
                </p>

                <p className="mt-2.5 text-sm font-medium leading-snug text-[var(--ink)]">
                  {barber.specialty}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {barber.bio}
                </p>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onSelectBarber(barber)}
                  className="inline-flex h-10 items-center justify-center rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
                >
                  Выбрать мастера
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { BrandMark } from "@/components/site/BrandMark";

interface HeaderProps {
  brandName: string;
  phone: string;
}

export function Header({ brandName, phone }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "#services", label: "Услуги" },
    { href: "#barbers", label: "Мастера" },
    { href: "#booking", label: "Запись" },
    { href: "/tg", label: "Telegram App" },
    { href: "/admin", label: "Админка" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--ink)] transition-colors hover:text-[var(--accent-text)]"
        >
          <BrandMark className="h-5 w-5 text-[var(--accent-text)]" />
          <span className="font-display text-sm font-semibold tracking-tight sm:text-base">
            {brandName}
          </span>
        </Link>

        <nav
          aria-label="Основная навигация"
          className="hidden items-center gap-7 md:flex"
        >
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href={`tel:${phone.replace(/[^\d+]/g, "")}`}
            className="tabular-nums text-sm font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          >
            {phone}
          </a>
          <a
            href="#booking"
            className="inline-flex h-9 items-center justify-center rounded-sm bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            Записаться
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[var(--border)] bg-[var(--surface)] md:hidden"
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-sm font-medium text-[var(--ink)]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-1 flex items-center justify-between border-t border-[var(--border)] pt-3">
                <a
                  href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                  className="tabular-nums text-sm font-medium text-[var(--ink-muted)]"
                >
                  {phone}
                </a>
                <a
                  href="#booking"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 items-center rounded-sm bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)]"
                >
                  Записаться
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

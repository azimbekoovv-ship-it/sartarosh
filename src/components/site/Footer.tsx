import React from "react";
import Link from "next/link";
import { BrandMark } from "@/components/site/BrandMark";
import type { SiteSettings } from "@/types/cms";

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <BrandMark className="h-5 w-5 text-[var(--accent-text)]" />
          <div>
            <p className="font-display text-sm font-semibold text-[var(--ink)]">
              {settings.brandName}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              {settings.address}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[var(--ink-muted)]">
          <a
            href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
            className="tabular-nums hover:text-[var(--ink)]"
          >
            {settings.phone}
          </a>
          <span className="tabular-nums">{settings.workingHours}</span>
          <Link href="/tg" className="hover:text-[var(--ink)]">
            Telegram Mini App
          </Link>
          <Link href="/admin" className="hover:text-[var(--ink)]">
            Панель управления
          </Link>
        </div>
      </div>
    </footer>
  );
}

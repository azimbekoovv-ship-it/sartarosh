"use client";

import React from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Scissors,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";

export interface GradientMenuItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  gradientFrom: string;
  gradientTo: string;
}

const DEFAULT_MENU_ITEMS: GradientMenuItem[] = [
  {
    title: "Услуги",
    href: "#services",
    icon: <Scissors className="h-4 w-4" />,
    gradientFrom: "#c81e2b",
    gradientTo: "#ff5c67",
  },
  {
    title: "Мастера",
    href: "#barbers",
    icon: <Users className="h-4 w-4" />,
    gradientFrom: "#9f1239",
    gradientTo: "#e11d48",
  },
  {
    title: "Запись",
    href: "#booking",
    icon: <CalendarCheck className="h-4 w-4" />,
    gradientFrom: "#b91c1c",
    gradientTo: "#f43f5e",
  },
  {
    title: "Telegram",
    href: "/tg",
    icon: <Send className="h-4 w-4" />,
    gradientFrom: "#1d4ed8",
    gradientTo: "#c81e2b",
  },
  {
    title: "Админка",
    href: "/admin",
    icon: <ShieldCheck className="h-4 w-4" />,
    gradientFrom: "#1e3a8a",
    gradientTo: "#e02433",
  },
];

interface GradientMenuProps {
  items?: GradientMenuItem[];
}

export function GradientMenu({ items = DEFAULT_MENU_ITEMS }: GradientMenuProps) {
  return (
    <ul className="flex items-center gap-3">
      {items.map((item) => {
        const cssVars = {
          "--gradient-from": item.gradientFrom,
          "--gradient-to": item.gradientTo,
        } as React.CSSProperties;

        return (
          <li key={item.href} style={cssVars}>
            <Link
              href={item.href}
              aria-label={item.title}
              className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] shadow-sm transition-all duration-500 hover:w-[136px] hover:border-transparent hover:shadow-none focus-visible:w-[136px] focus-visible:border-transparent"
            >
              {/* Градиентная заливка */}
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] opacity-0 transition-all duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
              />

              {/* Мягкое градиентное свечение снизу */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-[6px] -z-10 h-full rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] opacity-0 blur-[12px] transition-all duration-500 group-hover:opacity-55 group-focus-visible:opacity-55"
              />

              {/* Иконка */}
              <span
                aria-hidden="true"
                className="relative z-10 text-[var(--ink-muted)] transition-all duration-500 group-hover:scale-0 group-focus-visible:scale-0"
              >
                {item.icon}
              </span>

              {/* Раскрывающийся текст */}
              <span className="absolute z-10 scale-0 whitespace-nowrap text-xs font-semibold tracking-wide text-white transition-all duration-500 delay-100 group-hover:scale-100 group-focus-visible:scale-100">
                {item.title}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default GradientMenu;

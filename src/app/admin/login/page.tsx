"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/site/BrandMark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@sartarosh.uz");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Введите email и пароль администратора.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || "Неверный логин или пароль.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Ошибка сети при входе.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 py-12">
      <div className="w-full max-w-md rounded-sm border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-5 w-5 text-[var(--accent)]" />
            <span className="font-display text-sm font-semibold text-[var(--ink)]">
              SARTAROSH
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            На сайт
          </Link>
        </div>

        <h1 className="font-display mt-6 text-xl font-semibold text-[var(--ink)]">
          Вход в панель управления
        </h1>
        <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
          Доступ к редактированию прайса в сумах, базы AI-ассистента и сообщений
          гостей.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold text-[var(--ink)]"
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-[var(--ink)]"
            >
              Пароль
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
              className="mt-1.5 h-11 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-700" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full items-center justify-center rounded-sm bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {submitting ? "Выполняется вход..." : "Войти в админ-панель"}
          </button>

          <button
            type="button"
            onClick={() => {
              setEmail("admin@sartarosh.uz");
              setPassword("sartarosh-admin-2026");
            }}
            className="inline-flex h-9 w-full items-center justify-center rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            Заполнить демо-доступ (admin@sartarosh.uz)
          </button>
        </form>
      </div>
    </div>
  );
}

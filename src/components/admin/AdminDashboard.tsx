"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Check,
  Edit3,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/site/BrandMark";
import { formatUZS, formatUzPhone } from "@/lib/format";
import type {
  BarberItem,
  MessageStatus,
  QaEntry,
  ServiceCategory,
  ServiceItem,
  SiteBundle,
  SiteSettings,
  UserMessage,
} from "@/types/cms";

type AdminTab = "content" | "qa" | "messages" | "telegram";

interface AdminDashboardProps {
  initialData: SiteBundle;
  mode?: "neon" | "pglite" | "preview";
}

const STATUS_LABELS: Record<MessageStatus, string> = {
  new: "Новая",
  confirmed: "Подтверждена",
  replied: "Отвечено",
  archived: "Архив",
};

const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  haircuts: "Стрижки",
  beard: "Борода и бритьё",
  complex: "Комплексы",
};

export function AdminDashboard({
  initialData,
  mode = "neon",
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("content");
  const [notice, setNotice] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  const [settings, setSettings] = useState<SiteSettings>(initialData.settings);
  const [services, setServices] = useState<ServiceItem[]>(initialData.services);
  const [barbers, setBarbers] = useState<BarberItem[]>(initialData.barbers);
  const [qaEntries, setQaEntries] = useState<QaEntry[]>(initialData.qaEntries);
  const [messages, setMessages] = useState<UserMessage[]>(initialData.messages);

  const [newServiceTitle, setNewServiceTitle] = useState("");
  const [newServiceCategory, setNewServiceCategory] =
    useState<ServiceCategory>("haircuts");
  const [newServicePrice, setNewServicePrice] = useState("150000");
  const [newServiceDuration, setNewServiceDuration] = useState("45");
  const [newServiceDesc, setNewServiceDesc] = useState("");
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [editServiceDraft, setEditServiceDraft] = useState<ServiceItem | null>(
    null
  );

  const [qaFilter, setQaFilter] = useState<"all" | "admin" | "ai">("all");
  const [qaSearch, setQaSearch] = useState("");
  const [newQaQuestion, setNewQaQuestion] = useState("");
  const [newQaAnswer, setNewQaAnswer] = useState("");
  const [newQaKeywords, setNewQaKeywords] = useState("");
  const [editingQaId, setEditingQaId] = useState<number | null>(null);
  const [editQaDraft, setEditQaDraft] = useState<QaEntry | null>(null);

  const [editingMsgId, setEditingMsgId] = useState<number | null>(null);
  const [editMsgDraft, setEditMsgDraft] = useState<UserMessage | null>(null);
  const [msgFilter, setMsgFilter] = useState<"all" | MessageStatus>("all");

  const [aiProvider, setAiProvider] = useState<"gemini" | "groq">("gemini");
  const [telegramTestResult, setTelegramTestResult] = useState<string>("");
  const [integrations, setIntegrations] = useState<{
    geminiConfigured: boolean;
    groqConfigured: boolean;
    telegramBotConfigured: boolean;
    telegramChatConfigured: boolean;
    miniAppUrl: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/admin/integrations")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setIntegrations(data);
          if (data.aiProvider === "groq" || data.aiProvider === "gemini") {
            setAiProvider(data.aiProvider);
          }
        }
      })
      .catch(() => undefined);
  }, []);

  async function handleTestTelegram() {
    setTelegramTestResult("Отправка тестового сообщения...");
    try {
      const res = await fetch("/api/admin/telegram/test", {
        method: "POST",
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
      };
      setTelegramTestResult(
        data.message || "Проверка завершена."
      );
    } catch {
      setTelegramTestResult("Ошибка соединения с сервером.");
    }
  }

  function flashNotice(text: string) {
    setErrorMsg("");
    setNotice(text);
    setTimeout(() => {
      setNotice((prev) => (prev === text ? "" : prev));
    }, 3500);
  }

  function flashError(text: string) {
    setNotice("");
    setErrorMsg(text);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = (await res.json().catch(() => ({}))) as {
      settings?: SiteSettings;
      error?: string;
    };
    if (!res.ok || !data.settings) {
      flashError(data.error || "Ошибка сохранения настроек.");
      return;
    }
    setSettings(data.settings);
    flashNotice("Контент сайта обновлён в БД.");
  }

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    if (!newServiceTitle.trim()) return;
    const price = Math.max(0, Number.parseInt(newServicePrice, 10) || 0);
    const duration = Math.max(10, Number.parseInt(newServiceDuration, 10) || 30);

    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newServiceTitle.trim(),
        category: newServiceCategory,
        description:
          newServiceDesc.trim() || "Профессиональный уход и укладка студии.",
        priceUzs: price,
        durationMin: duration,
        sortOrder: services.length + 1,
        isActive: true,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      service?: ServiceItem;
      error?: string;
    };
    if (!res.ok || !data.service) {
      flashError(data.error || "Не удалось добавить услугу.");
      return;
    }
    setServices((prev) => [...prev, data.service!]);
    setNewServiceTitle("");
    setNewServiceDesc("");
    flashNotice(`Услуга добавлена (${formatUZS(price)}).`);
  }

  async function handleSaveServiceEdit() {
    if (!editServiceDraft) return;
    const res = await fetch(`/api/admin/services/${editServiceDraft.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editServiceDraft.title,
        category: editServiceDraft.category,
        description: editServiceDraft.description,
        priceUzs: editServiceDraft.priceUzs,
        durationMin: editServiceDraft.durationMin,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      service?: ServiceItem;
      error?: string;
    };
    if (!res.ok || !data.service) {
      flashError(data.error || "Не удалось обновить услугу.");
      return;
    }
    setServices((prev) =>
      prev.map((s) => (s.id === data.service!.id ? data.service! : s))
    );
    setEditingServiceId(null);
    setEditServiceDraft(null);
    flashNotice("Услуга сохранена.");
  }

  async function handleDeleteService(id: number) {
    const res = await fetch(`/api/admin/services/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      flashError("Не удалось удалить услугу.");
      return;
    }
    setServices((prev) => prev.filter((s) => s.id !== id));
    flashNotice("Услуга удалена.");
  }

  function handleUpdateBarberLocal(
    id: number,
    patch: Partial<Pick<BarberItem, "name" | "role" | "specialty" | "isActive">>
  ) {
    setBarbers((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b))
    );
  }

  async function handleSaveBarber(barber: BarberItem) {
    const res = await fetch(`/api/admin/barbers/${barber.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: barber.name,
        role: barber.role,
        specialty: barber.specialty,
        isActive: barber.isActive,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      barber?: BarberItem;
      error?: string;
    };
    if (!res.ok || !data.barber) {
      flashError(data.error || "Не удалось сохранить мастера.");
      return;
    }
    setBarbers((prev) =>
      prev.map((b) => (b.id === data.barber!.id ? data.barber! : b))
    );
    flashNotice(`Данные мастера ${data.barber.name} сохранены.`);
  }

  const filteredQa = useMemo(() => {
    const q = qaSearch.trim().toLowerCase();
    return qaEntries.filter((entry) => {
      if (qaFilter !== "all" && entry.source !== qaFilter) return false;
      if (!q) return true;
      return (
        entry.question.toLowerCase().includes(q) ||
        entry.answer.toLowerCase().includes(q) ||
        entry.keywords.toLowerCase().includes(q)
      );
    });
  }, [qaEntries, qaFilter, qaSearch]);

  async function handleAddQa(e: React.FormEvent) {
    e.preventDefault();
    if (!newQaQuestion.trim() || !newQaAnswer.trim()) return;

    const res = await fetch("/api/admin/qa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: newQaQuestion.trim(),
        answer: newQaAnswer.trim(),
        keywords: newQaKeywords.trim(),
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      qa?: QaEntry;
      error?: string;
    };
    if (!res.ok || !data.qa) {
      flashError(data.error || "Не удалось добавить вопрос.");
      return;
    }

    setQaEntries((prev) => [data.qa!, ...prev]);
    setNewQaQuestion("");
    setNewQaAnswer("");
    setNewQaKeywords("");
    flashNotice("Вопрос добавлен в базу знаний AI.");
  }

  async function handleSaveQaEdit() {
    if (!editQaDraft) return;
    const res = await fetch(`/api/admin/qa/${editQaDraft.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: editQaDraft.question,
        answer: editQaDraft.answer,
        keywords: editQaDraft.keywords,
        isApproved: editQaDraft.isApproved,
        isActive: editQaDraft.isActive,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      qa?: QaEntry;
      error?: string;
    };
    if (!res.ok || !data.qa) {
      flashError(data.error || "Не удалось обновить запись Q&A.");
      return;
    }

    setQaEntries((prev) =>
      prev.map((q) => (q.id === data.qa!.id ? data.qa! : q))
    );
    setEditingQaId(null);
    setEditQaDraft(null);
    flashNotice("Запись Q&A обновлена.");
  }

  async function handleApproveQa(id: number) {
    const res = await fetch(`/api/admin/qa/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved: true, isActive: true }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      qa?: QaEntry;
      error?: string;
    };
    if (!res.ok || !data.qa) {
      flashError(data.error || "Не удалось подтвердить ответ AI.");
      return;
    }
    setQaEntries((prev) =>
      prev.map((q) => (q.id === data.qa!.id ? data.qa! : q))
    );
    flashNotice("Ответ AI одобрен.");
  }

  async function handleDeleteQa(id: number) {
    const res = await fetch(`/api/admin/qa/${id}`, { method: "DELETE" });
    if (!res.ok) {
      flashError("Не удалось удалить запись Q&A.");
      return;
    }
    setQaEntries((prev) => prev.filter((q) => q.id !== id));
    flashNotice("Запись Q&A удалена.");
  }

  const filteredMessages = useMemo(() => {
    if (msgFilter === "all") return messages;
    return messages.filter((m) => m.status === msgFilter);
  }, [messages, msgFilter]);

  async function handleSaveMessageEdit() {
    if (!editMsgDraft) return;
    const res = await fetch(`/api/admin/messages/${editMsgDraft.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientName: editMsgDraft.clientName,
        phone: editMsgDraft.phone,
        message: editMsgDraft.message,
        status: editMsgDraft.status,
        adminNote: editMsgDraft.adminNote,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      message?: UserMessage;
      error?: string;
    };
    if (!res.ok || !data.message) {
      flashError(data.error || "Не удалось обновить сообщение.");
      return;
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === data.message!.id ? data.message! : m))
    );
    setEditingMsgId(null);
    setEditMsgDraft(null);
    flashNotice("Сообщение пользователя отредактировано в БД.");
  }

  async function handleDeleteMessage(id: number) {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      flashError("Не удалось удалить сообщение.");
      return;
    }
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (editingMsgId === id) {
      setEditingMsgId(null);
      setEditMsgDraft(null);
    }
    flashNotice("Сообщение удалено из БД.");
  }

  async function handleChangeMessageStatus(id: number, status: MessageStatus) {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      message?: UserMessage;
      error?: string;
    };
    if (!res.ok || !data.message) {
      flashError(data.error || "Не удалось обновить статус.");
      return;
    }
    setMessages((prev) =>
      prev.map((m) => (m.id === data.message!.id ? data.message! : m))
    );
    flashNotice(`Статус обновлён: ${STATUS_LABELS[status]}.`);
  }

  const tabs: { id: AdminTab; label: string; count?: number }[] = [
    { id: "content", label: "Контент сайта" },
    { id: "qa", label: "База знаний AI (Q&A)", count: qaEntries.length },
    { id: "messages", label: "Сообщения и заявки", count: messages.length },
    { id: "telegram", label: "Telegram и AI" },
  ];

  const modeLabel =
    mode === "neon"
      ? "Neon PostgreSQL"
      : mode === "pglite"
        ? "PostgreSQL (Локальная БД)"
        : "Предпросмотр";

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandMark className="h-5 w-5 text-[var(--accent-text)]" />
            <div>
              <span className="font-display text-sm font-semibold text-[var(--ink)]">
                SARTAROSH Admin
              </span>
              <span className="ml-2.5 rounded-sm border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
                {modeLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-raised)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              На сайт
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center rounded-sm border border-[var(--border)] px-3 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]">
              Панель управления студией
            </h1>
            <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
              Редактируйте витрину в сумах, базу ответов AI-ассистента и
              сообщения клиентов.
            </p>
          </div>

          {notice && (
            <div
              role="status"
              className="inline-flex items-center gap-2 rounded-sm border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200"
            >
              <Check className="h-3.5 w-3.5" />
              {notice}
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="inline-flex items-center gap-2 rounded-sm border border-red-400/35 bg-red-500/15 px-3.5 py-2 text-xs font-semibold text-red-200"
            >
              {errorMsg}
            </div>
          )}
        </div>

        <nav
          aria-label="Разделы админки"
          className="mt-7 flex flex-wrap gap-1 rounded-sm border border-[var(--border)] bg-[var(--surface-raised)] p-1"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="relative rounded-[2px] px-4 py-2 text-sm font-medium transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId="admin-tab"
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-[2px] bg-[var(--surface)] shadow-xs"
                  />
                )}
                <span
                  className={`relative z-10 flex items-center gap-2 ${
                    active
                      ? "text-[var(--ink)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === "number" && (
                    <span className="tabular-nums rounded-sm bg-[var(--bg)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                      {tab.count}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {activeTab === "content" && (
          <div className="mt-8 space-y-8">
            <form
              onSubmit={handleSaveSettings}
              className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold text-[var(--ink)]">
                  Основные тексты и контакты (Ташкент)
                </h2>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center rounded-sm bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
                >
                  Сохранить изменения
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="settings-hero-title"
                    className="block text-xs font-semibold text-[var(--ink)]"
                  >
                    Главный заголовок (Hero H1)
                  </label>
                  <input
                    id="settings-hero-title"
                    type="text"
                    value={settings.heroTitle}
                    onChange={(e) =>
                      setSettings({ ...settings, heroTitle: e.target.value })
                    }
                    className="mt-1.5 h-10 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="settings-hero-subtitle"
                    className="block text-xs font-semibold text-[var(--ink)]"
                  >
                    Подзаголовок
                  </label>
                  <textarea
                    id="settings-hero-subtitle"
                    rows={2}
                    value={settings.heroSubtitle}
                    onChange={(e) =>
                      setSettings({ ...settings, heroSubtitle: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink)]">
                    Адрес студии
                  </label>
                  <input
                    type="text"
                    value={settings.address}
                    onChange={(e) =>
                      setSettings({ ...settings, address: e.target.value })
                    }
                    className="mt-1.5 h-10 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink)]">
                    Телефон (+998)
                  </label>
                  <input
                    type="tel"
                    value={settings.phone}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        phone: formatUzPhone(e.target.value),
                      })
                    }
                    className="tabular-nums mt-1.5 h-10 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink)]">
                    Режим работы
                  </label>
                  <input
                    type="text"
                    value={settings.workingHours}
                    onChange={(e) =>
                      setSettings({ ...settings, workingHours: e.target.value })
                    }
                    className="mt-1.5 h-10 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink)]">
                    Telegram-бот
                  </label>
                  <input
                    type="text"
                    value={settings.telegramHandle}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        telegramHandle: e.target.value,
                      })
                    }
                    className="mt-1.5 h-10 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm"
                  />
                </div>
              </div>
            </form>

            <section className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="text-base font-semibold text-[var(--ink)]">
                Услуги и прайс в Узбекских сумах
              </h2>

              <form
                onSubmit={handleAddService}
                className="mt-4 grid grid-cols-1 gap-3 rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4 sm:grid-cols-12"
              >
                <input
                  type="text"
                  placeholder="Название услуги"
                  value={newServiceTitle}
                  onChange={(e) => setNewServiceTitle(e.target.value)}
                  className="h-10 rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm sm:col-span-4"
                />
                <select
                  value={newServiceCategory}
                  onChange={(e) =>
                    setNewServiceCategory(e.target.value as ServiceCategory)
                  }
                  className="h-10 rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-sm sm:col-span-2"
                >
                  <option value="haircuts">Стрижки</option>
                  <option value="beard">Борода</option>
                  <option value="complex">Комплексы</option>
                </select>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  placeholder="Цена (сум)"
                  value={newServicePrice}
                  onChange={(e) => setNewServicePrice(e.target.value)}
                  className="tabular-nums h-10 rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm sm:col-span-2"
                />
                <input
                  type="number"
                  min={10}
                  step={5}
                  placeholder="Мин"
                  value={newServiceDuration}
                  onChange={(e) => setNewServiceDuration(e.target.value)}
                  className="tabular-nums h-10 rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm sm:col-span-2"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-sm bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] sm:col-span-2"
                >
                  <Plus className="h-4 w-4" />
                  Добавить
                </button>
                <input
                  type="text"
                  placeholder="Краткое описание услуги"
                  value={newServiceDesc}
                  onChange={(e) => setNewServiceDesc(e.target.value)}
                  className="h-10 rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm sm:col-span-12"
                />
              </form>

              <div className="mt-5 divide-y divide-[var(--border)] border-t border-[var(--border)]">
                {services.map((service) => {
                  const isEditing =
                    editingServiceId === service.id && editServiceDraft;
                  return (
                    <div key={service.id} className="py-4">
                      {isEditing ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                          <input
                            type="text"
                            value={editServiceDraft.title}
                            onChange={(e) =>
                              setEditServiceDraft({
                                ...editServiceDraft,
                                title: e.target.value,
                              })
                            }
                            className="h-9 rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm sm:col-span-4"
                          />
                          <input
                            type="number"
                            value={editServiceDraft.priceUzs}
                            onChange={(e) =>
                              setEditServiceDraft({
                                ...editServiceDraft,
                                priceUzs: Number(e.target.value) || 0,
                              })
                            }
                            className="tabular-nums h-9 rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm sm:col-span-3"
                          />
                          <input
                            type="number"
                            value={editServiceDraft.durationMin}
                            onChange={(e) =>
                              setEditServiceDraft({
                                ...editServiceDraft,
                                durationMin: Number(e.target.value) || 30,
                              })
                            }
                            className="tabular-nums h-9 rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm sm:col-span-2"
                          />
                          <div className="flex items-center gap-2 sm:col-span-3">
                            <button
                              type="button"
                              onClick={handleSaveServiceEdit}
                              className="inline-flex h-9 items-center gap-1 rounded-sm bg-[var(--accent)] px-3 text-xs font-semibold text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Сохранить
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingServiceId(null);
                                setEditServiceDraft(null);
                              }}
                              className="inline-flex h-9 items-center rounded-sm border border-[var(--border)] px-2.5 text-xs"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="text-sm font-semibold text-[var(--ink)]">
                                {service.title}
                              </span>
                              <span className="rounded-sm bg-[var(--bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
                                {CATEGORY_LABELS[service.category]}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                              {service.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                              {service.durationMin} мин
                            </span>
                            <span className="tabular-nums text-sm font-semibold text-[var(--ink)]">
                              {formatUZS(service.priceUzs)}
                            </span>
                            <button
                              type="button"
                              aria-label={`Редактировать ${service.title}`}
                              onClick={() => {
                                setEditingServiceId(service.id);
                                setEditServiceDraft({ ...service });
                              }}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Удалить ${service.title}`}
                              onClick={() => handleDeleteService(service.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[var(--border)] text-red-300 hover:bg-red-500/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="text-base font-semibold text-[var(--ink)]">
                Мастера студии
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                {barbers.map((barber) => (
                  <div
                    key={barber.id}
                    className="space-y-3 rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4"
                  >
                    <input
                      type="text"
                      value={barber.name}
                      onChange={(e) =>
                        handleUpdateBarberLocal(barber.id, {
                          name: e.target.value,
                        })
                      }
                      className="h-9 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm font-semibold"
                    />
                    <input
                      type="text"
                      value={barber.role}
                      onChange={(e) =>
                        handleUpdateBarberLocal(barber.id, {
                          role: e.target.value,
                        })
                      }
                      className="h-9 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={barber.specialty}
                      onChange={(e) =>
                        handleUpdateBarberLocal(barber.id, {
                          specialty: e.target.value,
                        })
                      }
                      className="w-full rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] p-2.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveBarber(barber)}
                      className="inline-flex h-8 items-center rounded-sm bg-[var(--accent)] px-3 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                    >
                      Сохранить мастера
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === "qa" && (
          <div className="mt-8 space-y-6">
            <form
              onSubmit={handleAddQa}
              className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <h2 className="text-base font-semibold text-[var(--ink)]">
                Добавить вопрос и ответ в базу AI-ассистента
              </h2>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Если вопрос клиента совпадает с записью в этой базе, ассистент
                выдаёт сохранённый ответ мгновенно, без вызова AI-модели.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-4">
                <input
                  type="text"
                  required
                  value={newQaQuestion}
                  onChange={(e) => setNewQaQuestion(e.target.value)}
                  placeholder="Вопрос клиента (например: Есть ли скидка именинникам?)"
                  className="h-10 rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm"
                />
                <textarea
                  rows={3}
                  required
                  value={newQaAnswer}
                  onChange={(e) => setNewQaAnswer(e.target.value)}
                  placeholder="Точный ответ студии (цены указывайте в сумах)"
                  className="rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] p-3 text-sm"
                />
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={newQaKeywords}
                    onChange={(e) => setNewQaKeywords(e.target.value)}
                    placeholder="Ключевые слова через пробел (необязательно)"
                    className="h-10 flex-1 rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-sm bg-[var(--accent)] px-5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Plus className="h-4 w-4" />
                    Сохранить в БД знаний
                  </button>
                </div>
              </div>
            </form>

            <section className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "all", label: "Все" },
                      { id: "admin", label: "От админа" },
                      { id: "ai", label: "Записаны AI" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setQaFilter(item.id)}
                      className={`rounded-sm px-3 py-1.5 text-xs font-semibold ${
                        qaFilter === item.id
                          ? "bg-[var(--accent)] text-white"
                          : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                  <input
                    type="search"
                    value={qaSearch}
                    onChange={(e) => setQaSearch(e.target.value)}
                    placeholder="Поиск по вопросам..."
                    className="h-9 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] pl-8 pr-3 text-xs"
                  />
                </div>
              </div>

              <div className="mt-5 divide-y divide-[var(--border)] border-t border-[var(--border)]">
                {filteredQa.map((entry) => {
                  const isEditing = editingQaId === entry.id && editQaDraft;
                  return (
                    <div key={entry.id} className="py-4">
                      {isEditing ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={editQaDraft.question}
                            onChange={(e) =>
                              setEditQaDraft({
                                ...editQaDraft,
                                question: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-sm font-medium"
                          />
                          <textarea
                            rows={3}
                            value={editQaDraft.answer}
                            onChange={(e) =>
                              setEditQaDraft({
                                ...editQaDraft,
                                answer: e.target.value,
                              })
                            }
                            className="w-full rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] p-3 text-sm"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={handleSaveQaEdit}
                              className="inline-flex h-9 items-center gap-1 rounded-sm bg-[var(--accent)] px-3.5 text-xs font-semibold text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Сохранить
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingQaId(null);
                                setEditQaDraft(null);
                              }}
                              className="inline-flex h-9 items-center rounded-sm border border-[var(--border)] px-3 text-xs"
                            >
                              Отмена
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-sm px-2 py-0.5 text-[11px] font-semibold ${
                                  entry.source === "admin"
                                    ? "bg-[var(--accent)]/20 text-[var(--accent-text)]"
                                    : "bg-amber-400/15 text-amber-200"
                                }`}
                              >
                                {entry.source === "admin"
                                  ? "Админ-база"
                                  : "Автозапись AI"}
                              </span>
                              {entry.source === "ai" && (
                                <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                                  {entry.isApproved ? "Одобрено" : "Ожидает проверки"}
                                </span>
                              )}
                              <span className="tabular-nums text-[11px] text-[var(--ink-muted)]">
                                Использований: {entry.hitCount}
                              </span>
                            </div>
                            <h3 className="text-sm font-semibold text-[var(--ink)]">
                              {entry.question}
                            </h3>
                            <p className="text-sm leading-relaxed text-[var(--ink-muted)]">
                              {entry.answer}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            {entry.source === "ai" && !entry.isApproved && (
                              <button
                                type="button"
                                onClick={() => handleApproveQa(entry.id)}
                                className="inline-flex h-8 items-center gap-1 rounded-sm bg-[var(--accent)] px-2.5 text-xs font-semibold text-white"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Одобрить
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingQaId(entry.id);
                                setEditQaDraft({ ...entry });
                              }}
                              aria-label="Редактировать вопрос"
                              className="inline-flex h-8 items-center gap-1 rounded-sm border border-[var(--border)] px-2.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg)]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Изменить
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteQa(entry.id)}
                              aria-label="Удалить вопрос"
                              className="inline-flex h-8 items-center gap-1 rounded-sm border border-[var(--border)] px-2.5 text-xs font-medium text-red-300 hover:bg-red-500/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Удалить
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeTab === "messages" && (
          <div className="mt-8 rounded-sm border border-[var(--border)] bg-[var(--surface)] p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-[var(--ink)]">
                  Сообщения и заявки пользователей
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Обращения с сайта и Telegram Mini App. Доступно полное
                  редактирование и удаление сообщений.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(["all", "new", "confirmed", "replied", "archived"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setMsgFilter(st)}
                      className={`rounded-sm px-3 py-1.5 text-xs font-semibold ${
                        msgFilter === st
                          ? "bg-[var(--accent)] text-white"
                          : "border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]"
                      }`}
                    >
                      {st === "all" ? "Все" : STATUS_LABELS[st]}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="mt-6 divide-y divide-[var(--border)] border-t border-[var(--border)]">
              {filteredMessages.length === 0 ? (
                <p className="py-8 text-center text-sm text-[var(--ink-muted)]">
                  Сообщений по выбранному фильтру пока нет.
                </p>
              ) : (
                filteredMessages.map((msg) => {
                  const isEditing = editingMsgId === msg.id && editMsgDraft;
                  return (
                    <div key={msg.id} className="py-5">
                      {isEditing ? (
                        <div className="space-y-3 rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] p-4">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-[var(--ink-muted)]">
                                Имя клиента
                              </label>
                              <input
                                type="text"
                                value={editMsgDraft.clientName}
                                onChange={(e) =>
                                  setEditMsgDraft({
                                    ...editMsgDraft,
                                    clientName: e.target.value,
                                  })
                                }
                                className="mt-1 h-9 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[var(--ink-muted)]">
                                Телефон (+998)
                              </label>
                              <input
                                type="tel"
                                value={editMsgDraft.phone}
                                onChange={(e) =>
                                  setEditMsgDraft({
                                    ...editMsgDraft,
                                    phone: formatUzPhone(e.target.value),
                                  })
                                }
                                className="tabular-nums mt-1 h-9 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[var(--ink-muted)]">
                                Статус
                              </label>
                              <select
                                value={editMsgDraft.status}
                                onChange={(e) =>
                                  setEditMsgDraft({
                                    ...editMsgDraft,
                                    status: e.target.value as MessageStatus,
                                  })
                                }
                                className="mt-1 h-9 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-sm"
                              >
                                <option value="new">Новая</option>
                                <option value="confirmed">Подтверждена</option>
                                <option value="replied">Отвечено</option>
                                <option value="archived">Архив</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[var(--ink-muted)]">
                              Текст сообщения
                            </label>
                            <textarea
                              rows={2}
                              value={editMsgDraft.message}
                              onChange={(e) =>
                                setEditMsgDraft({
                                  ...editMsgDraft,
                                  message: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] p-2.5 text-sm"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[var(--ink-muted)]">
                              Заметка администратора
                            </label>
                            <input
                              type="text"
                              value={editMsgDraft.adminNote}
                              onChange={(e) =>
                                setEditMsgDraft({
                                  ...editMsgDraft,
                                  adminNote: e.target.value,
                                })
                              }
                              placeholder="Комментарий администратора"
                              className="mt-1 h-9 w-full rounded-sm border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-sm"
                            />
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={handleSaveMessageEdit}
                              className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-[var(--accent)] px-4 text-xs font-semibold text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Сохранить изменения
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMsgId(null);
                                setEditMsgDraft(null);
                              }}
                              className="inline-flex h-9 items-center rounded-sm border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium"
                            >
                              Отмена
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="text-sm font-semibold text-[var(--ink)]">
                                {msg.clientName}
                              </span>
                              <span className="tabular-nums text-xs font-medium text-[var(--accent-text)]">
                                {msg.phone}
                              </span>
                              <span className="rounded-sm border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
                                {msg.source === "telegram_mini_app"
                                  ? "Telegram Mini App"
                                  : "Сайт"}
                              </span>
                              {msg.telegramSent && (
                                <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                                  Отправлено в бота
                                </span>
                              )}
                            </div>

                            <p className="text-xs font-medium text-[var(--ink)]">
                              {msg.serviceTitle}
                              {msg.barberName ? ` / Мастер: ${msg.barberName}` : ""}
                              {msg.preferredDate ? ` / ${msg.preferredDate}` : ""}
                            </p>

                            <p className="text-sm text-[var(--ink-muted)]">
                              {msg.message}
                            </p>

                            {msg.adminNote && (
                              <p className="text-xs font-medium text-[var(--accent-text)]">
                                Заметка: {msg.adminNote}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <select
                              aria-label={`Статус сообщения от ${msg.clientName}`}
                              value={msg.status}
                              onChange={(e) =>
                                handleChangeMessageStatus(
                                  msg.id,
                                  e.target.value as MessageStatus
                                )
                              }
                              className="h-8 rounded-sm border border-[var(--border-strong)] bg-[var(--bg)] px-2 text-xs font-medium"
                            >
                              <option value="new">Новая</option>
                              <option value="confirmed">Подтверждена</option>
                              <option value="replied">Отвечено</option>
                              <option value="archived">Архив</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingMsgId(msg.id);
                                setEditMsgDraft({ ...msg });
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-sm border border-[var(--border)] px-2.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg)]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Редактировать
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="inline-flex h-8 items-center gap-1 rounded-sm border border-[var(--border)] px-2.5 text-xs font-medium text-red-300 hover:bg-red-500/15"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Удалить
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === "telegram" && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <section className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="text-base font-semibold text-[var(--ink)]">
                AI-провайдер ассистента
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                Основная логика: сначала поиск в таблице Q&A админки, затем
                обращение к выбранной модели и автоматическое сохранение нового
                ответа в Neon PostgreSQL.
              </p>

              <div className="mt-5 space-y-2.5">
                <label className="flex cursor-pointer items-center justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <div>
                    <div className="text-sm font-semibold text-[var(--ink)]">
                      Gemini 3.1 Flash Lite
                    </div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      Модель gemini-3.1-flash-lite (основной консьерж)
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="ai-provider"
                    checked={aiProvider === "gemini"}
                    onChange={() => {
                      setAiProvider("gemini");
                      flashNotice("Выбран провайдер Gemini 3.1 Flash Lite.");
                    }}
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-3.5">
                  <div>
                    <div className="text-sm font-semibold text-[var(--ink)]">
                      Groq (Llama 3.3 70B Versatile)
                    </div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      Резервный сверхбыстрый вывод ответов
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="ai-provider"
                    checked={aiProvider === "groq"}
                    onChange={() => {
                      setAiProvider("groq");
                      flashNotice("Выбран провайдер Groq.");
                    }}
                  />
                </label>
              </div>
            </section>

            <section className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="text-base font-semibold text-[var(--ink)]">
                Telegram Bot и Mini App
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                Все заявки с формы на сайте и из Telegram Mini App сохраняются в
                раздел «Сообщения и заявки» и пересылаются в этого бота.
              </p>

              <dl className="mt-5 space-y-3 border-t border-[var(--border)] pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-muted)]">Статус Gemini / Groq</dt>
                    <dd className="text-xs font-semibold text-[var(--ink)]">
                      {integrations
                        ? `${integrations.geminiConfigured ? "Gemini активен" : "Gemini ключ не задан"} / ${integrations.groqConfigured ? "Groq активен" : "Groq ключ не задан"}`
                        : "Загрузка..."}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-muted)]">Telegram-бот</dt>
                    <dd className="text-xs font-semibold text-[var(--ink)]">
                      {integrations?.telegramBotConfigured &&
                      integrations?.telegramChatConfigured
                        ? "Подключён"
                        : "Ожидает токен / Chat ID"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-muted)]">Маршрут Mini App</dt>
                    <dd className="font-mono text-xs font-semibold text-[var(--ink)]">
                      {integrations?.miniAppUrl ?? "/tg"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-muted)]">Webhook бота</dt>
                    <dd className="font-mono text-xs font-semibold text-[var(--ink)]">
                      /api/telegram/webhook
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleTestTelegram}
                    className="inline-flex h-10 items-center gap-2 rounded-sm bg-[var(--accent)] px-4 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Проверить отправку в бота
                  </button>
                <Link
                  href="/tg"
                  className="inline-flex h-10 items-center rounded-sm border border-[var(--border-strong)] px-4 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg)]"
                >
                  Открыть /tg
                </Link>
              </div>

              {telegramTestResult && (
                <p className="mt-3 text-xs text-[var(--ink-muted)]">
                  {telegramTestResult}
                </p>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

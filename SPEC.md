# SPEC — Техническая спецификация SARTAROSH

## 1. Стек технологий
- **Фреймворк**: Next.js `16.4.6` (App Router, Turbopack, `src/proxy.ts`)
- **UI**: React `19.3.0`, TypeScript `5`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Анимации**: `motion` (`motion/react` — transitions, `layoutId`, `AnimatePresence`) + `gsap` (`ScrollTrigger`, timeline choreography)
- **Иконки и валидация**: `lucide-react`, `zod`
- **База данных**: Neon PostgreSQL (CLI `neonctl`), Drizzle ORM (`drizzle-orm/neon-http` или `node-postgres` с `pg` / `@neondatabase/serverless`)
- **Аутентификация**: `jose` (HS256 JWT в HttpOnly cookie) + `bcryptjs`
- **AI-провайдеры**:
  - Основной: `@google/genai` — модель `gemini-3.1-flash-lite`
  - Альтернативный / Fallback: Groq REST API (`https://api.groq.com/openai/v1/chat/completions`, модель `llama-3.3-70b-versatile`)
- **Telegram**: Telegram Bot API (`sendMessage`, `setWebhook`) + Telegram WebApp SDK (`initData` HMAC-SHA256)
- **Тестирование**: `@playwright/test` (Chromium E2E)

## 2. Структура проекта
```text
sartarosh/
├── .agents/skills/
│   ├── unslop/
│   └── frontend-design/
├── public/images/
│   ├── hero-atelier.png
│   ├── barber-timur.png
│   ├── barber-azamat.png
│   └── barber-farrukh.png
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx                 # Главная страница студии
│   │   ├── tg/page.tsx              # Telegram Mini App
│   │   ├── admin/
│   │   │   ├── page.tsx             # Админ-панель
│   │   │   └── login/page.tsx       # Вход в админ-панель
│   │   └── api/
│   │       ├── site/route.ts
│   │       ├── messages/route.ts
│   │       ├── assistant/ask/route.ts
│   │       ├── auth/{login,logout,me}/route.ts
│   │       ├── admin/
│   │       │   ├── settings/route.ts
│   │       │   ├── services/route.ts & [id]/route.ts
│   │       │   ├── barbers/route.ts & [id]/route.ts
│   │       │   ├── qa/route.ts & [id]/route.ts
│   │       │   ├── messages/route.ts & [id]/route.ts
│   │       │   └── telegram/test/route.ts
│   │       └── telegram/{auth,webhook}/route.ts
│   ├── components/
│   │   ├── site/                    # Компоненты публичного сайта
│   │   ├── assistant/               # Зафиксированный AI-виджет снизу справа
│   │   ├── admin/                   # Компоненты админ-панели
│   │   └── tg/                      # Компоненты Telegram Mini App
│   ├── db/
│   │   ├── index.ts                 # Подключение к Neon PostgreSQL
│   │   ├── schema.ts                # Drizzle ORM схема (6 таблиц)
│   │   └── seed.ts                  # Начальные данные (Ташкент, UZS, +998)
│   ├── lib/
│   │   ├── ai.ts                    # Оркестратор Q&A БД -> Gemini 3.1 Flash Lite / Groq -> автосохранение
│   │   ├── auth.ts                  # JWT сессии и проверка админа
│   │   ├── default-data.ts          # Типизированные дефолтные данные
│   │   ├── format.ts                # UZS, +998, нормализация вопросов
│   │   └── telegram.ts              # Отправка в Telegram Bot + проверка initData
│   ├── proxy.ts                     # Next.js 16 Proxy защита /admin
│   └── types/cms.ts
├── e2e/                             # Playwright E2E тесты
├── PRD.md, SPEC.md, TASKS.md, design.md, MEMORY.md, AGENTS.md
└── drizzle.config.ts
```

## 3. Схема базы данных (Neon PostgreSQL)
1. `site_settings`
   - `key` (`text`, PK) — например `'main'`
   - `value` (`jsonb`) — `{ brandName, heroTitle, heroSubtitle, heroPrimaryCta, heroSecondaryCta, address, phone, workingHours, telegramHandle, standards[] }`
   - `updated_at` (`timestamp`)
2. `services`
   - `id` (`serial`, PK)
   - `title` (`text`, not null)
   - `category` (`text`, `'haircuts' | 'beard' | 'complex'`)
   - `description` (`text`, not null)
   - `price_uzs` (`integer`, not null)
   - `duration_min` (`integer`, not null)
   - `sort_order` (`integer`, default 0)
   - `is_active` (`boolean`, default true)
   - `created_at`, `updated_at` (`timestamp`)
3. `barbers`
   - `id` (`serial`, PK)
   - `name` (`text`, not null)
   - `role` (`text`, not null)
   - `experience_years` (`integer`, not null)
   - `specialty` (`text`, not null)
   - `bio` (`text`, not null)
   - `photo_url` (`text`, not null)
   - `sort_order` (`integer`, default 0)
   - `is_active` (`boolean`, default true)
   - `created_at`, `updated_at` (`timestamp`)
4. `qa_entries`
   - `id` (`serial`, PK)
   - `question` (`text`, not null)
   - `normalized_question` (`text`, not null)
   - `answer` (`text`, not null)
   - `keywords` (`text`, not null default `''`)
   - `source` (`text`, `'admin' | 'ai'`, default `'admin'`)
   - `is_approved` (`boolean`, default true)
   - `is_active` (`boolean`, default true)
   - `hit_count` (`integer`, default 0)
   - `created_at`, `updated_at` (`timestamp`)
5. `user_messages`
   - `id` (`serial`, PK)
   - `client_name` (`text`, not null)
   - `phone` (`text`, not null) — формат `+998 XX XXX-XX-XX`
   - `service_title` (`text`, default `''`)
   - `barber_name` (`text`, default `''`)
   - `preferred_date` (`text`, default `''`)
   - `message` (`text`, not null)
   - `source` (`text`, `'web' | 'telegram_mini_app'`, default `'web'`)
   - `status` (`text`, `'new' | 'confirmed' | 'replied' | 'archived'`, default `'new'`)
   - `admin_note` (`text`, default `''`)
   - `telegram_sent` (`boolean`, default false)
   - `telegram_message_id` (`text`, default `''`)
   - `created_at`, `updated_at` (`timestamp`)
6. `admin_users`
   - `id` (`serial`, PK)
   - `email` (`text`, unique, not null)
   - `password_hash` (`text`, not null)
   - `name` (`text`, not null)
   - `created_at` (`timestamp`)

## 4. API Контракты
- `GET /api/site` — возвращает `{ settings, services, barbers, qaCount }` для публичного сайта и Mini App.
- `POST /api/messages` — валидация Zod (`+998`), запись в `user_messages`, асинхронная/надёжная отправка в Telegram Bot (`sendTelegramNotification`), возвращает `{ message, telegramSent }`.
- `POST /api/assistant/ask` — body `{ question: string }`.
  - Шаг 1: поиск релевантной активной записи в `qa_entries` (скоринг по нормализованным токенам и `keywords`).
  - Шаг 2 (Hit): инкремент `hit_count`, возврат `{ answer, source: 'admin_db', matchedQaId, savedToDb: false }`.
  - Шаг 3 (Miss): вызов AI-агента (`Gemini 3.1 Flash Lite` -> fallback `Groq` или согласно `AI_PROVIDER`) с системным промптом о студии SARTAROSH (цены из `services` в `сум`, адрес, телефон `+998`).
  - Шаг 4: запись `{ question, normalizedQuestion, answer, keywords, source: 'ai', isApproved: false, isActive: true }` в `qa_entries`, возврат `{ answer, source: 'ai_agent', provider, savedToDb: true, qaId }`.
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` — управление сессией администратора.
- `PUT /api/admin/settings` — обновление настроек и текстов сайта.
- `GET/POST /api/admin/services`, `PATCH/DELETE /api/admin/services/[id]` — управление услугами и ценами в сумах.
- `GET/POST /api/admin/barbers`, `PATCH/DELETE /api/admin/barbers/[id]` — управление мастерами.
- `GET/POST /api/admin/qa`, `PATCH/DELETE /api/admin/qa/[id]` — управление базой Q&A (вкл. редактирование и одобрение ответов AI).
- `GET /api/admin/messages`, `PATCH/DELETE /api/admin/messages/[id]` — просмотр, **редактирование** и **удаление** сообщений пользователей.
- `POST /api/admin/telegram/test` — проверка интеграции с Telegram-ботом.
- `POST /api/telegram/auth` — верификация Telegram `initData` HMAC-SHA256.
- `POST /api/telegram/webhook` — обработчик команд Telegram-бота (`/start`, `/prices`).

## 5. Безопасность и переменные окружения
- Секреты хранятся исключительно в `.env.local` (не коммитится в Git).
- `src/proxy.ts` перехватывает `/admin/:path*` (кроме `/admin/login`), проверяет JWT cookie `sartarosh_session`.
- Все `/api/admin/*` маршруты повторно проверяют JWT на сервере и возвращают `401` без валидной сессии.

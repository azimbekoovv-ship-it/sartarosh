# MEMORY — Журнал контекста проекта SARTAROSH

> Используется как долговременная память проекта для безопасного выполнения `/compact` при приближении к лимиту в 200k токенов.

## Ключевые параметры
- **Папка проекта**: `d:\Doniyor\Sallary app\sartarosh`
- **Палитра**: Deep Midnight Navy (`#0B1220` / `#111B2E`) + Barber Crimson Red (`#C81E2B` / `#FF5C67`)
- **Локальные скиллы**: `.agents/skills/unslop`, `.agents/skills/frontend-design` и `.agents/skills/ffmpeg`
- **Медиа Hero**: `public/videos/studio-reel.mp4` (`1280x720`, H.264 `yuv420p`, `+faststart`, 0 аудиопотоков, `4.90 МБ`) с постером `public/images/hero-atelier.png`
- **Локаль**: Ташкент, Узбекистан; валюта — Узбекские сумы (`150 000 сум`), телефоны — `+998 XX XXX-XX-XX`.
- **Стек**: Next.js 16.4.6 (`src/proxy.ts`), React 19.3, Tailwind CSS 4.3.3, Motion + GSAP, Neon PostgreSQL (через `neonctl` CLI + Drizzle ORM), Gemini 3.1 Flash Lite + Groq, Telegram Mini App (`/tg`) + Telegram Bot.

## Статус этапов
- **Этап 1 (Инициализация, скиллы, документация, GitHub)**: выполнен (коммит `76df98f`).
- **Этап 2 (Визуальная часть: сайт, AI-виджет UI, админка UI + Hero видео)**: выполнен (коммиты `58a1e9f`, `5747e56`).
- **Этап 3 (Neon PostgreSQL через CLI, Drizzle, Auth, CRUD API)**: выполнен (коммит `b9b2780`).
- **Этап 4 (AI-ассистент: БД админки -> агент -> автозапись в Neon)**: выполнен (коммит `aabf16d`).
- **Этап 5 (Telegram Mini App и Bot интеграция)**: выполнен (коммит `ab058f7`).
- **Этап 6 (Playwright E2E, линтеры, сборка, релиз)**: выполнен (`tsc --noEmit`, `eslint`, `next build`, `playwright test` 5/5 passed).

## Подключения и ссылки (заполняется по мере выполнения)
- **GitHub Remote**: `https://github.com/azimbekoovv-ship-it/sartarosh.git` (аккаунт `azimbekoovv-ship-it`, изолировано от `Salary.git`)
- **Neon Project / Database**: `snowy-feather-15917525` (`aws-eu-central-1`, branch `br-dawn-frog-bg34nrij`, создан через `npx neonctl claim create`; 6 таблиц подтверждены: `site_settings=1`, `services=9`, `barbers=3`, `qa_entries=8`, `user_messages=3`, `admin_users=1`; временный проект до `2026-12-08`, для закрепления выполните `npx neonctl claim` в папке проекта)
- **Опциональные ключи для живых внешних API в `.env.local`**:
  - `GEMINI_API_KEY` (для `gemini-3.1-flash-lite`) и/или `GROQ_API_KEY` (для `llama-3.3-70b-versatile`) — без них AI-консьерж работает на встроенном синтезаторе по живой БД и так же сохраняет новые ответы в Neon.
  - `TELEGRAM_BOT_TOKEN` и `TELEGRAM_ADMIN_CHAT_ID` — для фактической пересылки сообщений в Telegram-бота и проверки `initData`.
  - Доступ в админку по умолчанию: `admin@sartarosh.uz` / `sartarosh-admin-2026`.

# MEMORY — Журнал контекста проекта SARTAROSH

> Используется как долговременная память проекта для безопасного выполнения `/compact` при приближении к лимиту в 200k токенов.

## Ключевые параметры
- **Папка проекта**: `d:\Doniyor\Sallary app\sartarosh`
- **Локальные скиллы**: `.agents/skills/unslop`, `.agents/skills/frontend-design` и `.agents/skills/ffmpeg`
- **Медиа Hero**: `public/videos/studio-reel.mp4` (`1280x720`, H.264 `yuv420p`, `+faststart`, 0 аудиопотоков, `4.90 МБ`) с постером `public/images/hero-atelier.png`
- **Локаль**: Ташкент, Узбекистан; валюта — Узбекские сумы (`150 000 сум`), телефоны — `+998 XX XXX-XX-XX`.
- **Стек**: Next.js 16.4.6 (`src/proxy.ts`), React 19.3, Tailwind CSS 4.3.3, Motion + GSAP, Neon PostgreSQL (через `neonctl` CLI + Drizzle ORM), Gemini 3.1 Flash Lite + Groq, Telegram Mini App (`/tg`) + Telegram Bot.

## Статус этапов
- **Этап 1 (Инициализация, скиллы, документация, GitHub)**: выполнен (коммит `76df98f`).
- **Этап 2 (Визуальная часть: сайт, AI-виджет UI, админка UI + Hero видео)**: выполнен (коммиты `58a1e9f`, `5747e56`).
- **Этап 3 (Neon PostgreSQL через CLI, Drizzle, Auth, CRUD API)**: выполнен (коммит `b9b2780`).
- **Этап 4 (AI-ассистент: БД админки -> агент -> автозапись в Neon)**: выполнен (коммит `aabf16d`).
- **Этап 5 (Telegram Mini App и Bot интеграция)**: выполнен (`/tg`, `/api/telegram/auth`, `/api/telegram/webhook`, `/api/admin/telegram/test`).
- **Этап 6 (Playwright E2E, линтеры, сборка, релиз)**: следующий шаг.

## Подключения и ссылки (заполняется по мере выполнения)
- **GitHub Remote**: `https://github.com/azimbekoovv-ship-it/sartarosh.git` (аккаунт `azimbekoovv-ship-it`, изолировано от `Salary.git`)
- **Neon Project / Database**: `snowy-feather-15917525` (`aws-eu-central-1`, branch `br-dawn-frog-bg34nrij`, создан через `npx neonctl claim create`, 6 таблиц запушены и засеяны; временный проект без привязки к аккаунту до `2026-12-08`, для сохранения выполните `npx neonctl claim` в проекте)
- **Необходимые секреты для этапов 3–5 (`.env.local`)**: `DATABASE_URL`, `AUTH_SECRET`, `GEMINI_API_KEY` / `GROQ_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`.

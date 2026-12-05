<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Workspace Skills & Project Conventions

- **Local UI & Design Skills**:
  - `.agents/skills/unslop/SKILL.md` — аудит и устранение «AI slop» клише; приоритет тихого хрома, одного сильного визуального акцента, четкой иерархии и аккуратной анимации.
  - `.agents/skills/frontend-design/SKILL.md` — осознанная цветовая палитра, типографика с характером, отказ от шаблонных карточек.
  - `.agents/skills/ffmpeg/SKILL.md` — рецепты и эталонные команды FFmpeg/ffprobe для обработки и сжатия медиафайлов.
- **Локализация и стандарты (Ташкент, Узбекистан)**:
  - Все цены отображаются строго в Узбекских сумах (`150 000 сум`) с `tabular-nums`.
  - Все номера телефонов валидируются и форматируются по стандарту Узбекистана: `+998 XX XXX-XX-XX`.
- **База данных**: Neon PostgreSQL (управление исключительно через Neon CLI — `neonctl`, подключение через Drizzle ORM + `@neondatabase/serverless` / `pg`).
- **Контекст и память**: Актуальный статус, решения, URL репозитория и конфигурация фиксируются в `MEMORY.md` перед достижением лимита контекста (200k токенов) и выполнением `/compact`.
- **Next.js 16**: Для защиты маршрутов используется `src/proxy.ts` (не `middleware.ts`).

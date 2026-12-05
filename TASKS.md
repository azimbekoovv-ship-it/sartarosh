# План разработки: SARTAROSH Barber House (TASKS.md)

> Порядок строго по требованиям: сначала визуальная часть, затем база данных Neon, AI-логика, Telegram Mini App/Bot и финальное E2E-тестирование.

---

### [x] Этап 1: Инициализация проекта, локальные скиллы, документация и GitHub
- [x] **1.1** Создать изолированную папку `sartarosh/` и инициализировать чистый Git-репозиторий (`main`).
- [x] **1.2** Подключить локальные скиллы `unslop` (`heydamir/unslop`) и `frontend-design` (`anthropics/skills`) в `.agents/skills/`.
- [x] **1.3** Создать `PRD.md`, `SPEC.md`, `TASKS.md`, `design.md`, `MEMORY.md` и `AGENTS.md`.
- [x] **1.4** Настроить каркас Next.js 16 (`package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `drizzle.config.ts`, `.env.example`) и установить зависимости.
- [x] **1.5** Сделать коммит Этапа 1, проверить подключённый GitHub (`git remote -v`, `gh auth status`), создать репозиторий `sartarosh` и запушить на GitHub.

---

### [x] Этап 2: Визуальная часть (Анимированный сайт, AI-виджет UI, Админ-панель UI)
- [x] **2.1** Сгенерировать 4 фирменные фотографии студии и мастеров в `public/images/` (`hero-atelier.png`, `barber-timur.png`, `barber-azamat.png`, `barber-farrukh.png`).
- [x] **2.2** Настроить глобальные стили (`globals.css`), токены палитры (Honed Limestone `#F2F3EE` + Forest Obsidian `#141816` + Tashkent Jade `#17594A`) и шрифты (`Unbounded` + `Manrope` с кириллицей) в `layout.tsx`.
- [x] **2.3** Реализовать типизацию (`src/types/cms.ts`), форматтеры Узбекских сумов (`150 000 сум`) и телефонов (`+998 XX XXX-XX-XX`) в `src/lib/format.ts`, а также реалистичные ташкентские данные в `src/lib/default-data.ts`.
- [x] **2.4** Сверстать и анимировать (`Motion` + `GSAP`) публичный сайт студии: `Header`, `HeroSection`, `PhilosophyStrip`, `ServicesLedger` (с фильтрами `layoutId`), `BarbersShowcase`, `BookingFeedbackSection` (с маской `+998`), `Footer`.
- [x] **2.5** Реализовать зафиксированный снизу справа виджет AI-ассистента (`AiAssistantWidget.tsx`) с плавным раскрытием, быстрыми вопросами и режимом предпросмотра.
- [x] **2.6** Реализовать визуальный интерфейс админ-панели (`/admin` и `/admin/login`): вкладки «Контент сайта», «База знаний AI (Q&A)», «Сообщения и заявки» (с кнопками редактирования и удаления), «Telegram и AI».
- [x] **2.7** Провести ревью по правилам `unslop` и `frontend-design`, прогнать `tsc --noEmit`, `npm run lint`, `npm run build`, сделать коммит Этапа 2 и пуш в GitHub.
- [x] **2.8** Подключить локальный скилл `ffmpeg`, установить `yt-dlp` и `ffmpeg`, скачать видео `czbnIR4pbIY`, убрать звук, ограничить до 720p и оптимизировать до 4.90 МБ (`public/videos/studio-reel.mp4`), интегрировать в `HeroSection.tsx`.

---

### [x] Этап 3: База данных Neon PostgreSQL (CLI), Drizzle ORM и серверный CRUD админки
- [x] **3.1** Авторизовать и настроить проект/БД в Neon исключительно через Neon CLI (`neonctl`), получить `DATABASE_URL` в `.env.local`.
- [x] **3.2** Реализовать схему `src/db/schema.ts` (6 таблиц), подключение `src/db/index.ts` и сид-скрипт `src/db/seed.ts`; применить схему через `drizzle-kit push` и засеять стартовые данные.
- [x] **3.3** Реализовать JWT-авторизацию (`/api/auth/login`, `/api/auth/logout`, `/api/auth/me`) и защиту маршрутов через Next.js 16 `src/proxy.ts`.
- [x] **3.4** Реализовать API для публичного чтения сайта (`GET /api/site`), отправки сообщений (`POST /api/messages`) и админского CRUD (настройки, услуги в `сум`, мастера, Q&A, редактирование и удаление сообщений пользователей).
- [x] **3.5** Связать публичный сайт и `/admin` с реальной БД Neon PostgreSQL, сделать коммит и пуш в GitHub.

---

### [ ] Этап 4: AI-ассистент (БД админки → Gemini 3.1 Flash Lite / Groq → автосохранение в Neon)
- [ ] **4.1** Реализовать алгоритм сопоставления вопроса с базой `qa_entries` админки в `src/lib/ai.ts`.
- [ ] **4.2** Подключить провайдеры `Gemini 3.1 Flash Lite` (`@google/genai`) и `Groq` (`llama-3.3-70b-versatile`) с передачей актуальных услуг, цен в `сум` и контактов из Neon DB.
- [ ] **4.3** Реализовать `POST /api/assistant/ask`: при совпадении выдаёт ответ админки, при отсутствии — ответ агента с автоматической записью нового вопроса и ответа в `qa_entries`.
- [ ] **4.4** Подключить `AiAssistantWidget` к `/api/assistant/ask`, протестировать сценарий кеширования и автообучения, сделать коммит и пуш в GitHub.

---

### [ ] Этап 5: Telegram Mini App и интеграция Telegram-бота
- [ ] **5.1** Реализовать серверную библиотеку Telegram (`src/lib/telegram.ts`): проверка `initData` по HMAC-SHA256 и отправка уведомлений о новых заявках/обратной связи в Telegram-бота.
- [ ] **5.2** Связать `POST /api/messages` (обратная связь с сайта и из Mini App) с немедленной отправкой в Telegram-бота и записью статуса `telegram_sent`.
- [ ] **5.3** Создать страницу Telegram Mini App (`/tg`) с поддержкой `telegram-web-app.js`, темой Telegram, прайсом в `сум`, записью и AI-ассистентом.
- [ ] **5.4** Добавить Webhook бота (`/api/telegram/webhook`) и тестовую кнопку отправки в `/admin`, сделать коммит и пуш в GitHub.

---

### [ ] Этап 6: E2E-тестирование Playwright, линтеры, сборка и финальный релиз
- [ ] **6.1** Установить/проверить Playwright Chromium и настроить `playwright.config.ts`.
- [ ] **6.2** Написать E2E-тесты (`e2e/sartarosh.spec.ts`): сайт, анимации, UZS и `+998` валидация, AI-виджет (ответ из админ БД -> новый вопрос в AI -> сохранение в БД -> повторный ответ из БД), админ-панель (редактирование контента, редактирование и удаление сообщений), Telegram Mini App (`/tg`).
- [ ] **6.3** Прогнать `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm run test:e2e`, проверить визуальные скриншоты Playwright.
- [ ] **6.4** Обновить `MEMORY.md` и `TASKS.md`, сделать финальный коммит и пуш в GitHub.

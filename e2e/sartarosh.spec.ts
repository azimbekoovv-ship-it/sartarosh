import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.join(process.cwd(), "e2e-screenshots");

test.describe.serial("SARTAROSH Barber House E2E", () => {
  test("1. Homepage renders video, UZS prices, +998 phone, filters, and captures screenshots", async ({
    page,
  }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page.locator("header").getByText("Morki")).toBeVisible();

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Точная мужская стрижка в центре Ташкента/i,
      })
    ).toBeVisible();

    const heroVideo = page.locator('video[src="/videos/studio-reel.mp4"]');
    await expect(heroVideo).toBeVisible();
    await expect(heroVideo).toHaveJSProperty("muted", true);

    await page.waitForTimeout(800);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop-hero.png"),
      fullPage: false,
    });

    await expect(page.getByText(/150\s+000\s+сум/).first()).toBeVisible();
    await expect(page.getByText("+998 71 200-45-90").first()).toBeVisible();

    // GradientMenu pill expands cleanly on hover
    const navServicesLink = page.locator('header nav a[href="#services"]');
    await expect(navServicesLink).toBeVisible();
    const boxBefore = await navServicesLink.boundingBox();
    await navServicesLink.hover();
    await page.waitForTimeout(550);
    const boxAfter = await navServicesLink.boundingBox();
    expect(boxBefore && boxAfter && boxAfter.width > boxBefore.width).toBeTruthy();

    // Service category filter
    await page.getByRole("tab", { name: "Борода и бритьё" }).click();
    await expect(
      page.getByRole("heading", { name: "Королевское бритьё опасной бритвой" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Мужская стрижка", exact: true })
    ).toHaveCount(0);
    await page.getByRole("tab", { name: "Все услуги" }).click();
    await page.waitForTimeout(300);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "desktop.png"),
      fullPage: false,
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "mobile.png"),
      fullPage: false,
    });

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("2. Fixed AI Assistant checks Admin DB first, falls back to AI agent and saves to DB", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await page.getByRole("button", { name: "Открыть AI-консьержа" }).click();
    const dialog = page.getByRole("dialog", { name: "Ассистент Morki" });
    await expect(dialog).toBeVisible();

    // 1. Existing admin Q&A hit
    await dialog
      .getByRole("button", { name: "Сколько стоит мужская стрижка?" })
      .click();
    await expect(dialog.getByText(/150\s+000\s+сум/)).toBeVisible();
    await expect(dialog.getByText("База студии")).toHaveCount(1);

    // 2. Unseen question -> AI agent -> saved to DB
    const unseen = "Можно ли сделать укладку на свадьбу рано утром?";
    const input = dialog.getByPlaceholder(
      "Задайте вопрос о стрижке или цене..."
    );
    await input.fill(unseen);
    await dialog.getByRole("button", { name: "Отправить вопрос" }).click();
    await expect(
      dialog.getByText("AI-консьерж (сохранено в БД)")
    ).toBeVisible();

    // 3. Re-ask exact question -> now served directly from DB!
    await input.fill(unseen);
    await dialog.getByRole("button", { name: "Отправить вопрос" }).click();
    await expect(dialog.getByText("База студии")).toHaveCount(2);

    await page.getByRole("button", { name: "Закрыть ассистента" }).click();
    await expect(dialog).toBeHidden();
  });

  test("3. Website feedback -> Proxy guard -> Admin login -> Edit & Delete message -> Approve AI Q&A", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await page.locator("#booking-name").fill("Алишер Турсунов");
    await page.locator("#booking-phone").fill("909876543");
    await expect(page.locator("#booking-phone")).toHaveValue(
      "+998 90 987-65-43"
    );
    await page
      .locator("#booking-message")
      .fill("Хочу записаться перед командировкой");
    await page.getByRole("button", { name: "Отправить заявку" }).click();
    await expect(page.getByText(/Заявка принята и сохранена/)).toBeVisible();

    // Unauthenticated /admin redirects to /admin/login via src/proxy.ts
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);

    await page
      .getByRole("button", { name: /Заполнить демо-доступ/ })
      .click();
    await page.getByRole("button", { name: "Войти в админ-панель" }).click();
    await expect(page).toHaveURL(/\/admin$/);

    // Approve AI auto-saved Q&A from Test 2
    await page.getByRole("button", { name: /База знаний AI/ }).click();
    await expect(
      page.getByText("Можно ли сделать укладку на свадьбу рано утром?")
    ).toBeVisible();
    await page.getByRole("button", { name: "Одобрить" }).first().click();
    await expect(page.getByText("Одобрено").first()).toBeVisible();

    // Edit and delete user message
    await page.getByRole("button", { name: /Сообщения и заявки/ }).click();
    await expect(page.getByText("Алишер Турсунов")).toBeVisible();
    await expect(
      page.getByText("Хочу записаться перед командировкой")
    ).toBeVisible();

    const msgCard = page
      .locator("div.py-5")
      .filter({ hasText: "Алишер Турсунов" })
      .first();
    await msgCard.getByRole("button", { name: "Редактировать" }).click();

    const editBox = page
      .locator("div.py-5")
      .filter({ has: page.getByRole("button", { name: "Сохранить изменения" }) })
      .first();
    await editBox
      .locator("textarea")
      .fill("Подтверждено: запись перенесена на 19:00");
    await editBox.locator("select").selectOption("confirmed");
    await editBox.getByRole("button", { name: "Сохранить изменения" }).click();

    await expect(
      page.getByText("Подтверждено: запись перенесена на 19:00")
    ).toBeVisible();

    // Reload to verify DB persistence
    await page.reload();
    await page.getByRole("button", { name: /Сообщения и заявки/ }).click();
    await expect(
      page.getByText("Подтверждено: запись перенесена на 19:00")
    ).toBeVisible();

    // Delete message and verify removal persists across reload
    const msgCardAfterReload = page
      .locator("div.py-5")
      .filter({ hasText: "Алишер Турсунов" })
      .first();
    await msgCardAfterReload.getByRole("button", { name: "Удалить" }).click();
    await expect(page.getByText("Алишер Турсунов")).toHaveCount(0);

    await page.reload();
    await page.getByRole("button", { name: /Сообщения и заявки/ }).click();
    await expect(page.getByText("Алишер Турсунов")).toHaveCount(0);
  });

  test("4. Admin live CMS edit updates public homepage", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/admin/login");
    await page
      .getByRole("button", { name: /Заполнить демо-доступ/ })
      .click();
    await page.getByRole("button", { name: "Войти в админ-панель" }).click();
    await expect(page).toHaveURL(/\/admin$/);

    await page
      .locator("#settings-hero-title")
      .fill("Morki — Премиум стрижка Ташкент");
    await page.getByRole("button", { name: "Сохранить изменения" }).click();
    await expect(page.getByText("Контент сайта обновлён в БД.")).toBeVisible();

    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Morki — Премиум стрижка Ташкент",
      })
    ).toBeVisible();
  });

  test("5. Telegram Mini App (/tg) and Bot Webhook work end-to-end", async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/tg");

    await expect(page.getByText(/150\s+000\s+сум/).first()).toBeVisible();

    await page.getByRole("button", { name: "Запись" }).click();
    await page.locator("#tg-name").fill("Жасур Каримов");
    await page.locator("#tg-phone").fill("934445566");
    await expect(page.locator("#tg-phone")).toHaveValue("+998 93 444-55-66");
    await page.locator("#tg-message").fill("Запись из Mini App");
    await page.getByRole("button", { name: "Отправить заявку" }).click();

    await expect(
      page.getByText("Заявка сохранена в админке и передана в Telegram-бот.")
    ).toBeVisible();

    const webhookRes = await request.post("/api/telegram/webhook", {
      data: {
        message: {
          chat: { id: 123456 },
          text: "/prices",
          from: { first_name: "Jasur" },
        },
      },
    });
    expect(webhookRes.status()).toBe(200);
    const webhookJson = (await webhookRes.json()) as {
      ok: boolean;
      command: string;
      replyText: string;
    };
    expect(webhookJson.ok).toBe(true);
    expect(webhookJson.command).toBe("/prices");
    expect(webhookJson.replyText).toMatch(/150\s+000\s+сум/);

    // Verify Mini App submission appears in Admin Messages
    await page.goto("/admin/login");
    await page
      .getByRole("button", { name: /Заполнить демо-доступ/ })
      .click();
    await page.getByRole("button", { name: "Войти в админ-панель" }).click();
    await expect(page).toHaveURL(/\/admin$/);

    await page.getByRole("button", { name: /Сообщения и заявки/ }).click();
    await expect(page.getByText("Жасур Каримов")).toBeVisible();
    await expect(
      page.locator("div.py-5").filter({ hasText: "Жасур Каримов" }).getByText("Telegram Mini App")
    ).toBeVisible();
  });
});

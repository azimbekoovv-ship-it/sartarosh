import bcrypt from "bcryptjs";
import { count } from "drizzle-orm";
import { executeSql, getDb } from "@/db";
import {
  adminUsers,
  barbers,
  qaEntries,
  services,
  siteSettings,
  userMessages,
} from "@/db/schema";
import {
  DEFAULT_BARBERS,
  DEFAULT_MESSAGES,
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/default-data";
import { normalizeQuestion } from "@/lib/format";

type GlobalBootstrapState = {
  __sartaroshBootstrapPromise?: Promise<void>;
};

const globalBootstrap = globalThis as unknown as GlobalBootstrapState;

async function createTablesIfMissing(): Promise<void> {
  await executeSql(`
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      price_uzs INTEGER NOT NULL,
      duration_min INTEGER NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS barbers (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      experience_years INTEGER NOT NULL,
      specialty TEXT NOT NULL,
      bio TEXT NOT NULL,
      photo_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS qa_entries (
      id SERIAL PRIMARY KEY,
      question TEXT NOT NULL,
      normalized_question TEXT NOT NULL,
      answer TEXT NOT NULL,
      keywords TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'admin',
      is_approved BOOLEAN NOT NULL DEFAULT TRUE,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      hit_count INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS user_messages (
      id SERIAL PRIMARY KEY,
      client_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      service_title TEXT NOT NULL DEFAULT '',
      barber_name TEXT NOT NULL DEFAULT '',
      preferred_date TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'web',
      status TEXT NOT NULL DEFAULT 'new',
      admin_note TEXT NOT NULL DEFAULT '',
      telegram_sent BOOLEAN NOT NULL DEFAULT FALSE,
      telegram_message_id TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}

async function seedDefaults(): Promise<void> {
  const db = getDb();

  const [{ value: settingsCount }] = await db
    .select({ value: count() })
    .from(siteSettings);
  if (Number(settingsCount) === 0) {
    await db
      .insert(siteSettings)
      .values({ key: "main", value: DEFAULT_SITE_SETTINGS })
      .onConflictDoNothing();
  }

  const [{ value: servicesCount }] = await db
    .select({ value: count() })
    .from(services);
  if (Number(servicesCount) === 0) {
    await db.insert(services).values(
      DEFAULT_SERVICES.map((s) => ({
        title: s.title,
        category: s.category,
        description: s.description,
        priceUzs: s.priceUzs,
        durationMin: s.durationMin,
        sortOrder: s.sortOrder,
        isActive: s.isActive,
      }))
    );
  }

  const [{ value: barbersCount }] = await db
    .select({ value: count() })
    .from(barbers);
  if (Number(barbersCount) === 0) {
    await db.insert(barbers).values(
      DEFAULT_BARBERS.map((b) => ({
        name: b.name,
        role: b.role,
        experienceYears: b.experienceYears,
        specialty: b.specialty,
        bio: b.bio,
        photoUrl: b.photoUrl,
        sortOrder: b.sortOrder,
        isActive: b.isActive,
      }))
    );
  }

  const [{ value: qaCount }] = await db
    .select({ value: count() })
    .from(qaEntries);
  if (Number(qaCount) === 0) {
    await db.insert(qaEntries).values(
      DEFAULT_QA_ENTRIES.map((q) => ({
        question: q.question,
        normalizedQuestion: normalizeQuestion(q.question),
        answer: q.answer,
        keywords: q.keywords,
        source: q.source,
        isApproved: q.isApproved,
        isActive: q.isActive,
        hitCount: q.hitCount,
      }))
    );
  }

  const [{ value: msgCount }] = await db
    .select({ value: count() })
    .from(userMessages);
  if (Number(msgCount) === 0) {
    await db.insert(userMessages).values(
      DEFAULT_MESSAGES.map((m) => ({
        clientName: m.clientName,
        phone: m.phone,
        serviceTitle: m.serviceTitle,
        barberName: m.barberName,
        preferredDate: m.preferredDate,
        message: m.message,
        source: m.source,
        status: m.status,
        adminNote: m.adminNote,
        telegramSent: m.telegramSent,
      }))
    );
  }

  const [{ value: adminCount }] = await db
    .select({ value: count() })
    .from(adminUsers);
  if (Number(adminCount) === 0) {
    const email = (
      process.env.ADMIN_EMAIL?.trim() || "admin@sartarosh.uz"
    ).toLowerCase();
    const password =
      process.env.ADMIN_PASSWORD?.trim() || "sartarosh-admin-2026";
    const passwordHash = await bcrypt.hash(password, 10);
    await db
      .insert(adminUsers)
      .values({
        email,
        passwordHash,
        name: "Администратор SARTAROSH",
      })
      .onConflictDoNothing();
  }
}

export async function ensureDatabaseReady(): Promise<void> {
  if (!globalBootstrap.__sartaroshBootstrapPromise) {
    globalBootstrap.__sartaroshBootstrapPromise = (async () => {
      await createTablesIfMissing();
      await seedDefaults();
    })().catch((err) => {
      globalBootstrap.__sartaroshBootstrapPromise = undefined;
      throw err;
    });
  }
  await globalBootstrap.__sartaroshBootstrapPromise;
}

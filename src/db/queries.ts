import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import {
  barbers,
  qaEntries,
  services,
  siteSettings,
  userMessages,
} from "@/db/schema";
import { DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import type {
  BarberItem,
  MessageSource,
  MessageStatus,
  QaEntry,
  ServiceCategory,
  ServiceItem,
  SiteBundle,
  SiteSettings,
  UserMessage,
} from "@/types/cms";

function mapService(row: typeof services.$inferSelect): ServiceItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category as ServiceCategory,
    description: row.description,
    priceUzs: row.priceUzs,
    durationMin: row.durationMin,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
  };
}

function mapBarber(row: typeof barbers.$inferSelect): BarberItem {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    experienceYears: row.experienceYears,
    specialty: row.specialty,
    bio: row.bio,
    photoUrl: row.photoUrl,
    sortOrder: row.sortOrder,
    isActive: row.isActive,
  };
}

function mapQa(row: typeof qaEntries.$inferSelect): QaEntry {
  return {
    id: row.id,
    question: row.question,
    normalizedQuestion: row.normalizedQuestion,
    answer: row.answer,
    keywords: row.keywords,
    source: row.source === "ai" ? "ai" : "admin",
    isApproved: row.isApproved,
    isActive: row.isActive,
    hitCount: row.hitCount,
    createdAt: row.createdAt.toISOString(),
  };
}

export function mapUserMessage(
  row: typeof userMessages.$inferSelect
): UserMessage {
  return {
    id: row.id,
    clientName: row.clientName,
    phone: row.phone,
    serviceTitle: row.serviceTitle,
    barberName: row.barberName,
    preferredDate: row.preferredDate,
    message: row.message,
    source: row.source as MessageSource,
    status: row.status as MessageStatus,
    adminNote: row.adminNote,
    telegramSent: row.telegramSent,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function getPublicSiteData(): Promise<SiteBundle> {
  await ensureDatabaseReady();
  const db = getDb();

  const [settingsRow] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, "main"));

  const serviceRows = await db
    .select()
    .from(services)
    .orderBy(asc(services.sortOrder), asc(services.id));

  const barberRows = await db
    .select()
    .from(barbers)
    .orderBy(asc(barbers.sortOrder), asc(barbers.id));

  const qaRows = await db
    .select()
    .from(qaEntries)
    .where(eq(qaEntries.isActive, true))
    .orderBy(desc(qaEntries.hitCount), desc(qaEntries.id));

  const settings: SiteSettings = settingsRow?.value ?? DEFAULT_SITE_SETTINGS;

  return {
    settings,
    services: serviceRows.map(mapService),
    barbers: barberRows.map(mapBarber),
    qaEntries: qaRows.map(mapQa),
    messages: [],
  };
}

export async function getAdminSiteBundle(): Promise<SiteBundle> {
  await ensureDatabaseReady();
  const db = getDb();

  const [settingsRow] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, "main"));

  const serviceRows = await db
    .select()
    .from(services)
    .orderBy(asc(services.sortOrder), asc(services.id));

  const barberRows = await db
    .select()
    .from(barbers)
    .orderBy(asc(barbers.sortOrder), asc(barbers.id));

  const qaRows = await db
    .select()
    .from(qaEntries)
    .orderBy(desc(qaEntries.id));

  const messageRows = await db
    .select()
    .from(userMessages)
    .orderBy(desc(userMessages.id));

  return {
    settings: settingsRow?.value ?? DEFAULT_SITE_SETTINGS,
    services: serviceRows.map(mapService),
    barbers: barberRows.map(mapBarber),
    qaEntries: qaRows.map(mapQa),
    messages: messageRows.map(mapUserMessage),
  };
}

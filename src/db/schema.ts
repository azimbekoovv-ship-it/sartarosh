import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type { SiteSettings } from "@/types/cms";

export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<SiteSettings>().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(), // 'haircuts' | 'beard' | 'complex'
  description: text("description").notNull(),
  priceUzs: integer("price_uzs").notNull(),
  durationMin: integer("duration_min").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const barbers = pgTable("barbers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  experienceYears: integer("experience_years").notNull(),
  specialty: text("specialty").notNull(),
  bio: text("bio").notNull(),
  photoUrl: text("photo_url").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const qaEntries = pgTable("qa_entries", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  normalizedQuestion: text("normalized_question").notNull(),
  answer: text("answer").notNull(),
  keywords: text("keywords").default("").notNull(),
  source: text("source").default("admin").notNull(), // 'admin' | 'ai'
  isApproved: boolean("is_approved").default(true).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  hitCount: integer("hit_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userMessages = pgTable("user_messages", {
  id: serial("id").primaryKey(),
  clientName: text("client_name").notNull(),
  phone: text("phone").notNull(),
  serviceTitle: text("service_title").default("").notNull(),
  barberName: text("barber_name").default("").notNull(),
  preferredDate: text("preferred_date").default("").notNull(),
  message: text("message").notNull(),
  source: text("source").default("web").notNull(), // 'web' | 'telegram_mini_app'
  status: text("status").default("new").notNull(), // 'new' | 'confirmed' | 'replied' | 'archived'
  adminNote: text("admin_note").default("").notNull(),
  telegramSent: boolean("telegram_sent").default(false).notNull(),
  telegramMessageId: text("telegram_message_id").default("").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

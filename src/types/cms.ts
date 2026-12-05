export type ServiceCategory = "haircuts" | "beard" | "complex";

export interface StudioStandard {
  title: string;
  description: string;
}

export interface SiteSettings {
  brandName: string;
  city: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  address: string;
  phone: string;
  workingHours: string;
  telegramHandle: string;
  paymentMethods: string[];
  standards: StudioStandard[];
}

export interface ServiceItem {
  id: number;
  title: string;
  category: ServiceCategory;
  description: string;
  priceUzs: number;
  durationMin: number;
  sortOrder: number;
  isActive: boolean;
}

export interface BarberItem {
  id: number;
  name: string;
  role: string;
  experienceYears: number;
  specialty: string;
  bio: string;
  photoUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface QaEntry {
  id: number;
  question: string;
  normalizedQuestion: string;
  answer: string;
  keywords: string;
  source: "admin" | "ai";
  isApproved: boolean;
  isActive: boolean;
  hitCount: number;
  createdAt: string;
}

export type MessageSource = "web" | "telegram_mini_app";
export type MessageStatus = "new" | "confirmed" | "replied" | "archived";

export interface UserMessage {
  id: number;
  clientName: string;
  phone: string;
  serviceTitle: string;
  barberName: string;
  preferredDate: string;
  message: string;
  source: MessageSource;
  status: MessageStatus;
  adminNote: string;
  telegramSent: boolean;
  createdAt: string;
}

export interface SiteBundle {
  settings: SiteSettings;
  services: ServiceItem[];
  barbers: BarberItem[];
  qaEntries: QaEntry[];
  messages: UserMessage[];
}

export interface AssistantReply {
  answer: string;
  source: "admin_db" | "ai_agent";
  provider?: string;
  savedToDb: boolean;
  matchedQaId?: number;
}

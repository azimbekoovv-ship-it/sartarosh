import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { adminUsers } from "@/db/schema";
import {
  createAdminToken,
  SESSION_COOKIE_NAME,
  verifyAdminToken,
  type AdminSessionPayload,
} from "@/lib/jwt";

export { createAdminToken, SESSION_COOKIE_NAME, verifyAdminToken };
export type { AdminSessionPayload };

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<AdminSessionPayload | null> {
  await ensureDatabaseReady();
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();

  const [user] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, normalizedEmail));

  if (!user) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return null;

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
  };
}

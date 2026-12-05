import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { mapUserMessage } from "@/db/queries";
import { userMessages } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  await ensureDatabaseReady();
  const db = getDb();
  const rows = await db
    .select()
    .from(userMessages)
    .orderBy(desc(userMessages.id));

  return NextResponse.json({
    messages: rows.map(mapUserMessage),
  });
}

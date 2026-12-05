import { NextResponse } from "next/server";
import { count } from "drizzle-orm";
import { getDb, getDbMode } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { services } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureDatabaseReady();
    const db = getDb();
    const [{ value: servicesCount }] = await db
      .select({ value: count() })
      .from(services);

    return NextResponse.json({
      ok: true,
      dbMode: getDbMode(),
      servicesCount: Number(servicesCount),
    });
  } catch (err) {
    console.error("Health check failed:", err);
    return NextResponse.json(
      { ok: false, error: "Database unavailable" },
      { status: 500 }
    );
  }
}

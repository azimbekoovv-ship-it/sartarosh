import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicSiteData();
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/site failed:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить данные студии" },
      { status: 500 }
    );
  }
}

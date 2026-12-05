import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { siteSettings } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import { formatUzPhone } from "@/lib/format";

const settingsSchema = z.object({
  brandName: z.string().trim().min(1),
  city: z.string().trim().min(1),
  heroTitle: z.string().trim().min(3),
  heroSubtitle: z.string().trim().min(5),
  heroPrimaryCta: z.string().trim().min(2),
  heroSecondaryCta: z.string().trim().min(2),
  address: z.string().trim().min(3),
  phone: z.string().trim().min(9),
  workingHours: z.string().trim().min(3),
  telegramHandle: z.string().trim().min(2),
  paymentMethods: z.array(z.string().trim().min(1)).optional(),
  standards: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        description: z.string().trim().min(1),
      })
    )
    .optional(),
});

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  try {
    await ensureDatabaseReady();
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 }
      );
    }

    const nextValue = {
      ...DEFAULT_SITE_SETTINGS,
      ...parsed.data,
      phone: formatUzPhone(parsed.data.phone),
      paymentMethods:
        parsed.data.paymentMethods ?? DEFAULT_SITE_SETTINGS.paymentMethods,
      standards: parsed.data.standards ?? DEFAULT_SITE_SETTINGS.standards,
    };

    const db = getDb();
    await db
      .insert(siteSettings)
      .values({ key: "main", value: nextValue, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value: nextValue, updatedAt: new Date() },
      });

    revalidatePath("/");
    revalidatePath("/tg");

    return NextResponse.json({ settings: nextValue });
  } catch (err) {
    console.error("PUT /api/admin/settings failed:", err);
    return NextResponse.json(
      { error: "Не удалось обновить настройки" },
      { status: 500 }
    );
  }
}

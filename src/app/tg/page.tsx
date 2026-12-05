import React from "react";
import Script from "next/script";
import { TelegramMiniApp } from "@/components/tg/TelegramMiniApp";
import { getPublicSiteData } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function TelegramPage() {
  const initialData = await getPublicSiteData();
  return (
    <>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
      />
      <TelegramMiniApp initialData={initialData} />
    </>
  );
}

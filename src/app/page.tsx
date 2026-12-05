import React from "react";
import { BarbershopClientPage } from "@/components/site/BarbershopClientPage";
import { getPublicSiteData } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = await getPublicSiteData();
  return <BarbershopClientPage initialData={initialData} />;
}

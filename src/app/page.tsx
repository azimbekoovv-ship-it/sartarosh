import React from "react";
import { BarbershopClientPage } from "@/components/site/BarbershopClientPage";
import { DEFAULT_SITE_BUNDLE } from "@/lib/default-data";

export default function HomePage() {
  return <BarbershopClientPage initialData={DEFAULT_SITE_BUNDLE} />;
}

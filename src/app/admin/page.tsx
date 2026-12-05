import React from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { DEFAULT_SITE_BUNDLE } from "@/lib/default-data";

export default function AdminPage() {
  return <AdminDashboard initialData={DEFAULT_SITE_BUNDLE} mode="preview" />;
}

import React from "react";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getDbMode } from "@/db";
import { getAdminSiteBundle } from "@/db/queries";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const initialData = await getAdminSiteBundle();
  return <AdminDashboard initialData={initialData} mode={getDbMode()} />;
}

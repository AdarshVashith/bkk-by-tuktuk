import { redirect } from "next/navigation";
import { getAdminSession, isAdminPreviewEnabled } from "@/lib/admin-auth";
import { AdminWorkspace } from "@/features/admin/components/AdminWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }
  const initialPreview = await isAdminPreviewEnabled();
  return <AdminWorkspace admin={admin} initialPreview={initialPreview} />;
}

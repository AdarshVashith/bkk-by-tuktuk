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
  return <><a className="block bg-blue-900 p-3 text-center text-white" href="/admin/enquiries">Tour enquiries and beta settings</a><AdminWorkspace admin={admin} initialPreview={initialPreview} /></>;
}

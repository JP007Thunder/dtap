import AdminPageClient from "@/components/admin/AdminPageClient";

/**
 * Admin panel entry. On the static build the sign-in check and settings load
 * run in the browser against Supabase (see AdminPageClient). Page metadata
 * (title "Admin", noindex) comes from app/admin/layout.tsx.
 */
export default function AdminPage() {
  return <AdminPageClient />;
}

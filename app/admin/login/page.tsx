import AdminLoginClient from "@/components/admin/AdminLoginClient";
import { isSupabaseConfigured } from "@/lib/supabase/client";

/** Admin sign-in page. Authentication is handled by Supabase Auth in the browser. */
export default function AdminLoginPage() {
  return <AdminLoginClient configured={isSupabaseConfigured} />;
}

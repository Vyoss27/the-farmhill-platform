"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/store/login");
  }

  return (
    <button type="button" onClick={handleLogout} className="text-sm text-[var(--text-muted)] hover:text-[var(--text-link)]">
      Keluar
    </button>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CustomerLogoutButton() {
  const router = useRouter();
  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/store");
  }

  return (
    <button type="button" onClick={handleLogout} className="text-sm text-[var(--text-muted)] hover:text-[var(--text-link)]">
      Keluar
    </button>
  );
}

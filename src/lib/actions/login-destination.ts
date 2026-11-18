"use server";

import { getCurrentStaff } from "@/lib/auth";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { safeStoreNextPath } from "@/lib/safe-redirect";

/** Staf menuju panel admin; pelanggan kembali ke tujuan awal yang aman setelah autentikasi. */
export async function getLoginDestination(next?: string | null) {
  const staff = await getCurrentStaff();
  if (staff) return "/admin";

  const nextPath = safeStoreNextPath(next);
  const customer = await getCurrentCustomer();
  if (!customer) {
    return `/store/lengkapi-profil${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`;
  }

  return nextPath ?? "/store";
}

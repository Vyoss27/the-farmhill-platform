"use server";

import { z } from "zod";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { notifyAdmin } from "@/lib/notify-admin";

const schema = z.object({
  saran: z.string().trim().min(3, "Ceritain dulu produk apa yang kamu mau").max(500, "Saran terlalu panjang (maksimal 500 karakter)"),
});

/** Forward saran produk pelanggan ke email admin — gak ada tabel DB khusus, cuma notifikasi. */
export async function suggestProduct(input: z.infer<typeof schema>) {
  const customer = await getCurrentCustomer();
  if (!customer) return { ok: false as const, error: "login_required" };

  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Data tidak valid." };

  await notifyAdmin({
    subject: `Saran produk dari ${customer.nama}`,
    text: `Saran produk dari ${customer.nama} (${customer.wa}):\n${parsed.data.saran}`,
  });

  return { ok: true as const };
}

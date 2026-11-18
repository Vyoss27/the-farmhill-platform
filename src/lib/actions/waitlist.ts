"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentCustomer } from "@/lib/customer-auth";

const schema = z.object({ productId: z.string().uuid() });

/** BR-06: pelanggan minta dikabari waktu produk yang lagi habis balik ada stok. */
export async function joinWaitlist(input: z.infer<typeof schema>) {
  const customer = await getCurrentCustomer();
  if (!customer) return { ok: false as const, error: "login_required" };

  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data tidak valid." };

  const product = await db.product.findUnique({ where: { id: parsed.data.productId }, select: { id: true } });
  if (!product) return { ok: false as const, error: "Produk tidak ditemukan." };

  // notifiedAt direset: kalau produk habis lagi setelah pernah dikabari, pelanggan akan dikabari lagi saat stok kembali.
  await db.waitlist.upsert({
    where: { productId_customerId: { productId: parsed.data.productId, customerId: customer.id } },
    update: { notifiedAt: null },
    create: { productId: parsed.data.productId, customerId: customer.id },
  });

  revalidatePath("/store/akun/diingatkan");
  return { ok: true as const };
}

export async function leaveWaitlist(input: z.infer<typeof schema>) {
  const customer = await getCurrentCustomer();
  if (!customer) return { ok: false as const, error: "login_required" };

  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data tidak valid." };

  await db.waitlist.deleteMany({ where: { productId: parsed.data.productId, customerId: customer.id } });

  revalidatePath("/store/akun/diingatkan");
  return { ok: true as const };
}

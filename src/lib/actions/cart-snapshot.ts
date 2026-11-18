"use server";

import { z } from "zod";
import { db } from "@/lib/db";

const schema = z.object({ saleUnitIds: z.array(z.string().uuid()).max(100) });

/**
 * Harga & ketersediaan terbaru untuk item di keranjang. Keranjang disimpan di browser (localStorage), jadi
 * harga/produk di dalamnya bisa sudah usang kalau admin mengubah harga atau menyembunyikan produk. Server tetap
 * memakai harga terbaru saat pesanan dibuat — fungsi ini hanya supaya yang DITAMPILKAN ke pelanggan sama dengan itu.
 */
export async function getCartSnapshot(input: z.infer<typeof schema>) {
  const parsed = schema.safeParse(input);
  if (!parsed.success || parsed.data.saleUnitIds.length === 0) {
    return { prices: {} as Record<string, number>, unavailable: [] as string[] };
  }
  const units = await db.saleUnit.findMany({
    where: { id: { in: parsed.data.saleUnitIds } },
    select: { id: true, harga: true, product: { select: { status: true } } },
  });
  const byId = new Map(units.map((u) => [u.id, u]));
  const prices: Record<string, number> = {};
  const unavailable: string[] = [];
  for (const id of parsed.data.saleUnitIds) {
    const u = byId.get(id);
    // "habis" tetap boleh ada di keranjang (stok dicek ulang saat checkout); "draft"/terhapus tidak.
    if (!u || u.product.status === "draft") unavailable.push(id);
    else prices[id] = Number(u.harga);
  }
  return { prices, unavailable };
}

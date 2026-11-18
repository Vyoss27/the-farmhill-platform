import type { Prisma, PrismaClient } from "@prisma/client";
import { canonicalWa, waVariants } from "@/lib/wa";

type DbClient = PrismaClient | Prisma.TransactionClient;

/** Cari pelanggan berdasarkan nomor WA di semua format yang mungkin tersimpan (08xx / 62xx / +62xx). */
export async function findCustomerByWa(db: DbClient, wa: string) {
  return db.customer.findFirst({ where: { wa: { in: waVariants(wa) } }, orderBy: { createdAt: "asc" } });
}

/** Nomor yang akan disimpan untuk pelanggan baru. */
export function waForStorage(wa: string) {
  return canonicalWa(wa);
}

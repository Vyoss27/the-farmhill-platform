import { PrismaClient } from "@prisma/client";

// Hindari bikin koneksi baru tiap hot-reload di dev (Next.js App Router).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Transaksi interaktif (pembuatan pesanan, pemotongan stok, dst.) berisi beberapa query berurutan. Bawaan Prisma hanya
// memberi waktu 5 detik — kalau database jauh dari server (mis. Supabase Sydney, server di Singapura/Indonesia) tiap
// query bisa 100+ ms dan transaksi putus di tengah dengan error P2028 "Transaction not found". Waktunya dilonggarkan.
export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    transactionOptions: { maxWait: 10_000, timeout: 30_000 },
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

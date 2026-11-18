"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { findCustomerByWa, waForStorage } from "@/lib/customer";
import { isPlausibleWa } from "@/lib/wa";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const waField = z.string().trim().min(8, "Nomor WhatsApp tidak valid").refine(isPlausibleWa, "Nomor WhatsApp tidak valid");

const signUpSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter").max(100, "Nama terlalu panjang"),
  wa: waField,
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
});

/**
 * Siapkan/hubungkan row Customer sebelum akun Supabase Auth dibuat di sisi
 * client. Kalau nomor WA ini sudah pernah checkout sebagai tamu (belum punya akun), riwayat
 * pesanannya otomatis ikut ke akun baru (dicari by WA, bukan bikin customer baru).
 *
 * Nomor yang sudah terhubung ke akun LAIN (email berbeda) ditolak — sebelumnya email-nya ditimpa begitu saja,
 * sehingga siapa pun bisa "merebut" akun/riwayat pesanan orang lain hanya dengan mengetik nomornya.
 */
export async function prepareCustomerSignUp(input: z.infer<typeof signUpSchema>) {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  const { nama, wa, email } = parsed.data;

  if (!rateLimit(`signup:${await clientIp()}`, 10, 10 * 60_000)) {
    return { ok: false as const, error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." };
  }

  const byEmail = await db.customer.findUnique({ where: { email } });
  const byWa = await findCustomerByWa(db, wa);

  if (byEmail && byWa && byEmail.id !== byWa.id) {
    return { ok: false as const, error: "Email ini sudah dipakai akun lain." };
  }
  if (byWa?.email && byWa.email !== email) {
    return { ok: false as const, error: "Nomor WhatsApp ini sudah terhubung ke akun lain." };
  }
  if (byEmail && !byWa) {
    // Email sudah punya data pelanggan dengan nomor lain — jangan membuat baris kedua untuk email yang sama.
    return { ok: false as const, error: "Email ini sudah terdaftar. Silakan masuk, atau ubah nomor WhatsApp di halaman akun." };
  }

  try {
    if (byWa) {
      await db.customer.update({ where: { id: byWa.id }, data: { nama, email } });
    } else {
      await db.customer.create({ data: { nama, wa: waForStorage(wa), email } });
    }
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Gagal menyimpan data, coba lagi." };
  }
}

const updateProfileSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter").max(100, "Nama terlalu panjang"),
  wa: waField,
  alamat: z.string().max(500, "Alamat terlalu panjang").optional(),
});

/** Ubah nama, nomor WhatsApp, dan alamat pelanggan yang sedang login (selalu akun milik sesi ini). */
export async function updateCustomerProfile(input: z.infer<typeof updateProfileSchema>) {
  // Identitas diambil dari sesi login di server, BUKAN dari id yang dikirim klien — sebelumnya siapa pun bisa
  // mengubah profil pelanggan mana pun cukup dengan mengetahui id-nya.
  const current = await getCurrentCustomer();
  if (!current) return { ok: false as const, error: "Sesi login habis, silakan masuk lagi." };

  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  const { nama, wa, alamat } = parsed.data;

  const waTaken = await findCustomerByWa(db, wa);
  if (waTaken && waTaken.id !== current.id) {
    return { ok: false as const, error: "Nomor WhatsApp ini sudah dipakai akun lain." };
  }

  try {
    await db.customer.update({
      where: { id: current.id },
      // Nomor yang tidak berubah (setelah dinormalisasi) dibiarkan persis seperti tersimpan.
      data: { nama, wa: waTaken ? waTaken.wa : waForStorage(wa), alamat: alamat?.trim() || null },
    });
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Gagal menyimpan data, coba lagi." };
  }
}

const completeGoogleSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter").max(100, "Nama terlalu panjang"),
  wa: waField,
});

/**
 * Lengkapi data pelanggan yang baru masuk lewat Google. Email diambil dari sesi login
 * (bukan dari input) — jadi tidak bisa dipakai untuk mengklaim email orang lain. Kalau nomor
 * WA ini sudah pernah dipakai checkout sebagai tamu, riwayat pesanannya ikut tersambung ke akun ini.
 */
export async function completeGoogleProfile(input: z.infer<typeof completeGoogleSchema>) {
  const parsed = completeGoogleSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  const { nama, wa } = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { ok: false as const, error: "Sesi login habis, silakan masuk lagi." };
  const email = user.email;

  if (await db.customer.findUnique({ where: { email } })) return { ok: true as const };

  const byWa = await findCustomerByWa(db, wa);
  if (byWa?.email && byWa.email !== email) {
    return { ok: false as const, error: "Nomor WhatsApp ini sudah dipakai akun lain." };
  }

  try {
    if (byWa) {
      await db.customer.update({ where: { id: byWa.id }, data: { nama, email } });
    } else {
      await db.customer.create({ data: { nama, wa: waForStorage(wa), email } });
    }
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Gagal menyimpan data, coba lagi." };
  }
}

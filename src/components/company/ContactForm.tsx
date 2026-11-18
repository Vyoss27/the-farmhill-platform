"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";

export default function ContactForm({ email }: { email: string }) {
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "");
    const company = String(form.get("company") ?? "");
    const reply = String(form.get("reply") ?? "");
    const topic = String(form.get("topic") ?? "Informasi umum");
    const message = String(form.get("message") ?? "");
    const subject = encodeURIComponent(`Permintaan informasi — ${topic}`);
    const body = encodeURIComponent(
      `Nama: ${name}\nPerusahaan: ${company}\nEmail/WhatsApp: ${reply}\nTopik: ${topic}\n\nPesan:\n${message}`
    );
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <form className="fh-contact-form" onSubmit={handleSubmit}>
      <label>Nama lengkap<input name="name" required placeholder="Nama Anda" /></label>
      <label>Perusahaan / organisasi <input name="company" placeholder="Nama perusahaan (opsional)" /></label>
      <label>Email atau nomor WhatsApp<input name="reply" required placeholder="Kontak yang dapat dihubungi" /></label>
      <label>Topik pembicaraan
        <select name="topic" defaultValue="Informasi umum">
          <option>Informasi umum</option>
          <option>Produk dan kemitraan</option>
          <option>Kunjungan greenhouse</option>
          <option>Akademi dan edukasi</option>
          <option>Solusi greenhouse</option>
        </select>
      </label>
      <label>Pesan<textarea name="message" required placeholder="Ceritakan kebutuhan atau pertanyaan Anda..." /></label>
      <button type="submit" className="fh-button fh-button-orange" style={{ justifySelf: "start" }}>
        Kirim melalui email <ArrowUpRight size={17} />
      </button>
      {sent ? <p role="status" style={{ margin: 0, color: "var(--fh-sage)", fontSize: 12 }}>Aplikasi email Anda akan terbuka untuk mengirim pesan.</p> : null}
      <p style={{ margin: 0, color: "var(--fh-muted)", fontSize: 11 }}>Form ini membuka aplikasi email pada perangkat Anda; pastikan aplikasi email sudah dikonfigurasi.</p>
    </form>
  );
}

"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ImagePlus, LoaderCircle, RefreshCw } from "lucide-react";
import { updateProductPhoto } from "@/lib/actions/manage-product";
import { compressImageForUpload } from "@/lib/compress-image";

export default function ProductPhotoEditor({
  productId,
  productName,
  fotoUrl,
}: {
  productId: string;
  productName: string;
  fotoUrl: string | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [currentUrl, setCurrentUrl] = useState(fotoUrl);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError("Pilih foto JPG, PNG, atau WebP.");
        return;
      }
      const compressed = await compressImageForUpload(file, 900_000);
      const formData = new FormData();
      formData.set("productId", productId);
      formData.set("foto", compressed);
      const result = await updateProductPhoto(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setCurrentUrl(result.url);
      setMessage("Foto berhasil diperbarui.");
      router.refresh();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Foto gagal diproses. Coba file lain.");
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="flex min-w-[190px] items-center gap-2.5">
      <div className="fh-photo-preview relative h-12 w-12 flex-none overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--surface-sunken)]">
        {currentUrl ? (
          <Image src={currentUrl} alt={productName} fill sizes="48px" unoptimized className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--text-subtle)]">
            <ImagePlus size={19} strokeWidth={1.6} />
          </div>
        )}
      </div>
      <div className="min-w-0">
        <button
          type="button"
          disabled={loading}
          onClick={() => inputRef.current?.click()}
          className="fh-upload-button inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 text-[11px] font-semibold text-[var(--text-body)] hover:border-[var(--border-brand)] disabled:opacity-60"
        >
          {loading ? <LoaderCircle size={13} className="animate-spin" /> : currentUrl ? <RefreshCw size={13} /> : <ImagePlus size={13} />}
          {loading ? "Mengunggah…" : currentUrl ? "Ganti foto" : "Tambah foto"}
        </button>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handleFileChange} />
        <p className="mt-1 text-[10px] text-[var(--text-subtle)]">JPG / PNG / WebP</p>
        {message && <p className="fh-upload-success mt-1 text-[10px] font-medium text-[var(--status-success-fg)]">{message}</p>}
        {error && <p className="mt-1 max-w-[190px] text-[10px] text-[var(--status-danger-fg)]">{error}</p>}
      </div>
    </div>
  );
}

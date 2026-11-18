/**
 * Kompres foto di browser sebelum diunggah. Foto kamera HP biasanya 2-6 MB, sedangkan Server Action Next.js
 * membatasi body 1 MB (dan Vercel 4,5 MB) — tanpa kompresi, upload foto dari HP bisa gagal. Gambar
 * dipertahankan cukup jelas dengan sisi terpanjang maksimal 1600 px.
 */
export const BATAS_UPLOAD_BYTES = 900_000;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Gambar tidak bisa dibaca."));
    };
    img.src = url;
  });
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

/** Mengembalikan file gambar yang ukurannya di bawah batas, atau melempar error kalau tidak berhasil mengecilkannya. */
export async function compressImageForUpload(file: File, maxBytes = BATAS_UPLOAD_BYTES): Promise<File> {
  // File kecil: kirim apa adanya (tidak perlu kehilangan kualitas).
  if (file.size <= maxBytes) return file;

  const img = await loadImage(file);
  let maxSide = 1600;

  for (let attempt = 0; attempt < 4; attempt++) {
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Browser tidak mendukung pemrosesan gambar.");
    // Latar putih: PNG transparan tidak boleh jadi hitam saat dikonversi ke JPEG.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.85, 0.75, 0.65, 0.55]) {
      const blob = await toBlob(canvas, quality);
      if (blob && blob.size <= maxBytes) {
        const nama = file.name.replace(/\.[^.]+$/, "") || "bukti";
        return new File([blob], `${nama}.jpg`, { type: "image/jpeg" });
      }
    }
    maxSide = Math.round(maxSide * 0.7);
  }
  throw new Error("Foto terlalu besar dan tidak bisa dikecilkan. Coba gunakan gambar lain atau kompresi terlebih dahulu.");
}

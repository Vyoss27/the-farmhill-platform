"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowUpRight, Play, X } from "lucide-react";

export default function CompanyProfileVideo({ poster }: { poster: string }) {
  const [open, setOpen] = useState(false);
  const videoUrl = process.env.NEXT_PUBLIC_COMPANY_PROFILE_VIDEO_URL?.trim();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <section className="fh-video-section fh-section" aria-labelledby="fh-video-title">
        <div className="fh-container">
          <div className="fh-video-copy" data-reveal>
            <p className="fh-eyebrow">CERITA KAMI DALAM GAMBAR</p>
            <h2 id="fh-video-title">Mengenal lebih dekat perjalanan The Farmhill.</h2>
            <p>
              Lihat bagaimana PT Kebun Bumi Lestari mengembangkan budidaya,
              merawat proses, dan menghadirkan produk segar melalui The Farmhill.
            </p>
          </div>
          <button
            type="button"
            data-reveal
            className="fh-video-poster"
            onClick={() => setOpen(true)}
            aria-label="Putar video company profile The Farmhill"
          >
            <Image src={poster} alt="Cuplikan suasana greenhouse The Farmhill" fill sizes="(max-width: 720px) 100vw, 1100px" />
            <span className="fh-video-poster-shade" />
            <span className="fh-video-play"><Play size={25} fill="currentColor" /></span>
            <span className="fh-video-caption">
              <span>THE FARMHILL</span>
              <strong>Company Profile</strong>
              <ArrowUpRight size={17} />
            </span>
          </button>
          {!videoUrl && (
            <p className="fh-video-note">Video company profile akan ditampilkan di sini setelah file resmi tersedia.</p>
          )}
        </div>
      </section>

      {open && (
        <div
          className="fh-video-modal"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="fh-video-dialog" role="dialog" aria-modal="true" aria-label="Video company profile The Farmhill">
            <button type="button" className="fh-video-close" onClick={() => setOpen(false)} aria-label="Tutup video">
              <X size={22} />
            </button>
            {videoUrl ? (
              <video className="fh-video-player" src={videoUrl} poster={poster} controls autoPlay playsInline preload="none">
                Browser Anda tidak mendukung pemutaran video.
              </video>
            ) : (
              <div className="fh-video-coming-soon">
                <div className="fh-video-coming-poster">
                  <Image src={poster} alt="Greenhouse The Farmhill" fill sizes="90vw" />
                </div>
                <p className="fh-eyebrow">COMPANY PROFILE</p>
                <h2>Video The Farmhill sedang disiapkan.</h2>
                <p>Area video sudah tersedia. File video resmi dapat ditambahkan melalui konfigurasi website.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

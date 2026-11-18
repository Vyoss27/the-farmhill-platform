"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";

export type HeroSlide = {
  overline: string;
  title: string;
  ctaLabel: string;
  ctaHref: string;
  imageSrc: string;
};

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function scrollToSlide(i: number) {
    const track = trackRef.current;
    if (!track) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    track.scrollTo({ left: track.clientWidth * i, behavior });
    setActive(i);
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    setActive(i);
  }

  // Auto-geser tiap 6 detik — timer reset tiap kali active berubah,
  // sehingga slide yang sedang dilihat tidak terlewat.
  useEffect(() => {
    if (slides.length <= 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden) return;
    const timer = setTimeout(() => {
      scrollToSlide((active + 1) % slides.length);
    }, 6000);
    return () => clearTimeout(timer);
  }, [active, slides.length]);

  return (
    <section className="relative">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="fh-store-hero-track flex snap-x snap-mandatory overflow-x-auto rounded-[26px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <Link
            key={i}
            href={slide.ctaHref}
            className="fh-store-hero-slide group relative flex min-h-[286px] w-full flex-none snap-start items-center overflow-hidden bg-[#24472a] px-6 py-8 sm:min-h-[340px] sm:px-10 lg:min-h-[390px] lg:px-14"
          >
            <div className="absolute inset-0">
              <Image
                src={slide.imageSrc}
                alt=""
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.025]"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#173923] via-[#1e482d]/90 to-[#1e482d]/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#173923]/35 via-transparent to-transparent" />

            <div className="relative z-10 w-[88%] max-w-[590px]">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#d9edc8] backdrop-blur-sm sm:text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#a8d477]" />
                {slide.overline}
              </p>
              <h2 className="mt-4 max-w-[570px] font-serif text-[30px] font-semibold leading-[1.08] tracking-[-0.025em] text-white sm:mt-5 sm:text-[40px] lg:text-[48px]">
                {slide.title}
              </h2>
              <span className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[13px] font-bold text-[#294b31] shadow-lg transition-all group-hover:gap-3 group-hover:bg-[#edf5e8]">
                {slide.ctaLabel}
                <span aria-hidden="true">→</span>
              </span>
            </div>
            <div className="pointer-events-none absolute bottom-5 right-6 hidden text-[10px] font-semibold uppercase tracking-[0.22em] text-white/60 sm:block">
              The Farmhill Store
            </div>
          </Link>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Slide ${i + 1}`}
              aria-current={i === active}
              onClick={() => scrollToSlide(i)}
              className={`h-2 rounded-full transition-all ${
                i === active ? "w-8 bg-[var(--surface-brand)]" : "w-2 bg-[var(--border-strong)] hover:bg-[var(--leaf-400)]"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

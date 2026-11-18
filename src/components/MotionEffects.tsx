"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTOR = [
  "[data-reveal]",
  ".fh-section > .fh-container",
  ".fh-section-heading",
  ".fh-card",
  ".fh-trust-item",
  ".fh-stat-card",
  ".fh-value-card",
  ".fh-process-step",
  ".fh-panel",
  ".fh-featured-article",
  ".fh-store-card",
  ".fh-cta",
  ".fh-contact-card",
  ".fh-contact-form",
  ".fh-article-card",
  ".fh-footer-grid > *",
  ".fh-storefront main section",
  ".fh-product-card",
  ".fh-checkout-reveal",
  ".fh-admin-motion > * > *",
].join(",");

/** Lightweight page motion: CSS transitions + IntersectionObserver, no animation runtime. */
export default function MotionEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    let observer: IntersectionObserver | null = null;

    root.classList.remove("fh-motion-ready");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((element) => element.classList.add("fh-visible"));
    } else {
      targets.forEach((element) => {
        element.classList.remove("fh-visible");
        element.classList.add("fh-reveal");

        const siblings = element.parentElement
          ? Array.from(element.parentElement.children).filter((sibling) => sibling.matches(REVEAL_SELECTOR))
          : [];
        const siblingIndex = siblings.indexOf(element);
        const delay = siblingIndex > 0 ? Math.min(siblingIndex * 65, 260) : 0;
        element.style.setProperty("--fh-reveal-delay", `${delay}ms`);
      });
      root.classList.add("fh-motion-ready");

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("fh-visible");
            observer?.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -48px 0px" },
      );
      targets.forEach((element) => observer?.observe(element));
    }

    const headers = Array.from(document.querySelectorAll<HTMLElement>(".fh-header, .fh-store-header"));
    let frame = 0;
    const updateScrollState = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const scrolled = window.scrollY > 18;
        headers.forEach((header) => header.classList.toggle("is-scrolled", scrolled));
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
        root.style.setProperty("--fh-scroll-progress", `${progress}%`);
        frame = 0;
      });
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      if (frame) window.cancelAnimationFrame(frame);
      root.classList.remove("fh-motion-ready");
    };
  }, [pathname]);

  return <div className={`fh-scroll-progress${pathname?.startsWith("/admin") ? " is-hidden" : ""}`} aria-hidden="true" />;
}

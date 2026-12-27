"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTOR = [
  ".igp-hero-copy > *",
  ".igp-hero-visual",
  ".igp-section",
  ".igp-news-hero > *",
  ".igp-featured-card",
  ".igp-news-card",
  ".page-shell > *",
  ".content-card",
  ".admin-link-card",
  ".admin-panel",
  ".profile-card",
  ".auth-shell",
  ".article-content",
  ".admin-record",
].join(", ");

const SCALE_SELECTOR = ".igp-hero-visual, .igp-featured-card";

export function IgpMotionShell() {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      if (glowRef.current) {
        glowRef.current.style.transform = `translate(${event.clientX - 200}px, ${event.clientY - 200}px)`;
      }
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const main = document.getElementById("main");
    if (!main) return;

    const elements = Array.from(main.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    if (elements.length === 0) return;

    const viewportHeight = window.innerHeight || 900;
    let initialStaggerIndex = 0;

    for (const el of elements) {
      el.classList.remove("igp-reveal-visible");
      el.classList.add("igp-reveal");
      if (el.matches(SCALE_SELECTOR)) {
        el.classList.add("igp-reveal-scale");
      }
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportHeight * 0.95) {
        const delayMs = Math.min(initialStaggerIndex * 60, 360);
        el.style.transitionDelay = `${delayMs}ms`;
        initialStaggerIndex += 1;
      } else {
        el.style.transitionDelay = "0ms";
      }
    }

    const reveal = (el: HTMLElement) => {
      el.classList.add("igp-reveal-visible");
      window.setTimeout(() => {
        el.style.transitionDelay = "";
      }, 950);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        let batchIndex = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          if (!target.style.transitionDelay || target.style.transitionDelay === "0ms") {
            target.style.transitionDelay = `${Math.min(batchIndex * 60, 240)}ms`;
            batchIndex += 1;
          }
          reveal(target);
          observer.unobserve(target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );

    const rafId = window.requestAnimationFrame(() => {
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.top < viewportHeight * 0.95) {
          reveal(el);
        } else {
          observer.observe(el);
        }
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [pathname]);

  return <div aria-hidden="true" className="igp-mouse-glow" ref={glowRef} />;
}

"use client";

import React, { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { TransitionLink } from "@/components/TransitionProvider";
import { LiquidBrotherhood } from "@/components/LiquidBrotherhood";
import { r2Video } from "@/lib/media";

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export function HomeHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    let targetX = 0;
    let targetY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let prevTime = performance.now();
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      const sRect = section.getBoundingClientRect();
      if (
        e.clientX >= sRect.left &&
        e.clientX <= sRect.right &&
        e.clientY >= sRect.top &&
        e.clientY <= sRect.bottom
      ) {
        targetX = clamp(((e.clientX - sRect.left) / sRect.width - 0.5) * 2, -1, 1);
        targetY = clamp(((e.clientY - sRect.top) / sRect.height - 0.5) * 2, -1, 1);
      } else {
        targetX = 0;
        targetY = 0;
      }
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - prevTime) / 1000));
      prevTime = now;

      const k = 1 - Math.exp(-6.5 * dt);
      smoothX += (targetX - smoothX) * k;
      smoothY += (targetY - smoothY) * k;

      if (videoWrapRef.current) {
        const vx = -smoothX * 8;
        const vy = -smoothY * 5;
        videoWrapRef.current.style.transform = `translate3d(${vx}px, ${vy}px, 0) scale(1.06)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave
      );
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[92svh] w-full flex-col justify-between overflow-hidden bg-[#0c0c0b] pt-28 pb-10 md:min-h-[95svh] md:pt-32 md:pb-12"
    >
      {/* 1. FULL-BLEED LOOPING SIZZLE VIDEO WITH COUNTER-PARALLAX */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          ref={videoWrapRef}
          className="absolute inset-0 will-change-transform"
          style={{ transform: "scale(1.06)" }}
        >
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster="/video/magic-sizzle-poster.jpg?v=2"
            className="h-full w-full object-cover brightness-[0.68] contrast-[1.08] saturate-[0.95]"
          >
            <source src={r2Video("magic-sizzle.mp4")} type="video/mp4" />
          </video>
        </div>

        {/* 2. SUBTLE HALFTONE TEXTURE OVERLAY ON TOP OF SIZZLE VIDEO */}
        <div className="hero-video-halftone absolute inset-0 opacity-[0.62]" />

        {/* Subtle tactile film grain over halftone */}
        <div className="texture-noise absolute inset-0 opacity-[0.26] mix-blend-overlay" />

        {/* Cinema vignette for center lettering contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 72% 62% at 50% 50%, rgba(12,12,11,0.22) 0%, rgba(12,12,11,0.68) 72%, rgba(12,12,11,0.92) 100%), linear-gradient(180deg, rgba(12,12,11,0.62) 0%, rgba(12,12,11,0.12) 32%, rgba(12,12,11,0.18) 68%, rgba(12,12,11,0.88) 100%)",
          }}
        />
      </div>

      {/* TOP SPACER */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-center px-6 pt-2">
        <span className="meta text-[10px] tracking-[0.26em] text-[#f2ece0]/75">
          COMPTON MAGIC · EST. 1993 · ADIDAS 3SSB
        </span>
      </div>

      {/* 3. CENTERED 3D LIQUID RIPPLE BROTHERHOOD LETTERING */}
      <div className="relative z-20 mx-auto my-auto flex w-full -translate-y-4 items-center justify-center px-6 py-8 md:-translate-y-7 md:px-10">
        <LiquidBrotherhood
          sectionRef={sectionRef}
          className="w-[78vw] sm:w-[54vw] md:w-[40vw] lg:w-[31.5vw]"
        />
      </div>

      {/* 4. CLEAN BOTTOM ACTION BAR */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-5 px-6 md:px-10">
        <div className="flex flex-wrap items-center gap-5">
          <TransitionLink
            href="/history"
            className="group inline-flex items-center gap-3 rounded-full bg-[#efaa1f] px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-[#0c0c0b] uppercase transition-all duration-300 hover:bg-[#ffe082] hover:shadow-[0_0_38px_rgba(239,170,31,0.55)]"
          >
            <span>EXPLORE THE 33-YEAR HISTORY</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </TransitionLink>

          <TransitionLink
            href="/academy"
            className="inline-flex items-center gap-2 border-b border-white/35 pb-1 font-mono text-xs tracking-[0.16em] text-[#f2ece0] uppercase transition-colors hover:border-[#efaa1f] hover:text-[#efaa1f]"
          >
            <span>MAGIC BOYZ ACADEMY</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}

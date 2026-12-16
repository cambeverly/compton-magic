"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { HISTORY_CHAPTERS, VideoItem } from "@/data/content";
import { TransitionLink } from "@/components/TransitionProvider";
import { VideoModal } from "@/components/VideoModal";
import { sound } from "@/lib/sound";

interface EraTheme {
  bg: string;
  cardBg: string;
  glow: string;
  accent: string;
  light: boolean;
}

const ERA_THEMES: EraTheme[] = [
  {
    // 1993 — Obsidian + Layered Champagne-to-Deep Gold
    bg: "#0d0c0a",
    cardBg: "#12100d",
    glow: "radial-gradient(ellipse 62% 55% at 72% 44%, rgba(255,224,130,0.18) 0%, rgba(239,170,31,0.12) 42%, transparent 72%), radial-gradient(ellipse 50% 45% at 18% 82%, rgba(158,101,8,0.18) 0%, transparent 68%)",
    accent: "#efaa1f",
    light: false,
  },
  {
    // 2002 — Crisp Studio White + Burnished Gold (Light Separation)
    bg: "#f6f5f2",
    cardBg: "#fcfbf8",
    glow: "radial-gradient(ellipse 68% 55% at 72% 38%, rgba(239,170,31,0.18) 0%, rgba(255,224,130,0.12) 45%, transparent 72%)",
    accent: "#b8760b",
    light: true,
  },
  {
    // 2018 — Championship Bronze-Gold
    bg: "#1d1405",
    cardBg: "#241907",
    glow: "radial-gradient(ellipse 65% 55% at 68% 48%, rgba(255,224,130,0.24) 0%, rgba(239,170,31,0.16) 44%, transparent 72%), radial-gradient(ellipse 52% 46% at 18% 85%, rgba(158,101,8,0.22) 0%, transparent 68%)",
    accent: "#ffca3a",
    light: false,
  },
  {
    // 2020 → — Warm Chalk Bone (High-Contrast Light Shift + Gold)
    bg: "#f0e9da",
    cardBg: "#f5efe2",
    glow: "radial-gradient(ellipse 60% 50% at 75% 30%, rgba(239,170,31,0.24) 0%, rgba(255,224,130,0.12) 45%, transparent 72%)",
    accent: "#b8760b",
    light: true,
  },
  {
    // 2021–26' — Arena Midnight + Champagne-to-Deep Gold Gradient
    bg: "#0e1116",
    cardBg: "#12161d",
    glow: "radial-gradient(ellipse 65% 55% at 72% 46%, rgba(255,224,130,0.18) 0%, rgba(239,170,31,0.12) 42%, transparent 72%), radial-gradient(ellipse 52% 45% at 22% 84%, rgba(158,101,8,0.2) 0%, transparent 70%)",
    accent: "#efaa1f",
    light: false,
  },
];

// 3 copies so both left and right edges are always seamlessly populated at any screen width
const REEL_COPIES = [0, 1, 2];
const CRAWL_SPEED = 28; // px per second — slow cinematic crawl

export function HomeHistoryScroll() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  // Mutable animation state (kept in refs to avoid per-frame React re-renders)
  const offsetRef = useRef(0);
  const velRef = useRef(CRAWL_SPEED);
  const singleSetWidthRef = useRef(0);
  const isPausedRef = useRef(false);
  const isVideoOpenRef = useRef(false);
  const glideTargetRef = useRef<number | null>(null);
  const activeIdxRef = useRef(0);

  // Pointer drag state
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    startOffset: 0,
    lastX: 0,
    lastTime: 0,
    pointerId: -1,
  });

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    isVideoOpenRef.current = Boolean(activeVideo);
  }, [activeVideo]);

  const measureAndCenter = (chapterIdx?: number) => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const total = HISTORY_CHAPTERS.length;
    const slides = track.children;
    if (slides.length < total * 2) return;

    const first = slides[0] as HTMLElement;
    const secondCopyFirst = slides[total] as HTMLElement;
    const setW = secondCopyFirst.offsetLeft - first.offsetLeft;
    if (setW <= 0) return;

    singleSetWidthRef.current = setW;

    if (chapterIdx !== undefined) {
      const targetSlide = slides[total + chapterIdx] as HTMLElement;
      const centered =
        targetSlide.offsetLeft +
        targetSlide.offsetWidth / 2 -
        viewport.clientWidth / 2;
      offsetRef.current = centered;
      track.style.transform = `translate3d(${-centered}px, 0, 0)`;
    }
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    measureAndCenter(0);

    const onResize = () => {
      measureAndCenter(activeIdxRef.current);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let prevTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - prevTime) / 1000));
      prevTime = now;

      const setW = singleSetWidthRef.current;
      const total = HISTORY_CHAPTERS.length;

      if (setW > 0 && trackRef.current && viewportRef.current) {
        if (!dragRef.current.active) {
          if (glideTargetRef.current !== null) {
            const diff = glideTargetRef.current - offsetRef.current;
            const k = 1 - Math.exp(-7.5 * dt);
            offsetRef.current += diff * k;
            if (Math.abs(diff) < 0.75) {
              offsetRef.current = glideTargetRef.current;
              glideTargetRef.current = null;
              velRef.current = 0;
            }
          } else {
            const shouldHold =
              reducedMotion ||
              isPausedRef.current ||
              isVideoOpenRef.current;
            const targetVel = shouldHold ? 0 : CRAWL_SPEED;
            const k = 1 - Math.exp(-4.5 * dt);
            velRef.current += (targetVel - velRef.current) * k;
            offsetRef.current += velRef.current * dt;
          }

          // Seamlessly wrap within the middle copy [setW, 2 * setW)
          if (offsetRef.current >= setW * 2) {
            offsetRef.current -= setW;
            if (glideTargetRef.current !== null) {
              glideTargetRef.current -= setW;
            }
          } else if (offsetRef.current < setW) {
            offsetRef.current += setW;
            if (glideTargetRef.current !== null) {
              glideTargetRef.current += setW;
            }
          }
        }

        trackRef.current.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;

        // Determine which chapter slide is closest to the horizontal center of the viewport
        const viewCenter =
          offsetRef.current + viewportRef.current.clientWidth / 2;
        const slides = trackRef.current.children;
        let closestIdx = activeIdxRef.current;
        let closestDist = Infinity;

        for (let i = 0; i < total; i++) {
          // Check copy 0, 1, 2 to handle boundary cleanly
          for (let c = 0; c < 3; c++) {
            const slideEl = slides[c * total + i] as HTMLElement | undefined;
            if (!slideEl) continue;
            const slideCenter = slideEl.offsetLeft + slideEl.offsetWidth / 2;
            const dist = Math.abs(slideCenter - viewCenter);
            if (dist < closestDist) {
              closestDist = dist;
              closestIdx = i;
            }
          }
        }

        if (closestIdx !== activeIdxRef.current) {
          activeIdxRef.current = closestIdx;
          setActiveIndex(closestIdx);
        }

        // Update continuous progress bar directly via DOM ref
        if (progressBarRef.current) {
          const normalized = ((offsetRef.current - setW) % setW + setW) % setW;
          const p = normalized / setW;
          progressBarRef.current.style.transform = `scaleX(${Math.max(
            0.04,
            p
          )})`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const glideToChapter = (idx: number) => {
    sound.playClick();
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const setW = singleSetWidthRef.current;
    if (!viewport || !track || setW <= 0) {
      setActiveIndex(idx);
      return;
    }

    const total = HISTORY_CHAPTERS.length;
    // Find the copy (0, 1, or 2) of `idx` closest to current offset for shortest smooth glide
    let bestTarget = offsetRef.current;
    let bestDist = Infinity;
    for (let c = 0; c < 3; c++) {
      const slideEl = track.children[c * total + idx] as HTMLElement | undefined;
      if (!slideEl) continue;
      const centered =
        slideEl.offsetLeft + slideEl.offsetWidth / 2 - viewport.clientWidth / 2;
      const dist = Math.abs(centered - offsetRef.current);
      if (dist < bestDist) {
        bestDist = dist;
        bestTarget = centered;
      }
    }

    glideTargetRef.current = bestTarget;
    activeIdxRef.current = idx;
    setActiveIndex(idx);
  };

  const stepChapter = (delta: number) => {
    const total = HISTORY_CHAPTERS.length;
    const nextIdx = (activeIdxRef.current + delta + total) % total;
    glideToChapter(nextIdx);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Do not intercept clicks on interactive buttons/links
    const target = e.target as HTMLElement;
    if (target.closest("a, button")) return;

    glideTargetRef.current = null;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      startOffset: offsetRef.current,
      lastX: e.clientX,
      lastTime: performance.now(),
      pointerId: e.pointerId,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (!dragRef.current.moved) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
        dragRef.current.active = false;
        return;
      }
      if (Math.abs(dx) > 6) {
        dragRef.current.moved = true;
        viewportRef.current?.setPointerCapture(dragRef.current.pointerId);
      }
    }
    if (dragRef.current.moved) {
      const now = performance.now();
      const dt = Math.max(0.008, (now - dragRef.current.lastTime) / 1000);
      const stepDx = e.clientX - dragRef.current.lastX;
      velRef.current = Math.max(-420, Math.min(420, -stepDx / dt));
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastTime = now;
      offsetRef.current = dragRef.current.startOffset - dx;
    }
  };

  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    if (
      dragRef.current.moved &&
      viewportRef.current?.hasPointerCapture(dragRef.current.pointerId)
    ) {
      viewportRef.current.releasePointerCapture(dragRef.current.pointerId);
    }
    dragRef.current.active = false;
  };

  const chapter = HISTORY_CHAPTERS[activeIndex] ?? HISTORY_CHAPTERS[0];
  const theme = ERA_THEMES[activeIndex] ?? ERA_THEMES[0];
  const isLight = theme.light;

  return (
    <section
      id="history-experience"
      className={`relative w-full overflow-hidden border-t py-16 transition-colors duration-1000 ease-out md:py-24 ${
        isLight
          ? "border-[#0c0c0b]/12 text-[#0c0c0b]"
          : "border-white/10 text-[#f2ece0]"
      }`}
      style={{ backgroundColor: theme.bg }}
    >
      {/* Subtle section-level ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-1000"
        style={{ background: theme.glow }}
      />

      {/* Top Bar */}
      <div className="relative z-10 mx-auto mb-8 max-w-7xl px-6 md:px-10">
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-b pb-5 ${
            isLight ? "border-[#0c0c0b]/15" : "border-white/12"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className="h-2 w-2 rounded-full transition-colors duration-500"
              style={{
                backgroundColor: theme.accent,
                boxShadow: `0 0 12px ${theme.accent}`,
              }}
            />
            <p
              className="meta font-semibold transition-colors duration-500"
              style={{ color: theme.accent }}
            >
              01 · THE HISTORY OF COMPTON MAGIC
            </p>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <span
              className={`meta hidden sm:inline ${
                isLight ? "text-[#0c0c0b]/55" : "text-[#ede8dd]/55"
              }`}
            >
              CHAPTER {chapter.index} / 0{HISTORY_CHAPTERS.length}
            </span>

            {/* Crawl transport controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous era"
                onClick={() => stepChapter(-1)}
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                  isLight
                    ? "border-[#0c0c0b]/20 text-[#0c0c0b] hover:bg-[#0c0c0b] hover:text-[#f2ece0]"
                    : "border-white/15 text-[#ede8dd] hover:border-[#efaa1f]/60 hover:text-[#efaa1f]"
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={isPaused ? "Resume slow crawl" : "Pause slow crawl"}
                onClick={() => {
                  sound.playClick();
                  setIsPaused((prev) => !prev);
                }}
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                  isLight
                    ? "border-[#0c0c0b]/20 text-[#0c0c0b] hover:bg-[#0c0c0b] hover:text-[#f2ece0]"
                    : "border-white/15 text-[#ede8dd] hover:border-[#efaa1f]/60 hover:text-[#efaa1f]"
                }`}
              >
                {isPaused ? (
                  <Play className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Pause className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                aria-label="Next era"
                onClick={() => stepChapter(1)}
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                  isLight
                    ? "border-[#0c0c0b]/20 text-[#0c0c0b] hover:bg-[#0c0c0b] hover:text-[#f2ece0]"
                    : "border-white/15 text-[#ede8dd] hover:border-[#efaa1f]/60 hover:text-[#efaa1f]"
                }`}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <TransitionLink
              href="/history"
              className={`inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                isLight
                  ? "text-[#0c0c0b] hover:text-[#b8760b]"
                  : "text-[#ffe082] hover:text-white"
              }`}
            >
              <span>FULL DOCUMENTARY</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </TransitionLink>
          </div>
        </div>
      </div>

      {/* CONTINUOUS FULL-SECTION SLOW CRAWL PANORAMA */}
      <div
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative z-10 w-full cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing"
      >
        <div
          ref={trackRef}
          className="flex w-max items-stretch gap-6 will-change-transform lg:gap-8"
        >
          {REEL_COPIES.map((copy) =>
            HISTORY_CHAPTERS.map((item, idx) => {
              const itemTheme = ERA_THEMES[idx] ?? ERA_THEMES[0];
              const itemLight = itemTheme.light;

              return (
                <article
                  key={`copy-${copy}-${item.index}`}
                  className={`relative w-[90vw] max-w-[1180px] shrink-0 overflow-hidden rounded-3xl border px-6 py-8 md:w-[84vw] md:px-10 md:py-10 ${
                    itemLight
                      ? "border-[#0c0c0b]/15 text-[#0c0c0b]"
                      : "border-white/12 text-[#f2ece0]"
                  }`}
                  style={{ backgroundColor: itemTheme.cardBg }}
                >
                  {/* Per-era tactile noise + halftone + spotlight */}
                  <div
                    aria-hidden="true"
                    className={`texture-noise pointer-events-none absolute inset-0 ${
                      itemLight
                        ? "opacity-[0.28] mix-blend-multiply"
                        : "opacity-[0.2] mix-blend-soft-light"
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 ${
                      itemLight
                        ? "texture-halftone-dark opacity-[0.38]"
                        : "texture-halftone opacity-[0.38]"
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{ background: itemTheme.glow }}
                  />

                  {/* Giant ghost era watermark inside each crawling panel */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap ${
                      itemLight ? "opacity-[0.06]" : "opacity-[0.05]"
                    }`}
                  >
                    <span
                      className={`font-display-caps text-[clamp(8rem,22vw,22rem)] ${
                        itemLight ? "text-[#0c0c0b]" : "text-[#f2ece0]"
                      }`}
                    >
                      {item.era}
                    </span>
                  </div>

                  {/* 12-col Editorial Split inside each crawling slide */}
                  <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
                    {/* LEFT: Kinetic Year + Narrative Beats */}
                    <div className="lg:col-span-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <span
                          className={`meta ${
                            itemLight ? "text-[#0c0c0b]/65" : "text-[#ede8dd]/60"
                          }`}
                        >
                          {item.kicker}
                        </span>
                        <span
                          className="rounded-full px-3.5 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase"
                          style={{
                            backgroundColor: itemLight
                              ? "#0c0c0b"
                              : `${itemTheme.accent}24`,
                            color: itemLight ? "#f2ece0" : "#ffe082",
                            border: `1px solid ${
                              itemLight ? "#0c0c0b" : `${itemTheme.accent}55`
                            }`,
                          }}
                        >
                          {item.statLabel}: {item.statValue}
                        </span>
                      </div>

                      <div className="mt-3 overflow-hidden">
                        <p
                          className="font-display-caps inline-flex items-center gap-3 text-[clamp(3.2rem,6vw,5.6rem)] leading-[0.88]"
                          style={{
                            color: itemTheme.accent,
                          }}
                        >
                          <span>{item.era}</span>
                          {item.eraOngoing && (
                            <ArrowRight
                              className="h-7 w-7 shrink-0 stroke-[2.5] md:h-9 md:w-9"
                              aria-hidden="true"
                            />
                          )}
                        </p>
                      </div>

                      <h2
                        className={`font-display-caps mt-3 text-3xl md:text-5xl ${
                          itemLight ? "text-[#0c0c0b]" : "text-[#f2ece0]"
                        }`}
                      >
                        {item.title}
                      </h2>

                      <p
                        className={`mt-4 max-w-xl text-sm leading-relaxed md:text-base ${
                          itemLight ? "text-[#0c0c0b]/80" : "text-[#ede8dd]/80"
                        }`}
                      >
                        {item.summary}
                      </p>

                      <ul
                        className={`mt-5 space-y-2.5 border-t pt-5 ${
                          itemLight ? "border-[#0c0c0b]/12" : "border-white/10"
                        }`}
                      >
                        {item.details.slice(0, 2).map((detail) => (
                          <li
                            key={detail}
                            className={`flex items-start gap-3 text-xs leading-relaxed md:text-sm ${
                              itemLight
                                ? "text-[#0c0c0b]/75"
                                : "text-[#ede8dd]/72"
                            }`}
                          >
                            <span
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: itemTheme.accent }}
                            />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-7 flex flex-wrap items-center gap-3">
                        <TransitionLink
                          href="/history"
                          className={`group inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-all duration-300 ${
                            itemLight
                              ? "bg-[#0c0c0b] text-[#f2ece0] hover:bg-[#efaa1f] hover:text-[#0c0c0b]"
                              : "bg-[#efaa1f] text-[#0c0c0b] hover:bg-[#ffe082]"
                          }`}
                        >
                          <span>EXPLORE FULL 33-YEAR HISTORY</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                        </TransitionLink>

                        {item.video && (
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setActiveVideo(item.video || null);
                            }}
                            className={`inline-flex items-center gap-2.5 rounded-full px-5 py-3.5 font-mono text-[11px] tracking-[0.15em] uppercase transition-colors ${
                              itemLight
                                ? "border border-[#0c0c0b]/25 bg-white/70 text-[#0c0c0b] hover:bg-white"
                                : "apple-glass text-[#f2ece0] hover:bg-white/12"
                            }`}
                          >
                            <Play
                              className="h-3.5 w-3.5 fill-current"
                              style={{ color: itemTheme.accent }}
                            />
                            <span>WATCH CLIP</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* RIGHT: Archival Cinema Frame + Secondary Inset */}
                    <div className="relative lg:col-span-6">
                      <div
                        className={`relative aspect-[16/11] w-full overflow-hidden rounded-2xl border bg-[#0c0c0b] shadow-[0_24px_65px_rgba(0,0,0,0.45)] ${
                          itemLight ? "border-[#0c0c0b]/15" : "border-white/15"
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          draggable={false}
                          className={`h-full w-full ${
                            item.image.includes("adidas-hbe") ||
                            item.image.includes("stage-champs")
                              ? "bg-[#0c0c0b] object-contain"
                              : "object-cover"
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0b]/85 via-transparent to-transparent" />

                        {/* Cinema frame caption bar */}
                        <div className="absolute right-0 bottom-0 left-0 flex items-center justify-between border-t border-white/10 bg-[#0c0c0b]/80 px-5 py-3 backdrop-blur-md">
                          <span className="meta text-[10px] text-[#ede8dd]/80">
                            ARCHIVE {item.index} / 0{HISTORY_CHAPTERS.length} ·{" "}
                            {item.title}
                          </span>
                          <span
                            className="meta inline-flex items-center gap-1 text-[10px]"
                            style={{
                              color: itemLight ? "#efaa1f" : itemTheme.accent,
                            }}
                          >
                            <span>{item.era}</span>
                            {item.eraOngoing && (
                              <ArrowRight
                                className="h-3 w-3 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                        </div>
                      </div>

                      {item.secondaryImage && (
                        <div
                          className={`mt-4 ml-auto hidden w-[52%] overflow-hidden rounded-2xl border bg-[#0c0c0b] shadow-[0_18px_45px_rgba(0,0,0,0.48)] sm:block lg:-mt-14 lg:mr-5 ${
                            itemLight
                              ? "border-[#0c0c0b]/15"
                              : "border-white/15"
                          }`}
                        >
                          <div
                            className={`relative aspect-[16/9] w-full overflow-hidden ${
                              item.secondaryImage.includes("stage-champs")
                                ? "bg-black"
                                : ""
                            }`}
                          >
                            <img
                              src={item.secondaryImage}
                              alt={`${item.title} archival detail`}
                              draggable={false}
                              className={`h-full w-full ${
                                item.secondaryImage.includes("stage-champs")
                                  ? "object-contain"
                                  : "object-cover"
                              }`}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Interactive Era Timeline Rail */}
      <div className="relative z-10 mx-auto mt-8 max-w-7xl px-6 pt-2 md:px-10">
        <div
          className={`relative h-[3px] w-full overflow-hidden rounded-full ${
            isLight ? "bg-[#0c0c0b]/15" : "bg-white/12"
          }`}
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#9e6508] via-[#efaa1f] to-[#ffe082]"
            style={{ transform: "scaleX(0.04)" }}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {HISTORY_CHAPTERS.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            const isPast = idx < activeIndex;
            return (
              <button
                key={item.index}
                type="button"
                onClick={() => glideToChapter(idx)}
                className={`group rounded-2xl border px-3 py-2.5 text-left transition-all duration-300 ${
                  isCurrent
                    ? isLight
                      ? "border-[#0c0c0b] bg-[#0c0c0b] text-[#f2ece0]"
                      : "border-[#efaa1f]/60 bg-[#efaa1f]/18 text-[#f2ece0]"
                    : isLight
                      ? "border-[#0c0c0b]/15 bg-white/50 text-[#0c0c0b]/70 hover:border-[#0c0c0b]/40"
                      : isPast
                        ? "border-white/15 bg-white/[0.04] text-[#ede8dd]/70 hover:border-white/30"
                        : "border-white/10 bg-transparent text-[#ede8dd]/50 hover:border-white/25"
                }`}
              >
                <p
                  className={`meta inline-flex items-center gap-1 text-[9px] ${
                    isCurrent
                      ? "text-[#efaa1f]"
                      : isLight
                        ? "text-[#0c0c0b]/55"
                        : "text-[#ede8dd]/45"
                  }`}
                >
                  <span>
                    {item.index} · {item.era}
                  </span>
                  {item.eraOngoing && (
                    <ArrowRight
                      className="h-2.5 w-2.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </p>
                <p className="font-display-caps mt-0.5 truncate text-xs sm:text-sm">
                  {item.title}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
}

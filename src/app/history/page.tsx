"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, Play, Search } from "lucide-react";
import {
  COLLEGE_COACHES,
  HISTORY_CHAPTERS,
  LEADERSHIP,
  PROGRAM_STATS,
  VideoItem,
} from "@/data/content";
import { BrotherhoodMural3D } from "@/components/BrotherhoodMural3D";
import { Timeline3D } from "@/components/Timeline3D";
import type { MuralPlayer } from "@/data/brotherhoodMural";
import { VideoModal } from "@/components/VideoModal";
import { CountUp } from "@/components/CountUp";
import { TransitionLink } from "@/components/TransitionProvider";
import { sound } from "@/lib/sound";

gsap.registerPlugin(ScrollTrigger);

const TIMELINE_STOPS = [
  { id: "era-founders", label: "FOUNDERS" },
  ...HISTORY_CHAPTERS.map((c) => ({ id: `era-${c.index}`, label: c.era })),
  { id: "era-leadership", label: "COACHES" },
];

const CHAPTER_BG_THEMES = [
  { bg: "rgba(13, 12, 10, 0.72)", accent: "#efaa1f", light: false }, // 1993 Obsidian + Gold
  { bg: "rgba(248, 247, 244, 0.98)", accent: "#b8760b", light: true }, // 2002 Studio White + Gold
  { bg: "rgba(28, 20, 7, 0.88)", accent: "#ffca3a", light: false }, // 2018 Championship Bronze-Gold
  { bg: "rgba(243, 238, 226, 0.97)", accent: "#b8760b", light: true }, // 2020 → Warm Chalk Bone Light + Gold
  { bg: "rgba(14, 17, 22, 0.86)", accent: "#efaa1f", light: false }, // 2021–26' Midnight + Gold
];

export default function HistoryPage() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  const [scrollPct, setScrollPct] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [inTimeline3D, setInTimeline3D] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [coachQuery, setCoachQuery] = useState("");
  const [spotlightPlayer, setSpotlightPlayer] = useState<MuralPlayer | null>(null);

  // Scroll tracking for progress spine + active chapter pill
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      setScrollPct(p);

      const ids = TIMELINE_STOPS.map((s) => s.id);
      let current = 0;
      ids.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.45) {
            current = idx;
          }
        }
      });
      setActiveChapter(current);

      const timelineEl = document.getElementById("timeline-reel");
      if (timelineEl) {
        const rect = timelineEl.getBoundingClientRect();
        const isOccupyingView =
          rect.top <= window.innerHeight * 0.35 &&
          rect.bottom >= window.innerHeight * 0.45;
        setInTimeline3D(isOccupyingView);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // GSAP ScrollTrigger choreography
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Hero subtle exit fade on scroll
      gsap.to(".history-hero-chrome", {
        y: -24,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: {
          trigger: ".history-hero-section",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // 2. Per-chapter scroll-driven animations (watermark drift, photo unmask, parallax inset, narrative stagger)
      const chapters = gsap.utils.toArray<HTMLElement>(".history-chapter");
      chapters.forEach((chapterEl) => {
        const watermark = chapterEl.querySelector(".chapter-watermark");
        const panel = chapterEl.querySelector(".chapter-panel");
        const mainPhotoWrap = chapterEl.querySelector(".chapter-photo-main");
        const mainPhotoImg = chapterEl.querySelector(".chapter-photo-img");
        const subPhoto = chapterEl.querySelector(".chapter-photo-sub");
        const bullets = chapterEl.querySelectorAll(".chapter-bullet");

        if (watermark) {
          gsap.fromTo(
            watermark,
            { xPercent: -12 },
            {
              xPercent: 12,
              ease: "none",
              scrollTrigger: {
                trigger: chapterEl,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        if (mainPhotoWrap) {
          gsap.fromTo(
            mainPhotoWrap,
            { clipPath: "inset(12% 0% 12% 0% round 24px)", y: 40 },
            {
              clipPath: "inset(0% 0% 0% 0% round 24px)",
              y: -16,
              ease: "none",
              scrollTrigger: {
                trigger: chapterEl,
                start: "top 85%",
                end: "center center",
                scrub: 0.6,
              },
            }
          );
        }

        if (mainPhotoImg) {
          gsap.fromTo(
            mainPhotoImg,
            { scale: 1.16 },
            {
              scale: 1.0,
              ease: "none",
              scrollTrigger: {
                trigger: chapterEl,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        if (subPhoto) {
          gsap.fromTo(
            subPhoto,
            { y: 65, rotate: 1.5 },
            {
              y: -38,
              rotate: -1,
              ease: "none",
              scrollTrigger: {
                trigger: chapterEl,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        if (panel) {
          gsap.fromTo(
            panel,
            { y: 46, opacity: 0.15 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: chapterEl,
                start: "top 75%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }

        if (bullets.length > 0) {
          gsap.fromTo(
            bullets,
            { x: -16, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              stagger: 0.1,
              duration: 0.65,
              ease: "power2.out",
              scrollTrigger: {
                trigger: chapterEl,
                start: "top 68%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }
      });

      // 4. Founders cards staggered reveal
      gsap.fromTo(
        ".leader-card",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.14,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "#era-founders",
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const jumpTo = (id: string) => {
    sound.playClick();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const filteredCoaches = COLLEGE_COACHES.filter(
    (c) =>
      c.name.toLowerCase().includes(coachQuery.toLowerCase()) ||
      c.org.toLowerCase().includes(coachQuery.toLowerCase()) ||
      c.role.toLowerCase().includes(coachQuery.toLowerCase())
  );

  return (
    <div ref={rootRef} className="relative min-h-screen bg-[#0c0c0b]">
      {/* FIXED LEFT VERTICAL SCROLL-PROGRESS SPINE (desktop) */}
      <aside
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 left-5 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex"
      >
        <span className="meta text-[9px] text-[#efaa1f]">1993</span>
        <div className="relative h-56 w-[2px] overflow-hidden rounded-full bg-white/12">
          <div
            className="w-full origin-top bg-gradient-to-b from-[#9e6508] via-[#efaa1f] to-[#ffe082]"
            style={{
              height: `${Math.max(4, Math.round(scrollPct * 100))}%`,
            }}
          />
        </div>
        <span className="meta text-[9px] text-[#ede8dd]/55">2026</span>
      </aside>

      {/* OPENING 3D BROTHERHOOD SPOTLIGHT WALL */}
      <section className="history-hero-section relative z-10 flex min-h-screen flex-col justify-between overflow-hidden bg-[#0c0c0b]">
        {/* Interactive 3D Curved Brotherhood Mural with Real-Time Spotlight Shader */}
        <BrotherhoodMural3D onActivePlayerChange={setSpotlightPlayer} />

        {/* Top Editorial Masthead Bar */}
        <div className="history-hero-chrome pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 pt-28 md:px-10 md:pt-32">
          <div className="flex items-center gap-3">
            <span className="h-[1px] w-7 bg-[#d6a952]/75" />
            <span className="meta text-[10px] tracking-[0.22em] text-[#e8d5a8]">
              EST. 1993 · COMPTON, CALIFORNIA
            </span>
          </div>
          <div className="hidden items-center gap-2.5 rounded-full border border-white/12 bg-[#0c0c0b]/60 px-3.5 py-1.5 backdrop-blur-md sm:inline-flex">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#e6c67a]"
              style={{ boxShadow: "0 0 8px #f6e3b4" }}
            />
            <span className="meta text-[9.5px] tracking-[0.2em] text-[#ede8dd]/75">
              {spotlightPlayer
                ? `SPOTLIGHT · #${spotlightPlayer.id}`
                : "HOVER ANY PLAYER TO SPOTLIGHT"}
            </span>
          </div>
        </div>

        {/* Flush Architectural Bottom Stat Ledger + Watch Film & Timeline Trigger */}
        <div className="relative z-20 mt-auto border-t border-white/12 bg-[#0c0c0b]/82 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-col items-stretch justify-between lg:flex-row lg:items-center">
            <div className="grid flex-1 grid-cols-2 divide-x divide-white/10 sm:grid-cols-4">
              {PROGRAM_STATS.map((s) => (
                <div key={s.label} className="px-6 py-4 md:px-7 md:py-5">
                  <p className="font-display-caps text-champagne-foil text-2xl md:text-3xl">
                    <CountUp target={s.value} suffix={s.suffix} />
                  </p>
                  <p className="meta mt-1 text-[9px] tracking-[0.18em] text-[#ede8dd]/60">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => jumpTo("timeline-reel")}
              className="group flex items-center justify-center gap-2.5 border-t border-white/10 px-8 py-4 font-mono text-[10px] tracking-[0.2em] text-[#e8d5a8] uppercase transition-colors hover:bg-white/[0.06] hover:text-[#fff6dc] lg:border-t-0 lg:border-l"
            >
              <span>TIMELINE</span>
              <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
            </button>
          </div>
        </div>
      </section>

      {/* INTERACTIVE 3D SPATIAL TIMELINE (1993 — 2026) */}
      <Timeline3D onJumpToChapter={jumpTo} />

      {/* FOUNDERS — RIGHT AFTER THE 3D HELIX */}
      <section
        id="era-founders"
        className="relative z-10 border-t border-white/10 bg-[#0c0c0b]/92 py-28 backdrop-blur-md md:py-36"
      >
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="meta text-[#efaa1f]">EST. 1993 · THE ARCHITECTS</p>
              <h2 className="font-display-caps mt-3 text-4xl text-[#ede8dd] md:text-6xl">
                FOUNDERS
              </h2>
            </div>
            <p className="meta text-[9.5px] tracking-[0.2em] text-[#ede8dd]/45">
              HOVER PORTRAIT TO REVEAL
            </p>
          </div>

          <div className="dim-gallery mt-12 grid gap-8 md:grid-cols-2">
            {LEADERSHIP.map((leader) => (
              <div
                key={leader.name}
                className="leader-card dim-item group overflow-hidden rounded-3xl apple-glass"
              >
                <div className="relative aspect-[4/4] w-full overflow-hidden bg-[#0c0c0b]">
                  <img
                    src={leader.image}
                    alt={leader.name}
                    className="h-full w-full scale-[1.02] object-cover object-top grayscale contrast-[1.18] brightness-[0.94] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:grayscale-0 group-hover:contrast-100 group-hover:brightness-100"
                  />

                  {/* Halftone print dot-screen overlay — clears smoothly on hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-90 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-0"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle, rgba(10, 10, 9, 0.78) 1.35px, transparent 1.55px), radial-gradient(circle, rgba(239, 170, 31, 0.14) 1px, transparent 1.25px)",
                      backgroundSize: "5px 5px, 10px 10px",
                      backgroundPosition: "0 0, 2.5px 2.5px",
                    }}
                  />

                  {/* Subtle warm archival tint that clears on hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#efaa1f]/[0.06] mix-blend-color transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-0"
                  />
                </div>

                <div className="p-7 md:p-8">
                  <p className="meta text-[10px] tracking-[0.2em] text-[#efaa1f]">
                    {leader.role}
                  </p>
                  <h3 className="font-display-caps mt-2 text-2xl text-[#ede8dd] md:text-3xl">
                    {leader.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#ede8dd]/72">
                    {leader.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FIVE SCROLL-ANIMATED INTERACTIVE CHAPTERS WITH COMPTON MAGIC COLOR SHIFTS */}
      <div className="relative z-10">
        {HISTORY_CHAPTERS.map((chapter, idx) => {
          const isReversed = idx % 2 === 1;
          const theme = CHAPTER_BG_THEMES[idx] ?? CHAPTER_BG_THEMES[0];
          const isLight = theme.light;
          return (
            <section
              key={chapter.index}
              id={`era-${chapter.index}`}
              className={`history-chapter relative flex min-h-screen items-center overflow-hidden border-t py-24 transition-colors duration-700 md:py-32 ${
                isLight
                  ? "border-[#0c0c0b]/12 text-[#0c0c0b]"
                  : "border-white/10 text-[#f2ece0]"
              }`}
              style={{ backgroundColor: theme.bg }}
            >
              {/* Giant kinetic background year watermark scrubbing on scroll */}
              <div
                aria-hidden="true"
                className={`chapter-watermark pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap ${
                  isLight ? "opacity-[0.06]" : "opacity-[0.045]"
                }`}
              >
                <span
                  className={`font-display-caps text-[clamp(10rem,28vw,28rem)] ${
                    isLight ? "text-[#0c0c0b]" : "text-[#f2ece0]"
                  }`}
                >
                  {chapter.era}
                </span>
              </div>

              <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-6 md:px-10 lg:grid-cols-12">
                {/* Narrative Glass Panel */}
                <div
                  className={`chapter-panel rounded-3xl p-7 md:p-10 lg:col-span-6 ${
                    isLight
                      ? "border border-[#0c0c0b]/12 bg-white/85 shadow-[0_24px_60px_rgba(12,12,11,0.08)] backdrop-blur-md"
                      : "apple-glass"
                  } ${isReversed ? "lg:order-2" : "lg:order-1"}`}
                >
                  <div
                    className={`flex items-center justify-between gap-4 border-b pb-5 ${
                      isLight ? "border-[#0c0c0b]/12" : "border-white/10"
                    }`}
                  >
                    <div>
                      <span
                        className="meta block font-semibold"
                        style={{ color: theme.accent }}
                      >
                        CHAPTER {chapter.index} · {chapter.kicker}
                      </span>
                      <p
                        className="font-display-caps mt-2 inline-flex items-center gap-2.5 text-5xl md:text-6xl"
                        style={{ color: theme.accent }}
                      >
                        <span>{chapter.era}</span>
                        {chapter.eraOngoing && (
                          <ArrowRight
                            className="h-6 w-6 shrink-0 stroke-[2.5] md:h-7 md:w-7"
                            aria-hidden="true"
                          />
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={`meta text-[9px] ${
                          isLight ? "text-[#0c0c0b]/55" : "text-[#ede8dd]/50"
                        }`}
                      >
                        {chapter.statLabel}
                      </p>
                      <p
                        className={`font-display-caps mt-1 text-2xl md:text-3xl ${
                          isLight ? "text-[#0c0c0b]" : "text-[#f2ece0]"
                        }`}
                      >
                        {chapter.statValue}
                      </p>
                    </div>
                  </div>

                  <h2
                    className={`font-display-caps mt-7 text-[clamp(1.85rem,3.1vw,2.85rem)] ${
                      isLight ? "text-[#0c0c0b]" : "text-[#f2ece0]"
                    }`}
                  >
                    {chapter.title}
                  </h2>

                  <p
                    className={`mt-5 text-base leading-relaxed ${
                      isLight ? "text-[#0c0c0b]/80" : "text-[#ede8dd]/80"
                    }`}
                  >
                    {chapter.summary}
                  </p>

                  <ul
                    className={`mt-6 space-y-3 border-t pt-6 ${
                      isLight ? "border-[#0c0c0b]/12" : "border-white/10"
                    }`}
                  >
                    {chapter.details.map((item) => (
                      <li
                        key={item}
                        className={`chapter-bullet flex items-start gap-3 text-sm leading-relaxed ${
                          isLight ? "text-[#0c0c0b]/75" : "text-[#ede8dd]/72"
                        }`}
                      >
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: theme.accent }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {chapter.video && (
                    <div className="mt-8">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setActiveVideo(chapter.video || null);
                        }}
                        className={`group inline-flex items-center gap-3 rounded-full px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.15em] uppercase transition-all duration-300 ${
                          isLight
                            ? "bg-[#0c0c0b] text-[#f2ece0] hover:bg-[#efaa1f] hover:text-[#0c0c0b]"
                            : "bg-[#efaa1f] text-[#0c0c0b] hover:bg-[#ffe082]"
                        }`}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>WATCH · {chapter.video.title}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Scroll-Unmasked Archival Photography Stage */}
                <div
                  className={`relative lg:col-span-6 ${
                    isReversed ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div
                    className={`chapter-photo-main group relative overflow-hidden rounded-3xl border bg-[#151513] ${
                      isLight
                        ? "border-[#0c0c0b]/12 shadow-[0_24px_65px_rgba(12,12,11,0.18)]"
                        : "border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
                    }`}
                  >
                    <div className="aspect-[16/11] w-full overflow-hidden bg-[#0c0c0b]">
                      <img
                        src={chapter.image}
                        alt={chapter.title}
                        className={`chapter-photo-img h-full w-full ${
                          chapter.image.includes("adidas-hbe") ||
                          chapter.image.includes("stage-champs")
                            ? "object-contain"
                            : "object-cover"
                        }`}
                      />
                    </div>
                    <div className="flex items-center justify-between border-t border-white/10 bg-[#0c0c0b]/80 px-5 py-3.5 backdrop-blur-md">
                      <span className="meta text-[10px] text-[#ede8dd]/70">
                        ARCHIVE {chapter.index} / 05
                      </span>
                      <span className="meta text-[10px] text-[#efaa1f]">
                        {chapter.era}
                      </span>
                    </div>
                  </div>

                  {chapter.secondaryImage && (
                    <div
                      className={`chapter-photo-sub mt-5 ml-auto w-[72%] overflow-hidden rounded-2xl border bg-[#0c0c0b] md:-mt-14 md:mr-6 ${
                        isLight
                          ? "border-[#0c0c0b]/12 shadow-[0_18px_48px_rgba(12,12,11,0.2)]"
                          : "border-white/15 shadow-[0_18px_50px_rgba(0,0,0,0.65)]"
                      }`}
                    >
                      <div
                        className={`aspect-[16/9] w-full overflow-hidden ${
                          chapter.secondaryImage.includes("stage-champs")
                            ? "bg-black"
                            : ""
                        }`}
                      >
                        <img
                          src={chapter.secondaryImage}
                          alt={`${chapter.title} archive detail`}
                          className={`h-full w-full transition-transform duration-700 hover:scale-105 ${
                            chapter.secondaryImage.includes("stage-champs")
                              ? "object-contain"
                              : "object-cover"
                          }`}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}

        {/* CHAPTER 06: COLLEGE & PRO COACHING TREE */}
        <section
          id="era-leadership"
          className="relative border-t border-white/10 bg-[#0c0c0b]/80 py-28 backdrop-blur-md md:py-36"
        >
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            {/* Searchable College & Pro Coaches Tree */}
            <div className="rounded-3xl p-6 apple-glass md:p-10">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                  <p className="meta text-[#efaa1f]">
                    COMPTON MAGIC COACHING TREE · {COLLEGE_COACHES.length} COACHES
                  </p>
                  <h3 className="font-display-caps mt-2 text-3xl text-[#ede8dd] md:text-4xl">
                    COLLEGE &amp; PRO COACHES
                  </h3>
                </div>
                <div className="relative w-full md:w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#ede8dd]/45" />
                  <input
                    type="text"
                    value={coachQuery}
                    onChange={(e) => setCoachQuery(e.target.value)}
                    placeholder="Filter coach or program..."
                    className="w-full rounded-full border border-white/15 bg-black/40 py-2.5 pr-4 pl-11 text-sm text-[#ede8dd] placeholder:text-[#ede8dd]/40 focus:border-[#efaa1f]/60 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCoaches.map((coach) => (
                  <div
                    key={coach.name}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/35 px-5 py-4 transition-colors hover:border-[#efaa1f]/40"
                  >
                    <div>
                      <p className="font-display-caps text-lg text-[#ede8dd]">
                        {coach.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#ede8dd]/55">
                        {coach.role}
                      </p>
                    </div>
                    <span className="meta text-[10px] text-[#efaa1f]">
                      {coach.org}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
                <p className="text-sm text-[#ede8dd]/65">
                  Want to explore the players who wore the crest from 1993 to today?
                </p>
                <div className="flex flex-wrap gap-3">
                  <TransitionLink
                    href="/alumni"
                    className="inline-flex items-center gap-2 rounded-full bg-[#efaa1f] px-6 py-3 font-mono text-xs tracking-[0.15em] text-[#0c0c0b] uppercase transition-colors hover:bg-[#ffe082]"
                  >
                    <span>EXPLORE ALUMNI HALL</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </TransitionLink>
                  <TransitionLink
                    href="/academy"
                    className="inline-flex items-center gap-2 rounded-full px-6 py-3 apple-glass font-mono text-xs tracking-[0.15em] text-[#ede8dd] uppercase hover:bg-white/10"
                  >
                    <span>MAGIC BOYZ ACADEMY</span>
                  </TransitionLink>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* FLOATING CLEAR APPLE LIQUID GLASS TIMELINE SCRUBBER */}
      <div
        className={`fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 transition-all duration-500 md:block ${
          inTimeline3D
            ? "pointer-events-none translate-y-10 opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <div className="relative overflow-hidden rounded-full px-2 py-2 smoked-glass shadow-[0_16px_42px_rgba(0,0,0,0.45)]">
          {/* Live gold progress underline */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#9e6508] via-[#efaa1f] to-[#ffe082] transition-all duration-150"
            style={{ width: `${Math.round(scrollPct * 100)}%` }}
          />
          <div className="flex items-center gap-1">
            {TIMELINE_STOPS.map((stop, idx) => {
              const isActive = idx === activeChapter;
              return (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => jumpTo(stop.id)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] uppercase transition-all duration-300 ${
                    isActive
                      ? "crystal-glider text-white"
                      : "text-[#ede8dd]/70 hover:text-[#ede8dd]"
                  }`}
                >
                  {stop.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Cinema Video Lightbox */}
      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}

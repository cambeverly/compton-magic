"use client";

import React, { useEffect, useRef, useState } from "react";
import { sound } from "@/lib/sound";

export interface TimelineBlock {
  id: number;
  step: string;
  widthPct: number; // Visual width percentage summing to 100
  timeRange: string;
  startLabel: string;
  shortTitle: string;
  title: string;
  description: string;
  highlights: string[];
  barGradient: string;
  isGoldBlock?: boolean;
}

export const ACADEMY_TIMELINE_BLOCKS: TimelineBlock[] = [
  {
    id: 0,
    step: "01",
    widthPct: 12,
    timeRange: "8:45 – 9:00 AM",
    startLabel: "8:45",
    shortTitle: "Launch",
    title: "MORNING LAUNCH",
    description:
      "Every morning starts with intention. Student-athletes check in with coaches, set daily academic and athletic targets, and lock in as a brotherhood before stepping into class.",
    highlights: [
      "Daily goal-setting & readiness",
      "Team huddle & check-in",
      "Lead By Example standards",
    ],
    barGradient: "from-[#2c2c34] via-[#3f3f4a] to-[#2c2c34]",
  },
  {
    id: 1,
    step: "02",
    widthPct: 30,
    timeRange: "9:00 – 11:00 AM",
    startLabel: "9:00",
    shortTitle: "Academics",
    title: "EPIC ACADEMICS",
    description:
      "Instead of 6+ hours of traditional classroom filler, student-athletes complete their core coursework in a focused, distraction-free two-hour block with structured accountability.",
    highlights: [
      "2-hour focused academic block",
      "Real-time progress tracking",
      "Zero late-night homework stress",
    ],
    barGradient: "from-[#3a3a45] via-[#50505f] to-[#363640]",
  },
  {
    id: 2,
    step: "03",
    widthPct: 24,
    timeRange: "11:00 AM – 12:30 PM",
    startLabel: "11:00",
    shortTitle: "Court",
    title: "PRO COURT TRAINING",
    description:
      "Athletes transition straight onto The Magic Lab hardwood for high-rep shooting mechanics, ball-handling, footwork, and competitive game-situation reads with elite coaches.",
    highlights: [
      "Pro-level shooting & footwork reps",
      "Ball-handling & finishing reads",
      "Live competitive game IQ",
    ],
    barGradient: "from-[#c99b44] via-[#e5c37a] to-[#b8862d]",
    isGoldBlock: true,
  },
  {
    id: 3,
    step: "04",
    widthPct: 17,
    timeRange: "12:30 – 1:30 PM",
    startLabel: "12:30",
    shortTitle: "Strength",
    title: "STRENGTH & CONDITIONING",
    description:
      "Age-appropriate athletic performance training focused on first-step explosiveness, agility, core stability, and injury prevention — building durable athletes the right way.",
    highlights: [
      "Speed & first-step agility",
      "Core strength & joint durability",
      "Recovery & nutrition habits",
    ],
    barGradient: "from-[#a87c2b] via-[#d8b268] to-[#8f6620]",
    isGoldBlock: true,
  },
  {
    id: 4,
    step: "05",
    widthPct: 17,
    timeRange: "1:30 – 2:30 PM",
    startLabel: "1:30",
    shortTitle: "Beyond The Court",
    title: "BEYOND THE COURT",
    description:
      "Every afternoon wraps with real-world preparation — public speaking, financial literacy, personal branding, and sports psychology — finishing at 2:30 PM so evenings stay with family.",
    highlights: [
      "Public speaking & interview poise",
      "Financial literacy & NIL basics",
      "Sports psychology & leadership",
    ],
    barGradient: "from-[#8f6822] via-[#c79a42] to-[#745118]",
    isGoldBlock: true,
  },
];

function formatClockParts(progress: number): { time: string; period: string } {
  const totalMinutes = Math.round(
    525 + Math.max(0, Math.min(1, progress)) * 345
  );
  const hours24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 > 12 ? hours24 - 12 : hours24;
  return {
    time: `${hours12}:${mins.toString().padStart(2, "0")}`,
    period,
  };
}

interface AcademyDayTimeline3DProps {
  scheduleMode: "academy" | "traditional";
  onScheduleModeChange: (mode: "academy" | "traditional") => void;
  onActiveBlockChange?: (blockId: number) => void;
  children?: React.ReactNode;
}

export function AcademyDayTimeline3D({
  scheduleMode,
  onScheduleModeChange,
  onActiveBlockChange,
  children,
}: AcademyDayTimeline3DProps) {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stickyGroupRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [fillProgress, setFillProgress] = useState(0);
  const targetFillRef = useRef(0);
  const currentFillRef = useRef(0);

  const [hoveredBlockId, setHoveredBlockId] = useState<number | null>(null);
  const [isStageHovered, setIsStageHovered] = useState(false);

  const targetTiltRef = useRef({ rx: 4, ry: 0, gx: 50, gy: 40 });
  const currentTiltRef = useRef({ rx: 4, ry: 0, gx: 50, gy: 40 });
  const [tilt, setTilt] = useState({ rx: 4, ry: 0, gx: 50, gy: 40 });

  const blockRanges = ACADEMY_TIMELINE_BLOCKS.reduce<
    Array<{ startPct: number; endPct: number }>
  >((acc, block, idx) => {
    const startPct = idx === 0 ? 0 : acc[idx - 1].endPct;
    const endPct = startPct + block.widthPct;
    acc.push({ startPct, endPct });
    return acc;
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      targetFillRef.current = 1;
      currentFillRef.current = 1;
      setFillProgress(1);
      return;
    }

    const updateFromScroll = () => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const scrollableDistance = Math.max(1, rect.height - vh);
      const raw = -rect.top / scrollableDistance;
      targetFillRef.current = Math.max(0, Math.min(1, raw));
    };

    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const df = targetFillRef.current - currentFillRef.current;
      if (Math.abs(df) > 0.0004) {
        currentFillRef.current += df * 0.085;
        setFillProgress(currentFillRef.current);
      } else if (currentFillRef.current !== targetFillRef.current) {
        currentFillRef.current = targetFillRef.current;
        setFillProgress(currentFillRef.current);
      }

      const ct = currentTiltRef.current;
      const tt = targetTiltRef.current;
      const drx = tt.rx - ct.rx;
      const dry = tt.ry - ct.ry;
      const dgx = tt.gx - ct.gx;
      const dgy = tt.gy - ct.gy;

      if (
        Math.abs(drx) > 0.02 ||
        Math.abs(dry) > 0.02 ||
        Math.abs(dgx) > 0.05 ||
        Math.abs(dgy) > 0.05
      ) {
        ct.rx += drx * 0.1;
        ct.ry += dry * 0.1;
        ct.gx += dgx * 0.12;
        ct.gy += dgy * 0.12;
        setTilt({ rx: ct.rx, ry: ct.ry, gx: ct.gx, gy: ct.gy });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const fillPct = fillProgress * 100;
  let scrollActiveId = 0;
  for (let i = 0; i < blockRanges.length; i++) {
    if (fillPct >= blockRanges[i].startPct + 0.5) {
      scrollActiveId = i;
    }
  }

  const activeBlockId =
    hoveredBlockId !== null ? hoveredBlockId : scrollActiveId;

  const activeBlock =
    ACADEMY_TIMELINE_BLOCKS[activeBlockId] || ACADEMY_TIMELINE_BLOCKS[0];

  useEffect(() => {
    if (onActiveBlockChange) {
      onActiveBlockChange(activeBlock.id);
    }
  }, [activeBlock.id, onActiveBlockChange]);

  const jumpToBlock = (idx: number) => {
    sound.playClick();
    const runway = runwayRef.current;
    if (!runway) return;
    const rect = runway.getBoundingClientRect();
    const runwayTopDoc = window.scrollY + rect.top;
    const scrollableDistance = Math.max(1, rect.height - window.innerHeight);
    const range = blockRanges[idx];
    const targetProgress = Math.min(
      1,
      (range.startPct + (range.endPct - range.startPct) * 0.55) / 100
    );
    window.scrollTo({
      top: runwayTopDoc + scrollableDistance * targetProgress,
      behavior: "smooth",
    });
  };

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    targetTiltRef.current = {
      rx: 7 - py * 11,
      ry: (px - 0.5) * 13,
      gx: px * 100,
      gy: py * 100,
    };
  };

  const handleStageMouseLeave = () => {
    setIsStageHovered(false);
    setHoveredBlockId(null);
    targetTiltRef.current = { rx: 4, ry: 0, gx: 50, gy: 40 };
  };

  const clock = formatClockParts(fillProgress);
  const slowCrawlY = -fillProgress * 32;

  return (
    <div
      ref={runwayRef}
      className="relative min-h-[185vh] w-full bg-[#f5f5f7] text-[#1d1d1f]"
    >
      {/* Full-viewport sticky frame: A Day at the Academy (with slow crawl + clean white gap) + locked black Master Life Skills edge below */}
      <div className="sticky top-0 flex min-h-screen w-full flex-col">
        <div className="w-full bg-[#f5f5f7] px-6 pt-24 pb-12 md:px-10 md:pt-28 md:pb-16">
          <div
            ref={stickyGroupRef}
            style={{
              transform: `translate3d(0, ${slowCrawlY}px, 0)`,
              willChange: "transform",
            }}
            className="mx-auto w-full max-w-6xl"
          >
        {/* Heading locked right above the black timeline box */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-[#9e6508] uppercase sm:text-sm">
            8:45 AM – 2:30 PM
          </p>
          <h2 className="font-display-caps mt-1.5 text-3xl text-[#1d1d1f] sm:text-5xl">
            A DAY AT THE ACADEMY
          </h2>
        </div>

        {/* 3D Perspective Stage */}
        <div
          ref={stageRef}
          onMouseMove={handleStageMouseMove}
          onMouseEnter={() => setIsStageHovered(true)}
          onMouseLeave={handleStageMouseLeave}
          style={{ perspective: "1400px" }}
          className="mx-auto mt-8 w-full max-w-5xl"
        >
          {/* Clean, spacious 3D Black Timeline Box */}
          <div
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transformStyle: "preserve-3d",
              willChange: "transform",
            }}
            className="relative rounded-[2rem] border border-black/10 bg-[#0b0b0f] p-6 pb-11 text-white shadow-[0_36px_90px_rgba(10,10,15,0.26),0_12px_30px_rgba(10,10,15,0.14)] sm:p-8 sm:pb-14"
          >
            {/* Subtle spatial grid & cursor spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]"
            >
              <div
                className="absolute inset-0 opacity-[0.14]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(216,178,104,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)",
                  backgroundSize: "48px 48px",
                  maskImage:
                    "radial-gradient(ellipse 80% 75% at 50% 50%, black 35%, transparent 100%)",
                }}
              />
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: isStageHovered ? 1 : 0.4,
                  background: `radial-gradient(600px circle at ${tilt.gx}% ${tilt.gy}%, rgba(229,195,122,0.15), transparent 60%)`,
                }}
              />
              <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#e5c37a]/55 to-transparent" />
            </div>

            {/* 1. Minimal Top Row: Subtle label + Mode Toggle */}
            <div
              style={{ transform: "translateZ(20px)" }}
              className="relative z-10 flex items-center justify-between gap-4"
            >
              <span className="font-mono text-[11px] tracking-[0.18em] text-[#8e8e98] uppercase">
                {scheduleMode === "academy"
                  ? "DAILY SCHEDULE · 5.75 HRS"
                  : "TRADITIONAL SCHOOL · 6.5+ HRS"}
              </span>

              <div className="inline-flex shrink-0 rounded-full border border-white/10 bg-white/[0.04] p-1">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onScheduleModeChange("academy");
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    scheduleMode === "academy"
                      ? "bg-[#e5c37a] text-[#09090b]"
                      : "text-[#a1a1aa] hover:text-white"
                  }`}
                >
                  Academy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onScheduleModeChange("traditional");
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    scheduleMode === "traditional"
                      ? "bg-white text-[#09090b]"
                      : "text-[#a1a1aa] hover:text-white"
                  }`}
                >
                  Traditional
                </button>
              </div>
            </div>

            {/* 2. The 3D Horizontal Bar */}
            <div
              style={{
                transform: "translateZ(36px)",
                transformStyle: "preserve-3d",
              }}
              className="relative z-20 mt-6"
            >
              {scheduleMode === "academy" ? (
                <div
                  style={{ transformStyle: "preserve-3d" }}
                  className="relative rounded-2xl border border-white/10 bg-[#060608] p-2 shadow-[inset_0_4px_16px_rgba(0,0,0,0.85)]"
                >
                  <div
                    style={{ transformStyle: "preserve-3d" }}
                    className="relative flex h-20 w-full gap-1.5 sm:h-24"
                  >
                    {ACADEMY_TIMELINE_BLOCKS.map((block, idx) => {
                      const range = blockRanges[idx];
                      const localFill = Math.max(
                        0,
                        Math.min(
                          1,
                          (fillPct - range.startPct) /
                            Math.max(1, range.endPct - range.startPct)
                        )
                      );
                      const isActive = activeBlockId === block.id;
                      const isHovered = hoveredBlockId === block.id;
                      const isReached = localFill > 0.02;

                      return (
                        <button
                          key={block.id}
                          type="button"
                          onMouseEnter={() => {
                            sound.playHover();
                            setHoveredBlockId(block.id);
                          }}
                          onFocus={() => setHoveredBlockId(block.id)}
                          onClick={() => jumpToBlock(idx)}
                          style={{
                            width: `${block.widthPct}%`,
                            transform: isHovered
                              ? "translateZ(24px) translateY(-4px)"
                              : "translateZ(4px) translateY(0px)",
                            transition:
                              "transform 260ms cubic-bezier(0.22, 1, 0.36, 1), border-color 300ms ease, box-shadow 300ms ease",
                            transformStyle: "preserve-3d",
                          }}
                          className={`relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-xl border px-3 py-2.5 text-left outline-none sm:px-4 sm:py-3 ${
                            isActive
                              ? "border-[#e5c37a]/90 shadow-[0_0_22px_rgba(229,195,122,0.25)]"
                              : "border-white/10 bg-[#131319] hover:border-white/30"
                          }`}
                        >
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-[#14141b]"
                          />

                          <div
                            aria-hidden="true"
                            style={{ width: `${localFill * 100}%` }}
                            className={`absolute inset-y-0 left-0 bg-gradient-to-r ${block.barGradient} transition-opacity duration-300 ${
                              isActive ? "opacity-100" : "opacity-80"
                            }`}
                          />

                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-white/10 via-white/35 to-white/10"
                          />

                          <span
                            className={`relative z-10 font-mono text-[10px] font-medium ${
                              isReached && block.isGoldBlock
                                ? "text-[#09090b]/75"
                                : "text-white/55"
                            }`}
                          >
                            {block.startLabel}
                          </span>

                          <span
                            className={`relative z-10 truncate text-xs font-bold tracking-tight sm:text-sm ${
                              isReached && block.isGoldBlock
                                ? "text-[#09090b]"
                                : "text-white"
                            }`}
                          >
                            {block.shortTitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Glowing playhead line */}
                  <div
                    aria-hidden="true"
                    style={{
                      left: `calc(8px + (100% - 16px) * ${fillProgress})`,
                      transform: "translateX(-50%) translateZ(30px)",
                    }}
                    className="pointer-events-none absolute top-1 bottom-1 z-30 w-[2px] rounded-full bg-[#fff3d1] shadow-[0_0_14px_rgba(242,219,166,0.95)]"
                  />
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-[#060608] p-2 shadow-[inset_0_4px_16px_rgba(0,0,0,0.85)]">
                  <div className="flex h-20 w-full overflow-hidden rounded-xl bg-[#18181f] sm:h-24">
                    <div
                      style={{ width: `${Math.max(12, fillProgress * 100)}%` }}
                      className="flex h-full items-center justify-center bg-gradient-to-r from-[#3a3a42] via-[#4a4a54] to-[#3a3a42] px-4 text-center"
                    >
                      <span className="text-sm font-semibold text-white/90">
                        6.5+ Hours · Traditional Classroom Only
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Large Live Time Ticker */}
            <div
              style={{ transform: "translateZ(26px)" }}
              className="relative z-20 mt-6 flex h-[72px] items-center justify-between gap-4 sm:h-[78px]"
            >
              {scheduleMode === "academy" ? (
                <>
                  <div className="flex items-baseline gap-2.5 tabular-nums">
                    <span className="font-display-caps text-4xl leading-none tracking-tight text-[#f5f1e8] sm:text-5xl md:text-6xl">
                      {clock.time}
                    </span>
                    <span className="font-mono text-base font-semibold tracking-[0.14em] text-[#e5c37a] sm:text-lg">
                      {clock.period}
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-[10px] tracking-[0.18em] text-[#8e8e98] uppercase">
                      BLOCK {activeBlock.step} OF 05
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#e5c37a] sm:text-base">
                      {activeBlock.shortTitle}
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex w-full items-baseline justify-between gap-4">
                  <span className="font-display-caps text-3xl leading-none text-[#f5f1e8] sm:text-4xl">
                    6.5+ HRS SEATED
                  </span>
                  <span className="font-mono text-xs tracking-[0.14em] text-[#a1a1aa] uppercase">
                    0 HRS INTEGRATED TRAINING
                  </span>
                </div>
              )}
            </div>

            {/* 4. Sequential Block Info inside the same black box, separated by a thin white line */}
            {children && (
              <div
                style={{ transform: "translateZ(22px)" }}
                className="relative z-20 mt-6 border-t border-white/15 pt-6"
              >
                {children}
              </div>
            )}
          </div>
        </div>
          </div>
        </div>

        {/* Locked dark edge seamlessly bridging into Master Life Skills below */}
        <div aria-hidden="true" className="min-h-[72px] w-full flex-1 bg-[#08080a]" />
      </div>
    </div>
  );
}

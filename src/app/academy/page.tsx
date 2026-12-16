"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Clock,
  Landmark,
  Mail,
  MapPin,
  Megaphone,
  Mic,
  Phone,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { sound } from "@/lib/sound";
import { r2Video } from "@/lib/media";
import {
  ACADEMY_TIMELINE_BLOCKS,
  AcademyDayTimeline3D,
} from "@/components/AcademyDayTimeline3D";
import { AcademySkills3D } from "@/components/AcademySkills3D";
import { AcademyMediaShowcase } from "@/components/AcademyMediaShowcase";
import {
  ACADEMY_CONTACT,
  BEYOND_THE_COURT_SKILLS,
  CAMP_HOURS,
  GRADE_OPTIONS,
  SHIRT_SIZES,
  TRAINING_SESSIONS,
} from "@/data/academy";

type FormMode = "application" | "camp" | "inquiry";

const SKILL_ICONS = [Megaphone, Mic, Landmark, Brain];

const HERO_BACKDROPS = [
  {
    src: "/academy/photos/group-1.jpg",
    label: "THE BROTHERHOOD",
    caption: "2026–2027 Student-Athletes at The Magic Lab",
  },
  {
    src: "/academy/photos/court-1.jpg",
    label: "FULL COURT",
    caption: "Daily high-tempo skill development & live runs",
  },
  {
    src: "/academy/photos/classroom-1.jpg",
    label: "ACADEMICS",
    caption: "Focused 2-hour morning classroom block",
  },
  {
    src: "/academy/photos/bwill-1.jpg",
    label: "PERFORMANCE",
    caption: "Sports performance & vertical training with B Will",
  },
];

/** Subtle Apple visionOS-inspired 3D spatial tilt surface */
function SpatialStage({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 8,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div style={{ perspective: "1200px" }} className="w-full">
      <div
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.active ? "10px" : "0px"})`,
          transition: tilt.active
            ? "transform 120ms ease-out"
            : "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
          transformStyle: "preserve-3d",
        }}
        className={`relative overflow-hidden ${className}`}
      >
        {/* Soft specular sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(520px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.11), transparent 60%)`,
          }}
        />
        {children}
      </div>
    </div>
  );
}

const LIGHT_INPUT =
  "mt-2 w-full rounded-xl border border-[#d2d2d7] bg-white px-4 py-3.5 text-[15px] text-[#1d1d1f] placeholder:text-[#86868b] transition-all focus:border-[#0c0c0b] focus:ring-2 focus:ring-[#efaa1f]/35 focus:outline-none";

const LIGHT_LABEL = "block text-sm font-medium text-[#1d1d1f]";

export default function AcademyPage() {
  const [activeScheduleBlock, setActiveScheduleBlock] = useState(0);
  const [activeSkillIndex, setActiveSkillIndex] = useState(0);
  const [activeTrainingIndex, setActiveTrainingIndex] = useState(2);
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroReelMuted, setHeroReelMuted] = useState(true);
  const [scheduleMode, setScheduleMode] = useState<"academy" | "traditional">(
    "academy"
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_BACKDROPS.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, []);
  const [formMode, setFormMode] = useState<FormMode>("application");
  const [submittedMode, setSubmittedMode] = useState<FormMode | null>(null);
  const [waiverExpanded, setWaiverExpanded] = useState(false);

  const [appData, setAppData] = useState({
    childFirst: "",
    childLast: "",
    birthDate: "",
    gradeLevel: "8th Grade",
    parentName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zip: "",
    goals: "",
  });

  const [campData, setCampData] = useState({
    athleteFirst: "",
    athleteLast: "",
    birthDate: "",
    gradeLevel: "8th Grade",
    shirtSize: "Adult M",
    parentName: "",
    parentEmail: "",
    parentPhone: "",
    allergies: "",
    inhalerInfo: "",
    waiverAccepted: false,
  });

  const [inquiryData, setInquiryData] = useState({
    parentName: "",
    studentName: "",
    phone: "",
    email: "",
    interest: "2026–2027 Full-Time Academy",
    goals: "",
  });

  const activeSkill = BEYOND_THE_COURT_SKILLS[activeSkillIndex];
  const ActiveSkillIcon = SKILL_ICONS[activeSkillIndex] || Megaphone;

  const jumpToForm = (mode: FormMode, prefillInterest?: string) => {
    sound.playClick();
    setSubmittedMode(null);
    setFormMode(mode);
    if (prefillInterest) {
      setInquiryData((prev) => ({ ...prev, interest: prefillInterest }));
    }
    const el = document.getElementById("enroll");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleApplicationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appData.childFirst.trim() || !appData.childLast.trim() || !appData.email.trim()) {
      return;
    }
    sound.playClick();
    setSubmittedMode("application");
  };

  const handleCampSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !campData.athleteFirst.trim() ||
      !campData.athleteLast.trim() ||
      !campData.parentEmail.trim() ||
      !campData.waiverAccepted
    ) {
      return;
    }
    sound.playClick();
    setSubmittedMode("camp");
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryData.parentName.trim() || !inquiryData.email.trim() || !inquiryData.phone.trim()) {
      return;
    }
    sound.playClick();
    setSubmittedMode("inquiry");
  };

  return (
    <div className="min-h-screen">
      {/* =========================================================
          1. ACADEMY HERO — FULL-BLEED CINEMA HEADER + LIVE LAB REEL
          ========================================================= */}
      <section className="relative flex min-h-[90svh] w-full flex-col justify-between overflow-hidden bg-[#0c0c0b] pt-28 pb-12 md:pt-36 md:pb-16">
        {/* Full-bleed crossfading Magic Lab photography backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {HERO_BACKDROPS.map((slide, idx) => (
            <img
              key={slide.src}
              src={slide.src}
              alt=""
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[1400ms] ease-out animate-ken-burns ${
                idx === heroSlide ? "opacity-55" : "opacity-0"
              }`}
            />
          ))}
          {/* Signature Compton Magic halftone + grain + cinema vignette */}
          <div className="hero-video-halftone absolute inset-0 opacity-[0.45]" />
          <div className="texture-noise absolute inset-0 opacity-[0.22] mix-blend-overlay" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(105deg, rgba(12,12,11,0.92) 0%, rgba(12,12,11,0.72) 48%, rgba(12,12,11,0.52) 100%), linear-gradient(180deg, rgba(12,12,11,0.72) 0%, rgba(12,12,11,0.18) 38%, rgba(12,12,11,0.94) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 md:px-10">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Editorial Title + Forefront CTAs */}
            <div className="text-left lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#d8b268]/35 bg-black/45 px-4 py-1.5 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#efaa1f] shadow-[0_0_8px_#ffe082]" />
                <p className="meta text-[9.5px] tracking-[0.22em] text-[#f2dba6]">
                  2026–2027 SCHOOL YEAR · ENROLLMENT OPEN · CORONA, CA
                </p>
              </div>

              <h1 className="font-display-caps mt-6 text-5xl leading-[0.9] tracking-tight text-[#f5f1e8] sm:text-6xl md:text-7xl lg:text-[5.25rem]">
                MAGIC BOYZ
                <span className="text-champagne-foil mt-1 block">ACADEMY</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#d4d4dc] md:text-lg">
                Focused academics in the morning. Elite basketball development,
                sports performance with B Will, D1 college exposure, and life
                skills every afternoon at The Magic Lab.
              </p>

              {/* Forefront Action Center — Apply & Register */}
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => jumpToForm("application")}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#f2dba6] via-[#e5c37a] to-[#cfa34f] p-6 text-left text-[#09090b] shadow-[0_20px_60px_rgba(216,178,104,0.3)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_80px_rgba(229,195,122,0.45)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-[#09090b]/12 px-3 py-1 font-mono text-[9.5px] font-bold tracking-[0.16em] text-[#09090b] uppercase">
                      FULL-TIME ACADEMY
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#09090b] text-[#f2dba6] transition-transform duration-300 group-hover:translate-x-1">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="mt-5">
                    <span className="font-display-caps block text-2xl leading-none tracking-tight sm:text-[1.7rem]">
                      APPLY FOR 2026–2027
                    </span>
                    <span className="mt-1.5 block text-xs font-medium text-[#09090b]/75">
                      8:45 AM – 2:30 PM daily at The Magic Lab.
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => jumpToForm("camp")}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl apple-glass p-6 text-left text-white transition-all duration-300 hover:-translate-y-1 hover:border-[#e5c37a]/70"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full border border-[#d8b268]/40 bg-[#d8b268]/15 px-3 py-1 font-mono text-[9.5px] font-bold tracking-[0.16em] text-[#f2dba6] uppercase">
                      SEASONAL CAMP
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#f2dba6] transition-all duration-300 group-hover:translate-x-1 group-hover:border-[#e5c37a] group-hover:bg-[#e5c37a] group-hover:text-[#09090b]">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="mt-5">
                    <span className="font-display-caps block text-2xl leading-none tracking-tight text-[#f5f1e8] sm:text-[1.7rem]">
                      REGISTER FOR CAMP
                    </span>
                    <span className="mt-1.5 block text-xs text-[#c8c8d0]">
                      Back 2 School Camp — reps, shooting &amp; live games.
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Right: Live Looping Magic Lab Cinema Preview Card */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-sm overflow-hidden rounded-[2rem] apple-glass p-3 shadow-[0_32px_90px_rgba(0,0,0,0.65)] lg:ml-auto lg:mr-0">
                <div className="relative aspect-[9/13] w-full overflow-hidden rounded-[1.4rem] bg-black">
                  <video
                    src={r2Video("day1.mp4")}
                    poster="/academy/reels/day1.jpg"
                    autoPlay
                    loop
                    muted={heroReelMuted}
                    playsInline
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" />

                  {/* Top Live Pill */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[9px] tracking-[0.16em] text-[#f2dba6] uppercase backdrop-blur-md">
                      <Play className="h-2.5 w-2.5 fill-current" />
                      DAY 1 · THE MAGIC LAB
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setHeroReelMuted((m) => !m);
                      }}
                      aria-label={heroReelMuted ? "Unmute preview" : "Mute preview"}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/60 text-[#f2dba6] backdrop-blur-md transition-colors hover:bg-[#e5c37a] hover:text-[#09090b]"
                    >
                      {heroReelMuted ? (
                        <VolumeX className="h-3.5 w-3.5" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Bottom Caption inside Video Card */}
                  <div className="absolute inset-x-0 bottom-0 p-4 text-left">
                    <p className="font-display-caps text-xl text-[#f5f1e8]">
                      INSIDE THE LAB
                    </p>
                    <p className="mt-1 text-xs text-[#d4d4dc]">
                      Classroom · Gear Drop · Performance · Full Court
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Quick-read glass facility strip + backdrop chapter switcher */}
          <div className="mt-10 grid gap-3 text-left sm:grid-cols-3 lg:grid-cols-12">
            <div className="rounded-2xl smoked-glass px-5 py-4 lg:col-span-3">
              <p className="meta text-[9px] tracking-[0.18em] text-[#ede8dd]/50">
                DAILY HOURS
              </p>
              <p className="mt-1 text-sm font-semibold text-[#f5f1e8]">
                8:45 AM – 2:30 PM
              </p>
            </div>
            <div className="rounded-2xl smoked-glass px-5 py-4 lg:col-span-3">
              <p className="meta text-[9px] tracking-[0.18em] text-[#ede8dd]/50">
                LOCATION
              </p>
              <p className="mt-1 text-sm font-semibold text-[#f5f1e8]">
                The Magic Lab · Corona, CA
              </p>
            </div>
            <div className="rounded-2xl smoked-glass px-5 py-4 lg:col-span-3">
              <p className="meta text-[9px] tracking-[0.18em] text-[#ede8dd]/50">
                ADMISSIONS LINE
              </p>
              <a
                href={ACADEMY_CONTACT.phoneHref}
                className="mt-1 inline-block text-sm font-semibold text-[#e5c37a] hover:underline"
              >
                {ACADEMY_CONTACT.phoneDisplay}
              </a>
            </div>

            {/* Interactive Hero Scene Selector */}
            <div className="flex flex-col justify-between rounded-2xl smoked-glass px-5 py-4 sm:col-span-3 lg:col-span-3">
              <p className="meta text-[9px] tracking-[0.18em] text-[#d8b268]">
                SCENE · {HERO_BACKDROPS[heroSlide].label}
              </p>
              <div className="mt-2 flex items-center gap-1.5">
                {HERO_BACKDROPS.map((slide, idx) => (
                  <button
                    key={slide.label}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setHeroSlide(idx);
                    }}
                    aria-label={`Show ${slide.label}`}
                    className={`h-1.5 flex-1 rounded-full transition-all ${
                      idx === heroSlide
                        ? "bg-[#e5c37a]"
                        : "bg-white/20 hover:bg-white/45"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. HOW A DAY WORKS — UNIFIED SLOW-CRAWL 3D TIMELINE
          ========================================================= */}
      <section className="bg-[#f5f5f7] text-[#1d1d1f]">
        <AcademyDayTimeline3D
          scheduleMode={scheduleMode}
          onScheduleModeChange={setScheduleMode}
          onActiveBlockChange={setActiveScheduleBlock}
        >
          {/* Sequential Block Info rendered inside the unified black 3D box */}
          {(() => {
            const activePhase =
              ACADEMY_TIMELINE_BLOCKS[activeScheduleBlock] ||
              ACADEMY_TIMELINE_BLOCKS[0];
            return (
              <div className="flex min-h-[148px] flex-col justify-between text-left">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#d8b268]/30 bg-[#d8b268]/10 px-3.5 py-1.5 text-xs font-semibold text-[#f2dba6]">
                    <Clock className="h-3.5 w-3.5 text-[#e5c37a]" />
                    <span>{activePhase.timeRange}</span>
                  </div>

                  {/* Subtle sequential step selector (01 · 02 · 03 · 04 · 05) */}
                  <div className="flex items-center gap-1.5">
                    {ACADEMY_TIMELINE_BLOCKS.map((b, i) => (
                      <button
                        key={b.step}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setActiveScheduleBlock(i);
                        }}
                        className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] transition-all ${
                          i === activeScheduleBlock
                            ? "bg-[#e5c37a] text-[#09090b]"
                            : "border border-white/10 bg-white/[0.04] text-[#8e8e98] hover:text-white"
                        }`}
                      >
                        {b.step}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-12 md:items-end">
                  <div className="md:col-span-8">
                    <h3 className="font-display-caps text-2xl text-[#f5f1e8] sm:text-3xl">
                      {activePhase.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#c8c8d0] sm:text-[15px]">
                      {activePhase.description}
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3 md:col-span-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#e5c37a] uppercase">
                      KEY FOCUS
                    </p>
                    <ul className="mt-2 space-y-1">
                      {activePhase.highlights.map((item) => (
                        <li
                          key={item}
                          className="text-xs font-medium text-[#d4d4dc]"
                        >
                          · {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })()}
        </AcademyDayTimeline3D>
      </section>

      {/* =========================================================
          2.5 INSIDE THE MAGIC LAB & DIVISION I COLLEGE VISITS
          ========================================================= */}
      <AcademyMediaShowcase />

      {/* =========================================================
          3. BEYOND THE COURT — INTERACTIVE 3D SCULPTURE + CURRICULUM
          ========================================================= */}
      <section className="relative z-10 bg-[#08080a] pt-16 pb-24 text-white md:pt-20 md:pb-32">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="meta text-[10px] tracking-[0.22em] text-[#d8b268]">
              BEYOND THE COURT · INTERACTIVE 3D PILLARS
            </p>
            <h2 className="font-display-caps mt-3 text-4xl text-[#f5f1e8] md:text-6xl">
              MASTER LIFE SKILLS
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#c8c8cc] md:text-lg">
              Basketball opens doors. Character, communication, and financial
              wisdom keep them open for life. Spin the 3D sculpture or select a
              pillar below.
            </p>
          </div>

          {/* 2-Column 3D Interactive Sculpture + Editorial Breakdown */}
          <div className="mt-14 grid items-center gap-8 rounded-[2rem] border border-white/[0.09] bg-gradient-to-b from-[#111115] to-[#0a0a0d] p-6 shadow-[0_32px_100px_rgba(0,0,0,0.7)] md:p-10 lg:grid-cols-12">
            {/* Left: Real Interactive 3D Sculptural Totem */}
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#070709] lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 45%, rgba(216,178,104,0.12) 0%, transparent 65%)",
                }}
              />
              <AcademySkills3D
                activeSkillIndex={activeSkillIndex}
                onSelectSkill={setActiveSkillIndex}
              />
            </div>

            {/* Right: Interactive Pillar Selector + Active Curriculum Detail */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div className="grid grid-cols-2 gap-2.5">
                {BEYOND_THE_COURT_SKILLS.map((skill, idx) => {
                  const active = idx === activeSkillIndex;
                  const Icon = SKILL_ICONS[idx] || Megaphone;
                  return (
                    <button
                      key={skill.index}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setActiveSkillIndex(idx);
                      }}
                      className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                        active
                          ? "border-[#d8b268]/65 bg-[#d8b268]/12 text-white shadow-[0_8px_30px_rgba(216,178,104,0.14)]"
                          : "border-white/10 bg-white/[0.02] text-[#a1a1aa] hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-[#e5c37a]" : "text-[#71717a]"
                        }`}
                      />
                      <span className="text-xs font-semibold leading-tight">
                        {skill.title
                          .toLowerCase()
                          .replace(/\b\w/g, (c) => c.toUpperCase())}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 border-t border-white/10 pt-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#d8b268]/35 bg-[#d8b268]/10">
                    <ActiveSkillIcon className="h-5 w-5 text-[#e5c37a]" />
                  </div>
                  <div>
                    <p className="meta text-[9.5px] tracking-[0.2em] text-[#d8b268]">
                      PILLAR {activeSkill.index} OF 04 · {activeSkill.kicker}
                    </p>
                    <h3 className="font-display-caps mt-1 text-2xl text-[#f5f1e8] md:text-3xl">
                      {activeSkill.title}
                    </h3>
                  </div>
                </div>

                <p className="mt-5 text-[15px] leading-relaxed text-[#d4d4d8] md:text-base">
                  {activeSkill.description}
                </p>
              </div>
            </div>
          </div>

          {/* Clean Divider into Interactive Camps & Training */}
          <div className="mt-24 border-t border-white/10 pt-20">
            <div className="grid gap-10 lg:grid-cols-12">
              {/* Left: Back 2 School Camp with 3D Spatial Tilt */}
              <div className="lg:col-span-5">
                <SpatialStage className="flex h-full flex-col justify-between rounded-3xl border border-white/12 bg-[#111115] p-8 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
                  <div>
                    <p className="meta text-[10px] tracking-[0.2em] text-[#d8b268]">
                      SEASONAL CAMPS
                    </p>
                    <h3 className="font-display-caps mt-2 text-3xl text-white">
                      BACK 2 SCHOOL CAMP
                    </h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-[#c8c8cc]">
                      Fundamentals, shooting reps, and competitive games at The
                      Magic Lab.
                    </p>

                    <div className="mt-7 space-y-3 border-t border-white/10 pt-6">
                      {CAMP_HOURS.map((row) => (
                        <div
                          key={row.days}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-[#a1a1aa]">{row.days}</span>
                          <span
                            className={
                              row.hours === "NO CAMP"
                                ? "text-[#71717a]"
                                : "font-medium text-white"
                            }
                          >
                            {row.hours}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => jumpToForm("camp")}
                    className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#e5c37a] px-6 py-3.5 text-sm font-semibold text-[#09090b] transition-colors hover:bg-[#f2dba6]"
                  >
                    <span>Register for Camp</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </SpatialStage>
              </div>

              {/* Right: Interactive Expandable Training Sessions */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="meta text-[10px] tracking-[0.2em] text-[#d8b268]">
                    1-ON-1 &amp; CLINICS · SELECT TO INSPECT
                  </p>
                  <h3 className="font-display-caps mt-2 text-3xl text-white">
                    TRAINING SESSIONS
                  </h3>
                  <p className="mt-2 text-[15px] text-[#c8c8cc]">
                    Looking for extra reps outside the full-time academy? Select
                    a track to inspect full details.
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  {TRAINING_SESSIONS.map((session, idx) => {
                    const expanded = activeTrainingIndex === idx;
                    return (
                      <div
                        key={session.title}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          sound.playClick();
                          setActiveTrainingIndex(idx);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setActiveTrainingIndex(idx);
                          }
                        }}
                        className={`cursor-pointer rounded-2xl border p-6 transition-all ${
                          expanded
                            ? "border-[#d8b268]/55 bg-[#141419] shadow-[0_16px_45px_rgba(0,0,0,0.45)]"
                            : "border-white/10 bg-[#101014] hover:border-white/25"
                        }`}
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div className="max-w-md">
                            <div className="flex items-center gap-2">
                              <Sparkles
                                className={`h-3.5 w-3.5 ${
                                  expanded ? "text-[#e5c37a]" : "text-white/30"
                                }`}
                              />
                              <h4 className="text-base font-semibold text-white">
                                {session.title
                                  .toLowerCase()
                                  .replace(/\b\w/g, (c) => c.toUpperCase())}
                              </h4>
                            </div>
                            <p className="mt-1 text-sm text-[#a1a1aa]">
                              {session.tagline}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-5">
                            <div className="text-right">
                              <span className="text-xl font-semibold text-[#f5f1e8]">
                                {session.price}
                              </span>
                              <span className="block text-xs text-[#8e8e93]">
                                {session.duration.toLowerCase()}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                jumpToForm("inquiry", session.title);
                              }}
                              className="rounded-full border border-[#d8b268]/45 bg-[#d8b268]/10 px-4 py-2 text-xs font-semibold text-[#f2dba6] transition-all hover:bg-[#d8b268] hover:text-[#09090b]"
                            >
                              Inquire
                            </button>
                          </div>
                        </div>

                        {expanded && (
                          <div className="mt-4 border-t border-white/10 pt-4 text-sm leading-relaxed text-[#d4d4d8]">
                            {session.description}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          4. ENROLL, REGISTER, OR CALL US — CLEAN LIGHT SURFACE
          ========================================================= */}
      <section id="enroll" className="bg-[#f5f5f7] py-24 text-[#1d1d1f] md:py-32">
        <div className="mx-auto max-w-4xl px-6 md:px-10">
          <div className="text-center">
            <p className="text-sm font-semibold tracking-wide text-[#9e6508]">
              Enrollment &amp; Registration
            </p>
            <h2 className="font-display-caps mt-3 text-4xl text-[#1d1d1f] md:text-6xl">
              READY TO GET STARTED?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-[#515154] md:text-lg">
              Choose an option below, or call us directly—we&apos;re happy to
              walk you through everything.
            </p>
          </div>

          {/* Direct Contact Strip — easy to read & tap */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <a
              href={ACADEMY_CONTACT.phoneHref}
              className="flex items-center gap-3.5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/[0.05] transition-transform hover:-translate-y-0.5"
            >
              <Phone className="h-5 w-5 shrink-0 text-[#b8760b]" />
              <div>
                <p className="text-xs text-[#86868b]">Call or Text</p>
                <p className="text-sm font-semibold text-[#1d1d1f]">
                  {ACADEMY_CONTACT.phoneDisplay}
                </p>
              </div>
            </a>

            <a
              href={`mailto:${ACADEMY_CONTACT.email}`}
              className="flex items-center gap-3.5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/[0.05] transition-transform hover:-translate-y-0.5"
            >
              <Mail className="h-5 w-5 shrink-0 text-[#b8760b]" />
              <div className="min-w-0">
                <p className="text-xs text-[#86868b]">Email</p>
                <p className="truncate text-sm font-semibold text-[#1d1d1f]">
                  {ACADEMY_CONTACT.email}
                </p>
              </div>
            </a>

            <a
              href={ACADEMY_CONTACT.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/[0.05] transition-transform hover:-translate-y-0.5"
            >
              <MapPin className="h-5 w-5 shrink-0 text-[#b8760b]" />
              <div>
                <p className="text-xs text-[#86868b]">The Magic Lab</p>
                <p className="text-sm font-semibold text-[#1d1d1f]">
                  9106 Pulsar Ct, Corona
                </p>
              </div>
            </a>
          </div>

          {/* Clean Elevated White Form Card */}
          <div className="mt-10 rounded-[2rem] bg-white p-7 shadow-[0_24px_70px_rgba(0,0,0,0.07)] ring-1 ring-black/[0.05] md:p-12">
            {/* Apple-style Segmented Control */}
            <div className="grid grid-cols-1 gap-1.5 rounded-2xl bg-[#f5f5f7] p-1.5 sm:grid-cols-3">
              {(
                [
                  { id: "application", label: "Academy Application" },
                  { id: "camp", label: "Camp Registration" },
                  { id: "inquiry", label: "Ask a Question" },
                ] as const
              ).map((tab) => {
                const active = formMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setSubmittedMode(null);
                      setFormMode(tab.id);
                    }}
                    className={`rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                      active
                        ? "bg-white text-[#1d1d1f] shadow-sm"
                        : "text-[#6e6e73] hover:text-[#1d1d1f]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {submittedMode ? (
              <div className="py-14 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#b8760b]" />
                <h3 className="font-display-caps mt-5 text-3xl text-[#1d1d1f]">
                  {submittedMode === "application"
                    ? "APPLICATION RECEIVED"
                    : submittedMode === "camp"
                      ? "CAMP REGISTRATION RECEIVED"
                      : "MESSAGE RECEIVED"}
                </h3>
                <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-[#515154]">
                  Thank you! Our team at Magic Boyz Academy will review your
                  submission and reach out shortly. Need an immediate answer?
                  Call{" "}
                  <a
                    href={ACADEMY_CONTACT.phoneHref}
                    className="font-semibold text-[#1d1d1f] underline"
                  >
                    {ACADEMY_CONTACT.phoneDisplay}
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSubmittedMode(null);
                  }}
                  className="mt-8 rounded-full bg-[#1d1d1f] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-black"
                >
                  Submit Another Form
                </button>
              </div>
            ) : formMode === "application" ? (
              <form onSubmit={handleApplicationSubmit} className="mt-8 space-y-6">
                <div>
                  <h3 className="font-display-caps text-2xl text-[#1d1d1f]">
                    2026–2027 Student Application
                  </h3>
                  <p className="mt-1 text-sm text-[#6e6e73]">
                    Limited spots available for the upcoming school year.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="app-first" className={LIGHT_LABEL}>
                      Student First Name *
                    </label>
                    <input
                      id="app-first"
                      type="text"
                      required
                      value={appData.childFirst}
                      onChange={(e) =>
                        setAppData({ ...appData, childFirst: e.target.value })
                      }
                      placeholder="First name"
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="app-last" className={LIGHT_LABEL}>
                      Student Last Name *
                    </label>
                    <input
                      id="app-last"
                      type="text"
                      required
                      value={appData.childLast}
                      onChange={(e) =>
                        setAppData({ ...appData, childLast: e.target.value })
                      }
                      placeholder="Last name"
                      className={LIGHT_INPUT}
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="app-dob" className={LIGHT_LABEL}>
                      Student Birthday
                    </label>
                    <input
                      id="app-dob"
                      type="date"
                      value={appData.birthDate}
                      onChange={(e) =>
                        setAppData({ ...appData, birthDate: e.target.value })
                      }
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="app-grade" className={LIGHT_LABEL}>
                      Grade Level (2026–2027) *
                    </label>
                    <select
                      id="app-grade"
                      required
                      value={appData.gradeLevel}
                      onChange={(e) =>
                        setAppData({ ...appData, gradeLevel: e.target.value })
                      }
                      className={LIGHT_INPUT}
                    >
                      {GRADE_OPTIONS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label htmlFor="app-parent" className={LIGHT_LABEL}>
                      Parent Full Name *
                    </label>
                    <input
                      id="app-parent"
                      type="text"
                      required
                      value={appData.parentName}
                      onChange={(e) =>
                        setAppData({ ...appData, parentName: e.target.value })
                      }
                      placeholder="Your name"
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="app-email" className={LIGHT_LABEL}>
                      Email *
                    </label>
                    <input
                      id="app-email"
                      type="email"
                      required
                      value={appData.email}
                      onChange={(e) =>
                        setAppData({ ...appData, email: e.target.value })
                      }
                      placeholder="you@example.com"
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="app-phone" className={LIGHT_LABEL}>
                      Phone Number *
                    </label>
                    <input
                      id="app-phone"
                      type="tel"
                      required
                      value={appData.phone}
                      onChange={(e) =>
                        setAppData({ ...appData, phone: e.target.value })
                      }
                      placeholder="(562) 000-0000"
                      className={LIGHT_INPUT}
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label htmlFor="app-street" className={LIGHT_LABEL}>
                      Home Address
                    </label>
                    <input
                      id="app-street"
                      type="text"
                      value={appData.address}
                      onChange={(e) =>
                        setAppData({ ...appData, address: e.target.value })
                      }
                      placeholder="Street address"
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="app-city" className={LIGHT_LABEL}>
                      City
                    </label>
                    <input
                      id="app-city"
                      type="text"
                      value={appData.city}
                      onChange={(e) =>
                        setAppData({ ...appData, city: e.target.value })
                      }
                      placeholder="City"
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="app-zip" className={LIGHT_LABEL}>
                      ZIP Code
                    </label>
                    <input
                      id="app-zip"
                      type="text"
                      value={appData.zip}
                      onChange={(e) =>
                        setAppData({ ...appData, zip: e.target.value })
                      }
                      placeholder="92883"
                      className={LIGHT_INPUT}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="app-goals" className={LIGHT_LABEL}>
                    Tell us about your child and why you&apos;re applying *
                  </label>
                  <textarea
                    id="app-goals"
                    required
                    rows={4}
                    value={appData.goals}
                    onChange={(e) =>
                      setAppData({ ...appData, goals: e.target.value })
                    }
                    placeholder="Share your child's basketball experience, school goals, or any questions..."
                    className={LIGHT_INPUT}
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#0c0c0b] px-8 py-4 text-sm font-semibold text-white transition-all hover:bg-[#efaa1f] hover:text-[#0c0c0b] sm:w-auto"
                >
                  <span>Submit Application</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : formMode === "camp" ? (
              <form onSubmit={handleCampSubmit} className="mt-8 space-y-6">
                <div>
                  <h3 className="font-display-caps text-2xl text-[#1d1d1f]">
                    Back 2 School Camp Registration
                  </h3>
                  <p className="mt-1 text-sm text-[#6e6e73]">
                    Mon–Wed 9:00 AM–2:30 PM · Thu 9:00 AM–12:30 PM · Corona, CA
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="camp-first" className={LIGHT_LABEL}>
                      Athlete&apos;s First Name *
                    </label>
                    <input
                      id="camp-first"
                      type="text"
                      required
                      value={campData.athleteFirst}
                      onChange={(e) =>
                        setCampData({
                          ...campData,
                          athleteFirst: e.target.value,
                        })
                      }
                      placeholder="First name"
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="camp-last" className={LIGHT_LABEL}>
                      Athlete&apos;s Last Name *
                    </label>
                    <input
                      id="camp-last"
                      type="text"
                      required
                      value={campData.athleteLast}
                      onChange={(e) =>
                        setCampData({
                          ...campData,
                          athleteLast: e.target.value,
                        })
                      }
                      placeholder="Last name"
                      className={LIGHT_INPUT}
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label htmlFor="camp-dob" className={LIGHT_LABEL}>
                      Birthday
                    </label>
                    <input
                      id="camp-dob"
                      type="date"
                      value={campData.birthDate}
                      onChange={(e) =>
                        setCampData({ ...campData, birthDate: e.target.value })
                      }
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="camp-grade" className={LIGHT_LABEL}>
                      Current Grade *
                    </label>
                    <select
                      id="camp-grade"
                      required
                      value={campData.gradeLevel}
                      onChange={(e) =>
                        setCampData({ ...campData, gradeLevel: e.target.value })
                      }
                      className={LIGHT_INPUT}
                    >
                      {GRADE_OPTIONS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="camp-shirt" className={LIGHT_LABEL}>
                      Shirt Size *
                    </label>
                    <select
                      id="camp-shirt"
                      required
                      value={campData.shirtSize}
                      onChange={(e) =>
                        setCampData({ ...campData, shirtSize: e.target.value })
                      }
                      className={LIGHT_INPUT}
                    >
                      {SHIRT_SIZES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label htmlFor="camp-parent" className={LIGHT_LABEL}>
                      Parent&apos;s Name *
                    </label>
                    <input
                      id="camp-parent"
                      type="text"
                      required
                      value={campData.parentName}
                      onChange={(e) =>
                        setCampData({ ...campData, parentName: e.target.value })
                      }
                      placeholder="Your name"
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="camp-email" className={LIGHT_LABEL}>
                      Parent&apos;s Email *
                    </label>
                    <input
                      id="camp-email"
                      type="email"
                      required
                      value={campData.parentEmail}
                      onChange={(e) =>
                        setCampData({
                          ...campData,
                          parentEmail: e.target.value,
                        })
                      }
                      placeholder="you@example.com"
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="camp-phone" className={LIGHT_LABEL}>
                      Parent&apos;s Phone *
                    </label>
                    <input
                      id="camp-phone"
                      type="tel"
                      required
                      value={campData.parentPhone}
                      onChange={(e) =>
                        setCampData({
                          ...campData,
                          parentPhone: e.target.value,
                        })
                      }
                      placeholder="(562) 000-0000"
                      className={LIGHT_INPUT}
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="camp-allergies" className={LIGHT_LABEL}>
                      Allergies or Medical Conditions
                    </label>
                    <textarea
                      id="camp-allergies"
                      rows={3}
                      value={campData.allergies}
                      onChange={(e) =>
                        setCampData({ ...campData, allergies: e.target.value })
                      }
                      placeholder="List any allergies or medical conditions (or type None)."
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="camp-inhaler" className={LIGHT_LABEL}>
                      Prescribed Inhaler / Instructions
                    </label>
                    <textarea
                      id="camp-inhaler"
                      rows={3}
                      value={campData.inhalerInfo}
                      onChange={(e) =>
                        setCampData({
                          ...campData,
                          inhalerInfo: e.target.value,
                        })
                      }
                      placeholder="If your athlete uses an inhaler, please share any instructions."
                      className={LIGHT_INPUT}
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-[#f5f5f7] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-[#1d1d1f]">
                      Parent Consent &amp; Liability Waiver
                    </span>
                    <button
                      type="button"
                      onClick={() => setWaiverExpanded((v) => !v)}
                      className="text-xs font-medium text-[#515154] underline underline-offset-4 hover:text-[#1d1d1f]"
                    >
                      {waiverExpanded ? "Hide Waiver" : "Read Full Waiver"}
                    </button>
                  </div>

                  {waiverExpanded && (
                    <p className="mt-3 border-t border-black/10 pt-3 text-xs leading-relaxed text-[#515154]">
                      I acknowledge that basketball training and camp activities
                      carry inherent risks of physical injury. As the parent or
                      legal guardian, I authorize Magic Boyz Academy and Compton
                      Magic staff to seek emergency medical care if needed and
                      release Magic Boyz Academy, Compton Magic, its coaches,
                      and The Magic Lab facility from liability for ordinary
                      risks associated with athletic participation.
                    </p>
                  )}

                  <label className="mt-3 flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      required
                      checked={campData.waiverAccepted}
                      onChange={(e) =>
                        setCampData({
                          ...campData,
                          waiverAccepted: e.target.checked,
                        })
                      }
                      className="mt-1 h-4 w-4 accent-[#0c0c0b]"
                    />
                    <span className="text-sm leading-relaxed text-[#515154]">
                      I confirm that I am the parent or legal guardian, the
                      information above is accurate, and I agree to the Informed
                      Consent and Liability Waiver.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#0c0c0b] px-8 py-4 text-sm font-semibold text-white transition-all hover:bg-[#efaa1f] hover:text-[#0c0c0b] sm:w-auto"
                >
                  <span>Submit Camp Registration</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleInquirySubmit} className="mt-8 space-y-6">
                <div>
                  <h3 className="font-display-caps text-2xl text-[#1d1d1f]">
                    Ask a Question or Book a Tour
                  </h3>
                  <p className="mt-1 text-sm text-[#6e6e73]">
                    Ask about tuition, facility tours, or private training.
                  </p>
                </div>

                <div>
                  <label htmlFor="inq-interest" className={LIGHT_LABEL}>
                    What are you interested in?
                  </label>
                  <select
                    id="inq-interest"
                    value={inquiryData.interest}
                    onChange={(e) =>
                      setInquiryData({
                        ...inquiryData,
                        interest: e.target.value,
                      })
                    }
                    className={LIGHT_INPUT}
                  >
                    {[
                      "2026–2027 Full-Time Academy",
                      "Back 2 School Camp",
                      "PRIVATE COACHING",
                      "ADVANCED TRAINING SESSION",
                      "BASKETBALL SKILLS CLINIC",
                      "Facility Tour & Tuition Info",
                    ].map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="inq-parent" className={LIGHT_LABEL}>
                      Parent Name *
                    </label>
                    <input
                      id="inq-parent"
                      type="text"
                      required
                      value={inquiryData.parentName}
                      onChange={(e) =>
                        setInquiryData({
                          ...inquiryData,
                          parentName: e.target.value,
                        })
                      }
                      placeholder="Your name"
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="inq-student" className={LIGHT_LABEL}>
                      Student Name
                    </label>
                    <input
                      id="inq-student"
                      type="text"
                      value={inquiryData.studentName}
                      onChange={(e) =>
                        setInquiryData({
                          ...inquiryData,
                          studentName: e.target.value,
                        })
                      }
                      placeholder="Child's name"
                      className={LIGHT_INPUT}
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="inq-phone" className={LIGHT_LABEL}>
                      Phone Number *
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      required
                      value={inquiryData.phone}
                      onChange={(e) =>
                        setInquiryData({
                          ...inquiryData,
                          phone: e.target.value,
                        })
                      }
                      placeholder="(562) 000-0000"
                      className={LIGHT_INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="inq-email" className={LIGHT_LABEL}>
                      Email *
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      required
                      value={inquiryData.email}
                      onChange={(e) =>
                        setInquiryData({
                          ...inquiryData,
                          email: e.target.value,
                        })
                      }
                      placeholder="you@example.com"
                      className={LIGHT_INPUT}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="inq-goals" className={LIGHT_LABEL}>
                    How can we help?
                  </label>
                  <textarea
                    id="inq-goals"
                    rows={4}
                    value={inquiryData.goals}
                    onChange={(e) =>
                      setInquiryData({ ...inquiryData, goals: e.target.value })
                    }
                    placeholder="Tell us your child's age/grade or any questions you have..."
                    className={LIGHT_INPUT}
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#0c0c0b] px-8 py-4 text-sm font-semibold text-white transition-all hover:bg-[#efaa1f] hover:text-[#0c0c0b] sm:w-auto"
                >
                  <span>Send Message</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

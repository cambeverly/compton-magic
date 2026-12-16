import React from "react";
import { ArrowRight, GraduationCap, History, Trophy, Users } from "lucide-react";
import { HomeHero } from "@/components/HomeHero";
import { HomeHistoryScroll } from "@/components/HomeHistoryScroll";
import { CountUp } from "@/components/CountUp";
import { TransitionLink } from "@/components/TransitionProvider";
import { ALUMNI_SPOTLIGHTS, PARTNERS, PROGRAM_STATS } from "@/data/content";

export default function HomePage() {
  return (
    <div className="relative">
      {/* 1. FULL-BLEED CINEMA HERO — OBSIDIAN */}
      <HomeHero />

      {/* 2. TRUSTED PARTNERS LOGO BANNER — CLEAR APPLE LIQUID GLASS */}
      <section
        id="trusted-partners"
        className="relative overflow-hidden border-y border-white/18 py-9 text-[#ede8dd] md:py-11"
        style={{
          background:
            "linear-gradient(155deg, rgba(255, 255, 255, 0.075) 0%, rgba(255, 255, 255, 0.025) 52%, rgba(255, 255, 255, 0.05) 100%)",
          backdropFilter: "blur(22px) saturate(185%)",
          WebkitBackdropFilter: "blur(22px) saturate(185%)",
          boxShadow:
            "inset 0 1px 0 rgba(255, 255, 255, 0.34), inset 0 -1px 0 rgba(255, 255, 255, 0.08), 0 16px 40px rgba(0, 0, 0, 0.35)",
        }}
      >
        {/* Subtle Apple glass specular sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, transparent 45%, rgba(255, 255, 255, 0.02) 100%)",
          }}
        />
        {/* Soft glass glimmer sweep */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-48 bg-gradient-to-r from-transparent via-white/10 to-transparent glimmer-sweep"
        />

        <div className="relative z-10 mx-auto mb-5 flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 md:px-10">
          <div className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ede8dd]/80 shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
            <p className="meta text-[#ede8dd]/75">
              TRUSTED PARTNERS · 20+ YEAR GLOBAL ALLIANCES
            </p>
          </div>
          <TransitionLink
            href="/partners"
            className="meta text-[#ede8dd]/85 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white/80"
          >
            VIEW ALL PARTNERS →
          </TransitionLink>
        </div>

        <div className="mask-fade-x relative z-10 flex overflow-hidden">
          <div className="animate-marquee flex shrink-0 items-center gap-16 pr-16 md:gap-20 md:pr-20">
            {[...PARTNERS, ...PARTNERS].map((p, idx) => (
              <TransitionLink
                key={`${p.name}-${idx}`}
                href="/partners"
                className="flex h-14 w-36 shrink-0 items-center justify-center opacity-75 transition-all duration-300 hover:scale-105 hover:opacity-100"
              >
                <img
                  src={p.logo}
                  alt={p.name}
                  className={`max-h-10 max-w-[130px] object-contain ${
                    p.logo.includes("ballislife") || p.logo.includes("psd")
                      ? "invert contrast-125 mix-blend-screen"
                      : "brightness-0 invert"
                  }`}
                />
              </TransitionLink>
            ))}
          </div>
        </div>
      </section>

      {/* 3. LEGACY METRICS STRIP — DEEP OBSIDIAN WITH GOLD ACCENTS */}
      <section className="relative border-b border-white/10 bg-[#0c0c0b]/85 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-white/10 md:grid-cols-4 md:divide-x md:divide-y-0">
          {PROGRAM_STATS.map((stat) => (
            <div key={stat.label} className="px-6 py-10 md:px-8 md:py-12">
              <div className="mb-3 h-[2px] w-7 bg-[#efaa1f]" />
              <p className="font-display-caps text-5xl text-[#f2ece0] md:text-6xl">
                <CountUp target={stat.value} suffix={stat.suffix} />
              </p>
              <p className="meta mt-3 text-[#efaa1f]">{stat.label}</p>
              <p className="mt-1 font-mono text-[10px] tracking-[0.12em] text-[#ede8dd]/50 uppercase">
                {stat.sub}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. INTERACTIVE SCROLL-ANIMATED HISTORY EXPERIENCE — DYNAMIC COLOR-MORPHING STAGE */}
      <HomeHistoryScroll />

      {/* 6. EXPLORE PORTALS — OBSIDIAN WITH LAYERED GOLD GRADIENT GLOW */}
      <section className="relative overflow-hidden border-t border-white/10 bg-[#110d06] py-24 md:py-32">
        <div
          aria-hidden="true"
          className="texture-noise pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-soft-light"
        />
        <div
          aria-hidden="true"
          className="texture-mesh pointer-events-none absolute inset-0 opacity-[0.75]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.14] invert mix-blend-screen"
          style={{ backgroundImage: "url('/images/textures/camo-1.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,224,130,0.08) 0%, rgba(17,13,6,0) 44%, rgba(158,101,8,0.18) 100%), radial-gradient(ellipse 72% 54% at 18% 12%, rgba(255,224,130,0.22) 0%, rgba(239,170,31,0.12) 38%, transparent 68%), radial-gradient(ellipse 62% 52% at 86% 86%, rgba(158,101,8,0.34) 0%, rgba(239,170,31,0.12) 45%, transparent 72%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#efaa1f]" />
            <p className="meta text-[#efaa1f]">02 · EXPLORE THE PROGRAM</p>
          </div>
          <h2 className="font-display-caps mt-3 text-4xl text-[#f2ece0] md:text-6xl">
            BUILT ON LEGACY
          </h2>

          <div className="dim-gallery mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                href: "/history",
                icon: History,
                tag: "SCROLL DOCUMENTARY",
                title: "THE HISTORY",
                desc: "Scroll through 33 years of Compton Magic — from 1993 to 2026.",
                img: "/images/banners/history-collage.jpg",
              },
              {
                href: "/academy",
                icon: GraduationCap,
                tag: "SCHOOL + HOOPS",
                title: "ACADEMY",
                desc: "Curriculum, mentorship, and daily training at The Magic Lab.",
                img: "/images/banners/academy-flyer.jpg",
              },
              {
                href: "/alumni",
                icon: Trophy,
                tag: "70+ PROS",
                title: "ALUMNI HALL",
                badgeLogo: "/images/brand/nba-logo.png",
                badgeAlt: "NBA",
                desc: "Searchable archive of NBA, Pro, Division I, and coaching alumni.",
                img: "/images/banners/alumni-collage.jpg",
              },
              {
                href: "/community",
                icon: Users,
                tag: "501(C) IMPACT",
                title: "COMMUNITY",
                desc: "The Magic Bubble & Create-A-Legacy youth activations.",
                img: "/images/community/bubble-1.jpg",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <TransitionLink
                  key={card.href}
                  href={card.href}
                  className="dim-item group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-3xl border border-white/15 bg-[#0c0c0b] p-6"
                >
                  <img
                    src={card.img}
                    alt={card.title}
                    className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0b] via-[#0c0c0b]/70 to-transparent" />
                  <div className="relative z-10">
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#efaa1f] text-[#0c0c0b]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="meta text-[10px] text-[#efaa1f]">{card.tag}</p>
                    <div className="mt-1.5 flex items-center gap-4">
                      <h3 className="font-display-caps text-2xl text-[#f2ece0]">
                        {card.title}
                      </h3>
                      {"badgeLogo" in card && card.badgeLogo && (
                        <>
                          <span
                            aria-hidden="true"
                            className="h-5 w-px bg-white/20"
                          />
                          <img
                            src={card.badgeLogo}
                            alt={card.badgeAlt ?? "NBA"}
                            className="h-7 w-auto shrink-0 object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]"
                          />
                        </>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-[#ede8dd]/75">{card.desc}</p>
                  </div>
                </TransitionLink>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. ALUMNI SPOTLIGHTS — WARM CHALK BONE EDITORIAL GALLERY */}
      <section className="relative overflow-hidden bg-[#f2ece0] py-24 text-[#0c0c0b] md:py-32">
        <div
          aria-hidden="true"
          className="texture-noise pointer-events-none absolute inset-0 opacity-[0.28] mix-blend-multiply"
        />
        <div
          aria-hidden="true"
          className="texture-halftone-dark pointer-events-none absolute inset-0 opacity-[0.35]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.2] mix-blend-multiply"
          style={{ backgroundImage: "url('/images/textures/camo-1.jpg')" }}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-[#0c0c0b]/12 pb-8 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-[2px] w-7 bg-[#b8760b]" />
                <p className="meta font-semibold text-[#b8760b]">
                  03 · PROVEN AT EVERY LEVEL
                </p>
              </div>
              <h2 className="font-display-caps mt-3 text-4xl text-[#0c0c0b] md:text-6xl">
                ALUMNI SPOTLIGHT
              </h2>
            </div>
            <TransitionLink
              href="/alumni"
              className="group inline-flex items-center gap-2 rounded-full bg-[#0c0c0b] px-6 py-3 font-mono text-xs tracking-[0.16em] text-[#f2ece0] uppercase transition-colors hover:bg-[#efaa1f] hover:text-[#0c0c0b]"
            >
              <span>EXPLORE FULL ARCHIVE</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#efaa1f] transition-colors group-hover:text-[#0c0c0b]" />
            </TransitionLink>
          </div>

          <div className="dim-gallery mt-12 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {ALUMNI_SPOTLIGHTS.slice(0, 5).map((player) => (
              <TransitionLink
                key={player.name}
                href="/alumni"
                className="dim-item group overflow-hidden rounded-2xl border border-[#0c0c0b]/12 bg-white shadow-[0_14px_36px_rgba(12,12,11,0.08)]"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#e8e1d3]">
                  <img
                    src={player.image}
                    alt={player.name}
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="meta text-[9.5px] font-semibold text-[#b8760b]">
                    {player.team}
                  </p>
                  <h3 className="font-display-caps mt-1 text-lg text-[#0c0c0b]">
                    {player.name}
                  </h3>
                </div>
              </TransitionLink>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

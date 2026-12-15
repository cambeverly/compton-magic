"use client";

import React, { useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import {
  ACTIVE_TOURNAMENTS,
  PAST_TOURNAMENT_VIDEOS,
  ROSTER_15U,
  ROSTER_16U,
  ROSTER_17U,
  RosterPlayer,
  VideoItem,
} from "@/data/content";
import { VideoModal } from "@/components/VideoModal";
import { sound } from "@/lib/sound";

function RosterGrid({
  players,
  division,
}: {
  players: RosterPlayer[];
  division: string;
}) {
  return (
    <div className="dim-gallery mt-14 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {players.map((player) => (
        <div
          key={`${division}-${player.name}`}
          className="dim-item group overflow-hidden rounded-3xl border border-white/12 bg-[#151513]"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-white/[0.03]">
            {player.image ? (
              <img
                src={player.image}
                alt={player.name}
                className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              />
            ) : (
              <div
                aria-hidden="true"
                className="h-full w-full bg-gradient-to-b from-white/[0.04] to-transparent"
              />
            )}
            <span className="font-display-caps absolute top-3 left-3 rounded-full px-3 py-1 apple-glass text-lg text-[#ffe082]">
              #{player.number}
            </span>
          </div>
          <div className="p-5">
            <h2 className="font-display-caps text-xl text-[#ede8dd] md:text-2xl">
              {player.name}
            </h2>
            {player.highlight ? (
              <p className="meta mt-1.5 text-[9.5px] text-[#efaa1f]">
                ★ {player.highlight}
              </p>
            ) : (
              <p className="meta mt-1.5 text-[9.5px] text-[#ede8dd]/45">
                COMPTON MAGIC {division}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function TeamsPage() {
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  return (
    <div className="min-h-screen pt-28 pb-24 md:pt-36">
      <section className="mx-auto max-w-7xl px-6 md:px-10">
        {/* 17U ROSTER */}
        <div id="17u" className="scroll-mt-32">
          <p className="meta text-[#efaa1f]">2026 SEASON · ADIDAS 3SSB</p>
          <h1 className="font-display-caps mt-4 text-[clamp(3rem,8vw,6.8rem)] text-[#ede8dd]">
            COMPTON MAGIC <span className="text-gold-gradient">17U</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#ede8dd]/70 md:text-lg">
            The 2026 flagship 17U roster — led by McDonald&apos;s All-Americans
            and competing on the nation&apos;s biggest live-period stages.
          </p>

          <RosterGrid players={ROSTER_17U} division="17U" />
        </div>

        {/* 16U ROSTER */}
        <div
          id="16u"
          className="mt-28 scroll-mt-32 border-t border-white/10 pt-20"
        >
          <p className="meta text-[#efaa1f]">2026 SEASON · ADIDAS 3SSB</p>
          <h2 className="font-display-caps mt-4 text-[clamp(2.8rem,7vw,5.8rem)] text-[#ede8dd]">
            COMPTON MAGIC <span className="text-gold-gradient">16U</span>
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#ede8dd]/70 md:text-lg">
            The 2026 Compton Magic 16U squad — rising upperclassmen competing on
            the adidas 3SSB national circuit.
          </p>

          <RosterGrid players={ROSTER_16U} division="16U" />
        </div>

        {/* 15U ROSTER */}
        <div
          id="15u"
          className="mt-28 scroll-mt-32 border-t border-white/10 pt-20"
        >
          <p className="meta text-[#efaa1f]">2026 SEASON · ADIDAS 3SSB</p>
          <h2 className="font-display-caps mt-4 text-[clamp(2.8rem,7vw,5.8rem)] text-[#ede8dd]">
            COMPTON MAGIC <span className="text-gold-gradient">15U</span>
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#ede8dd]/70 md:text-lg">
            The 2026 Compton Magic 15U squad — the next generation of the
            brotherhood stepping onto the national stage.
          </p>

          <RosterGrid players={ROSTER_15U} division="15U" />
        </div>

        {/* ACTIVE TOURNAMENTS */}
        <div className="mt-28 border-t border-white/10 pt-20">
          <p className="meta text-[#efaa1f]">LIVE EVENTS · REGISTRATION OPEN</p>
          <h2 className="font-display-caps mt-3 text-4xl text-[#ede8dd] md:text-6xl">
            TOURNAMENTS
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {ACTIVE_TOURNAMENTS.map((t) => (
              <a
                key={t.name}
                href={t.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound.playClick()}
                className="group flex flex-col justify-between rounded-3xl p-7 apple-glass transition-all duration-300 hover:bg-white/[0.08] md:p-9"
              >
                <div>
                  <div className="mb-6 flex h-20 items-center">
                    <img
                      src={t.image}
                      alt={t.name}
                      className="max-h-16 object-contain"
                    />
                  </div>
                  <p className="meta text-[10px] text-[#efaa1f]">{t.tag}</p>
                  <h3 className="font-display-caps mt-2 text-3xl text-[#ede8dd] md:text-4xl">
                    {t.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#ede8dd]/70">
                    {t.description}
                  </p>
                </div>

                <div className="mt-8 inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#ffe082] uppercase">
                  <span>REGISTER NOW</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* PAST TOURNAMENTS VIDEO ARCHIVE */}
        <div className="mt-24 border-t border-white/10 pt-20">
          <p className="meta text-[#efaa1f]">ON THE COURT</p>
          <h2 className="font-display-caps mt-3 text-3xl text-[#ede8dd] md:text-5xl">
            PAST TOURNAMENT RECAPS
          </h2>

          <div className="dim-gallery mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PAST_TOURNAMENT_VIDEOS.map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setActiveVideo(vid);
                }}
                className="dim-item group overflow-hidden rounded-2xl border border-white/12 bg-[#151513] text-left"
              >
                <div className="relative aspect-video w-full overflow-hidden">
                  <img
                    src={`https://img.youtube.com/vi/${vid.id}/hqdefault.jpg`}
                    alt={vid.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition-colors group-hover:bg-black/15">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full apple-glass text-[#ffe082]">
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-display-caps text-lg text-[#ede8dd]">
                    {vid.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#ede8dd]/60">
                    {vid.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}

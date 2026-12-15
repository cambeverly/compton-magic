"use client";

import React, { useCallback, useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import {
  COLLEGE_ALUMNI_DIRECTORY,
  COLLEGE_COACHES,
  NBA_DRAFTED_SPOTLIGHTS,
  PRO_ALUMNI_DIRECTORY,
  type VideoItem,
} from "@/data/content";
import { AlumniHall3D } from "@/components/AlumniHall3D";
import { VideoModal } from "@/components/VideoModal";
import { sound } from "@/lib/sound";

type FilterTab = "ALL" | "NBA ALUMNI" | "COLLEGE" | "COACHES";

export default function AlumniPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"3d" | "grid">("3d");
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [tab, setTab] = useState<FilterTab>("ALL");
  const [query, setQuery] = useState("");

  // Map lowercase player name -> index in NBA_DRAFTED_SPOTLIGHTS for instant 3D Hall jumps
  const spotlightIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    NBA_DRAFTED_SPOTLIGHTS.forEach((p, idx) => {
      map.set(p.name.toLowerCase(), idx);
    });
    return map;
  }, []);

  const jumpToSpotlight = useCallback((idx: number) => {
    sound.playClick();
    setActiveIndex(idx);
    setViewMode("3d");
    const el = document.getElementById("nba-rotunda");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const directoryItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [
      ...PRO_ALUMNI_DIRECTORY.map((p) => ({
        ...p,
        group: "NBA ALUMNI" as const,
        isDrafted:
          /pick|draft|1st round/i.test(p.info) ||
          Boolean(
            spotlightIndexMap.has(p.name.toLowerCase()) &&
              NBA_DRAFTED_SPOTLIGHTS[spotlightIndexMap.get(p.name.toLowerCase())!]
                ?.isDrafted
          ),
      })),
      ...COLLEGE_ALUMNI_DIRECTORY.map((p) => ({
        ...p,
        group: "COLLEGE" as const,
        isDrafted: /nba 1st round/i.test(p.info),
      })),
      ...COLLEGE_COACHES.map((c) => ({
        name: c.name,
        info: `${c.role} · ${c.org}`,
        group: "COACHES" as const,
        isDrafted: false,
      })),
    ];

    return all.filter((item) => {
      const matchTab = tab === "ALL" || item.group === tab;
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.info.toLowerCase().includes(q);
      return matchTab && matchQ;
    });
  }, [tab, query, spotlightIndexMap]);

  return (
    <div className="min-h-screen pb-24">
      {/* 3D NBA / DRAFTED ROTUNDA & SPOTLIGHT STAGE */}
      <AlumniHall3D
        players={NBA_DRAFTED_SPOTLIGHTS}
        activeIndex={activeIndex}
        onSelectIndex={setActiveIndex}
        onWatchVideo={(v) => setActiveVideo(v)}
        viewMode={viewMode}
        onToggleViewMode={setViewMode}
      />

      {/* SEARCHABLE & FILTERABLE COMPLETE ARCHIVE */}
      <section className="mx-auto max-w-7xl px-6 pt-16 md:px-10 md:pt-24">
        <div className="rounded-3xl border border-white/[0.08] bg-[#0b0b0e]/90 p-6 backdrop-blur-2xl shadow-[0_32px_90px_rgba(0,0,0,0.6)] md:p-12">
          <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="meta text-[10px] tracking-[0.22em] text-[#d8b268]">
                70+ PROS · 300+ DIVISION I · 500+ COLLEGE
              </p>
              <h2 className="font-display-caps mt-2.5 text-3xl text-[#f5f1e8] md:text-5xl">
                HONOR ROLL ARCHIVE
              </h2>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#ede8dd]/58">
                Over three decades of NBA champions, lottery picks, NCAA stars,
                NFL standouts, and collegiate coaches — united by one crest.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex shrink-0 flex-nowrap gap-0.5 overflow-x-auto rounded-full border border-white/10 bg-[#08080a] p-1">
                {(
                  ["ALL", "NBA ALUMNI", "COLLEGE", "COACHES"] as FilterTab[]
                ).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setTab(t);
                    }}
                    className={`whitespace-nowrap rounded-full px-3.5 py-2 font-mono text-[10px] tracking-[0.15em] uppercase transition-all ${
                      tab === t
                        ? "bg-[#f5f1e8] text-[#09090b]"
                        : "text-[#ede8dd]/55 hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-3.5 w-3.5 -translate-y-1/2 text-[#ede8dd]/40" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search player or school..."
                  className="w-full rounded-full border border-white/10 bg-[#08080a] py-2.5 pr-4 pl-10 text-sm text-[#f5f1e8] placeholder:text-[#ede8dd]/35 transition-colors focus:border-[#d8b268]/55 focus:outline-none sm:w-64"
                />
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-3">
            {directoryItems.map((item, idx) => {
              const spotlightIdx = spotlightIndexMap.get(
                item.name.toLowerCase()
              );
              const hasSpotlight =
                spotlightIdx !== undefined && item.group === "NBA ALUMNI";

              return (
                <div
                  key={`${item.name}-${item.group}-${idx}`}
                  className="group flex flex-col justify-between gap-3 bg-[#0c0c0f] px-6 py-5 transition-colors duration-300 hover:bg-[#121216]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="meta text-[8.5px] tracking-[0.2em] text-[#ede8dd]/35">
                        {String(idx + 1).padStart(3, "0")}
                      </span>
                      <p className="font-display-caps mt-1 text-lg leading-tight text-[#f5f1e8] transition-colors group-hover:text-white">
                        {item.name}
                      </p>
                    </div>
                    {hasSpotlight ? (
                      <button
                        type="button"
                        onClick={() => jumpToSpotlight(spotlightIdx)}
                        className="meta inline-flex shrink-0 items-center gap-1 rounded-full border border-[#d8b268]/45 bg-[#d8b268]/10 px-2.5 py-1 text-[8.5px] tracking-[0.16em] text-[#f2dba6] transition-all hover:bg-[#d8b268] hover:text-[#09090b]"
                      >
                        <span>3D HALL</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    ) : (
                      <span className="meta shrink-0 pt-1 text-[8.5px] tracking-[0.18em] text-[#d8b268]/60">
                        {item.group}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.05] pt-3">
                    <p className="text-xs text-[#ede8dd]/58">{item.info}</p>
                    {item.isDrafted && (
                      <span className="meta shrink-0 text-[8px] tracking-[0.2em] text-[#e5c37a]">
                        ★ DRAFTED
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {directoryItems.length === 0 && (
            <p className="py-12 text-center font-mono text-xs tracking-[0.16em] text-[#ede8dd]/45 uppercase">
              NO ALUMNI MATCHING &ldquo;{query}&rdquo;
            </p>
          )}
        </div>
      </section>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Play } from "lucide-react";
import { MAGIC_BUBBLE_VIDEOS, VideoItem } from "@/data/content";
import { VideoModal } from "@/components/VideoModal";
import { sound } from "@/lib/sound";

const BUBBLE_PHOTOS = [
  "/images/community/bubble-1.jpg",
  "/images/community/bubble-2.jpg",
  "/images/community/bubble-3.jpg",
  "/images/community/bubble-4.jpg",
  "/images/community/bubble-5.jpg",
  "/images/community/bubble-6.jpg",
  "/images/community/bubble-7.jpg",
  "/images/community/bubble-8.jpg",
];

const CAL_PHOTOS = [
  "/images/community/cal-1.jpg",
  "/images/community/cal-2.jpg",
  "/images/community/cal-3.jpg",
  "/images/community/cal-4.jpg",
  "/images/community/cal-6.jpg",
  "/images/community/cal-7.jpg",
  "/images/community/cal-8.jpg",
  "/images/community/cal-9.jpg",
];

const CAL_VIDEO: VideoItem = {
  id: "S72p72VqYfo",
  title: "CREATE-A-LEGACY",
  subtitle: "School Donation Drop-Off & Youth Camp",
  category: "community",
};

export default function CommunityPage() {
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  return (
    <div className="min-h-screen pt-28 pb-24 md:pt-36">
      <section className="mx-auto max-w-7xl px-6 md:px-10">
        <p className="meta text-[#efaa1f]">NONPROFIT 501(C) · EQUALITY · PEACE · CHANGE · JUSTICE</p>
        <h1 className="font-display-caps mt-4 text-[clamp(3rem,8vw,6.8rem)] text-[#ede8dd]">
          BEYOND <span className="text-gold-gradient">BASKETBALL</span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#ede8dd]/75 md:text-lg">
          Compton Magic was founded to uplift communities. Through The Magic
          Bubble and Create-A-Legacy, our brotherhood uses the game as a
          platform for education, dialogue, and lasting neighborhood impact.
        </p>

        {/* THE MAGIC BUBBLE */}
        <div className="mt-20 rounded-3xl p-7 apple-glass md:p-11">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="meta text-[#efaa1f]">INITIATIVE 01 · 2020–2021</p>
              <h2 className="font-display-caps mt-2 text-4xl text-[#ede8dd] md:text-5xl">
                THE MAGIC BUBBLE
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#ede8dd]/75 md:text-base">
                Born in a defining moment for social justice, The Magic Bubble
                paired elite basketball showcases with honest community dialogue
                — uniting players, civic voices, former Magic alumni in law
                enforcement, and voter registration drives.
              </p>
            </div>
          </div>

          {/* 4 Unique Magic Bubble Videos */}
          <div className="dim-gallery mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MAGIC_BUBBLE_VIDEOS.map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setActiveVideo(vid);
                }}
                className="dim-item group overflow-hidden rounded-2xl border border-white/12 bg-black/40 text-left"
              >
                <div className="relative aspect-video w-full overflow-hidden">
                  <img
                    src={`https://img.youtube.com/vi/${vid.id}/hqdefault.jpg`}
                    alt={vid.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35 group-hover:bg-black/15">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full apple-glass text-[#ffe082]">
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-display-caps text-base text-[#ede8dd]">
                    {vid.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#ede8dd]/55">{vid.subtitle}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Magic Bubble Photo Grid */}
          <div className="dim-gallery mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {BUBBLE_PHOTOS.map((src, i) => (
              <div
                key={src}
                className="dim-item overflow-hidden rounded-2xl border border-white/10"
              >
                <img
                  src={src}
                  alt={`The Magic Bubble moment ${i + 1}`}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>

        {/* CREATE-A-LEGACY */}
        <div className="mt-16 rounded-3xl p-7 apple-glass md:p-11">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="meta text-[#efaa1f]">INITIATIVE 02 · YOUTH CAMPS &amp; STEAM</p>
              <h2 className="font-display-caps mt-2 text-4xl text-[#ede8dd] md:text-5xl">
                CREATE-A-LEGACY
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#ede8dd]/75 md:text-base">
                Partnering with the San Bernardino School District to empower
                students through free basketball fundamentals, agility training,
                STEAM education, anti-bullying workshops, and adidas gear
                giveaways.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setActiveVideo(CAL_VIDEO);
              }}
              className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#efaa1f] px-6 py-3.5 font-mono text-xs tracking-[0.15em] text-[#0c0c0b] uppercase transition-colors hover:bg-[#ffe082]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>WATCH RECAP FILM</span>
            </button>
          </div>

          <div className="dim-gallery mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {CAL_PHOTOS.map((src, i) => (
              <div
                key={src}
                className="dim-item overflow-hidden rounded-2xl border border-white/10"
              >
                <img
                  src={src}
                  alt={`Create-A-Legacy youth camp ${i + 1}`}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}

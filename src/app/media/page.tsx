"use client";

import React, { useState } from "react";
import { Play } from "lucide-react";
import { PODCAST_EPISODES, TOP_MOMENTS_VIDEOS, VideoItem } from "@/data/content";
import { VideoModal } from "@/components/VideoModal";
import { sound } from "@/lib/sound";

type MediaTab = "ALL" | "TOP MOMENTS" | "ALL MAGIC PODCAST";

export default function MediaPage() {
  const [tab, setTab] = useState<MediaTab>("ALL");
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const showTop = tab === "ALL" || tab === "TOP MOMENTS";
  const showPod = tab === "ALL" || tab === "ALL MAGIC PODCAST";

  return (
    <div className="min-h-screen pt-28 pb-24 md:pt-36">
      <section className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="meta text-[#efaa1f]">SCREENING ROOM · DOCUMENTARIES &amp; PODCAST</p>
            <h1 className="font-display-caps mt-4 text-[clamp(3rem,8vw,6.8rem)] text-[#ede8dd]">
              MAGIC <span className="text-gold-gradient">MEDIA</span>
            </h1>
          </div>

          <div className="inline-flex flex-wrap gap-1 rounded-full p-1.5 apple-glass">
            {(["ALL", "TOP MOMENTS", "ALL MAGIC PODCAST"] as MediaTab[]).map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setTab(t);
                  }}
                  className={`rounded-full px-4 py-2 font-mono text-[10.5px] tracking-[0.14em] uppercase transition-all ${
                    tab === t
                      ? "crystal-glider text-white"
                      : "text-[#ede8dd]/60 hover:text-white"
                  }`}
                >
                  {t}
                </button>
              )
            )}
          </div>
        </div>

        {/* TOP MOMENTS */}
        {showTop && (
          <div className="mt-16">
            <div className="mb-8 flex items-baseline justify-between border-b border-white/10 pb-4">
              <h2 className="font-display-caps text-3xl text-[#ede8dd] md:text-4xl">
                TOP MOMENTS
              </h2>
              <span className="meta text-[#ede8dd]/45">
                {TOP_MOMENTS_VIDEOS.length} FILMS
              </span>
            </div>

            <div className="dim-gallery grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {TOP_MOMENTS_VIDEOS.map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setActiveVideo(vid);
                  }}
                  className="dim-item group overflow-hidden rounded-3xl border border-white/12 bg-[#151513] text-left"
                >
                  <div className="relative aspect-video w-full overflow-hidden">
                    <img
                      src={`https://img.youtube.com/vi/${vid.id}/hqdefault.jpg`}
                      alt={vid.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition-colors group-hover:bg-black/10">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full apple-glass text-[#ffe082] transition-transform duration-300 group-hover:scale-110">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </div>
                    {vid.year && (
                      <span className="meta absolute top-3 right-3 rounded-full px-3 py-1 apple-glass text-[9.5px] text-[#ffe082]">
                        {vid.year}
                      </span>
                    )}
                  </div>
                  <div className="p-6">
                    <p className="meta text-[10px] text-[#efaa1f]">
                      {vid.subtitle}
                    </p>
                    <h3 className="font-display-caps mt-1.5 text-xl text-[#ede8dd]">
                      {vid.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ALL MAGIC PODCAST */}
        {showPod && (
          <div className="mt-20">
            <div className="mb-8 flex flex-col justify-between gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-baseline">
              <div>
                <h2 className="font-display-caps text-3xl text-[#ede8dd] md:text-4xl">
                  ALL MAGIC PODCAST
                </h2>
                <p className="meta mt-1 text-[10px] text-[#efaa1f]">
                  POWERED BY BALLISLIFE
                </p>
              </div>
              <span className="meta text-[#ede8dd]/45">
                {PODCAST_EPISODES.length} EPISODES
              </span>
            </div>

            <div className="dim-gallery grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {PODCAST_EPISODES.map((ep) => (
                <button
                  key={`${ep.id}-${ep.title}`}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setActiveVideo(ep);
                  }}
                  className="dim-item group overflow-hidden rounded-3xl border border-white/12 bg-[#151513] text-left"
                >
                  <div className="relative aspect-video w-full overflow-hidden">
                    <img
                      src={`https://img.youtube.com/vi/${ep.id}/hqdefault.jpg`}
                      alt={ep.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition-colors group-hover:bg-black/10">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full apple-glass text-[#ffe082] transition-transform duration-300 group-hover:scale-110">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="meta text-[10px] text-[#efaa1f]">
                      {ep.subtitle}
                    </p>
                    <h3 className="font-display-caps mt-1.5 text-xl text-[#ede8dd]">
                      {ep.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}

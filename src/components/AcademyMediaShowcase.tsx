"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { sound } from "@/lib/sound";
import { AcademyGallery3D } from "@/components/AcademyGallery3D";
import {
  ACADEMY_REELS,
  COLLEGE_VISIT_LOGOS,
  COLLEGE_VISIT_PHOTOS,
  MAGIC_LAB_GALLERY,
  type AcademyReelItem,
  type LabPhotoCategory,
} from "@/data/academy";

const GALLERY_CATEGORIES: { id: LabPhotoCategory; label: string }[] = [
  { id: "ALL", label: "All" },
  { id: "ACADEMICS", label: "Academics" },
  { id: "PERFORMANCE", label: "B Will & Vert" },
  { id: "COURT", label: "Court & Defense" },
  { id: "RECOVERY", label: "Recovery Yoga" },
  { id: "CULTURE", label: "Culture" },
];

interface LightboxPhoto {
  src: string;
  title: string;
  caption: string;
}

export function AcademyMediaShowcase() {
  const [activeCategory, setActiveCategory] = useState<LabPhotoCategory>("ALL");
  const [activeReel, setActiveReel] = useState<AcademyReelItem | null>(null);
  const [lightboxPhotos, setLightboxPhotos] = useState<LightboxPhoto[] | null>(
    null
  );
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const labReels = useMemo(
    () => ACADEMY_REELS.filter((r) => r.category === "lab"),
    []
  );
  const visitReels = useMemo(
    () => ACADEMY_REELS.filter((r) => r.category === "visit"),
    []
  );

  const filteredPhotos = useMemo(() => {
    if (activeCategory === "ALL") return MAGIC_LAB_GALLERY;
    return MAGIC_LAB_GALLERY.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  // Close modals on Escape + arrow navigation for photo lightbox
  useEffect(() => {
    if (!activeReel && !lightboxPhotos) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveReel(null);
        setLightboxPhotos(null);
      } else if (lightboxPhotos && e.key === "ArrowRight") {
        setLightboxIndex((i) => (i + 1) % lightboxPhotos.length);
      } else if (lightboxPhotos && e.key === "ArrowLeft") {
        setLightboxIndex(
          (i) => (i - 1 + lightboxPhotos.length) % lightboxPhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeReel, lightboxPhotos]);

  const openPhotoLightbox = (photos: LightboxPhoto[], index: number) => {
    sound.playClick();
    setLightboxPhotos(photos);
    setLightboxIndex(index);
  };

  return (
    <>
      {/* =========================================================
          A. INSIDE THE MAGIC LAB — VOICES, REELS & PHOTO GALLERY
          ========================================================= */}
      <section className="relative z-10 border-t border-white/[0.08] bg-[#0a0a0c] py-24 text-white md:py-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 40% at 50% 0%, rgba(216,178,104,0.09) 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-6 md:px-10">
          {/* Header */}
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="meta text-[10px] tracking-[0.22em] text-[#d8b268]">
                INSIDE THE MAGIC LAB · CORONA, CA
              </p>
              <h2 className="font-display-caps mt-3 text-4xl text-[#f5f1e8] md:text-6xl">
                REAL WORK. EVERY DAY.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#b4b4bc]">
                Step inside morning academics, sports performance training with
                B Will, vertical testing, full-court runs, and recovery yoga at
                Magic Boyz Academy.
              </p>
            </div>
            <p className="meta text-[10px] tracking-[0.18em] text-[#ede8dd]/50">
              TAP ANY REEL OR PHOTO TO EXPAND
            </p>
          </div>

          {/* Voices & Lab Reels — 4-Column Vertical Cinema Strip */}
          <div className="mt-12">
            <div className="mb-5 flex items-center justify-between">
              <p className="meta text-[10px] tracking-[0.2em] text-[#e5c37a]">
                VOICES &amp; LAB REELS
              </p>
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#8e8e98] uppercase">
                04 FEATURED FILMS
              </span>
            </div>

            <div className="dim-gallery grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {labReels.map((reel) => (
                <button
                  key={reel.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setActiveReel(reel);
                  }}
                  className="dim-item group relative aspect-[9/14] w-full overflow-hidden rounded-3xl border border-white/12 bg-[#111115] text-left shadow-[0_20px_55px_rgba(0,0,0,0.5)] transition-all hover:border-[#d8b268]/65"
                >
                  <img
                    src={reel.poster}
                    alt={reel.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/35 to-black/15" />

                  {/* Top Tag */}
                  <div className="absolute top-4 left-4">
                    <span className="rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[9.5px] tracking-[0.16em] text-[#f2dba6] uppercase backdrop-blur-md">
                      {reel.tag}
                    </span>
                  </div>

                  {/* Center Play Medallion */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#f2dba6]/50 bg-black/55 text-[#f2dba6] shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#e5c37a] group-hover:bg-[#e5c37a] group-hover:text-[#09090b]">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </div>

                  {/* Bottom Caption */}
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display-caps text-2xl text-[#f5f1e8]">
                      {reel.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#c8c8d0]">
                      {reel.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Curated Photo Gallery with Category Filter */}
          <div className="mt-20 border-t border-white/10 pt-14">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="meta text-[10px] tracking-[0.2em] text-[#d8b268]">
                  DAILY LIFE IN FRAMES
                </p>
                <h3 className="font-display-caps mt-1.5 text-3xl text-[#f5f1e8]">
                  ACADEMY GALLERY
                </h3>
              </div>

              {/* Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {GALLERY_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setActiveCategory(cat.id);
                      }}
                      className={`rounded-full px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-all ${
                        active
                          ? "bg-[#e5c37a] font-semibold text-[#09090b] shadow-[0_6px_20px_rgba(229,195,122,0.3)]"
                          : "border border-white/12 bg-white/[0.03] text-[#b4b4bc] hover:border-white/30 hover:text-white"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <AcademyGallery3D
              photos={filteredPhotos}
              onOpenPhoto={(idx) => openPhotoLightbox(filteredPhotos, idx)}
            />
          </div>
        </div>
      </section>

      {/* =========================================================
          B. DIVISION I COLLEGE VISITS & EXPOSURE
          ========================================================= */}
      <section className="relative z-10 border-t border-white/[0.08] bg-[#0e0e12] py-24 text-white md:py-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 45% at 85% 15%, rgba(239,170,31,0.10) 0%, transparent 65%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-6 md:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="meta text-[10px] tracking-[0.22em] text-[#d8b268]">
              D1 EXPOSURE · CAMPUS VISITS
            </p>
            <h2 className="font-display-caps mt-3 text-4xl text-[#f5f1e8] md:text-6xl">
              SEE THE NEXT LEVEL UP CLOSE
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#b4b4bc]">
              We don&apos;t just talk about Division I basketball — we take our
              student-athletes onto campus to walk the halls, watch practices,
              and learn directly from elite college programs.
            </p>
          </div>

          {/* 7-School D1 Logo Strip */}
          <div className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md md:p-8">
            <p className="mb-6 text-center font-mono text-[10px] tracking-[0.22em] text-[#ede8dd]/55 uppercase">
              FEATURED DIVISION I PROGRAMS VISITED
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
              {COLLEGE_VISIT_LOGOS.map((school) => (
                <div
                  key={school.name}
                  className="group flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#131318] px-3 py-4 text-center transition-all hover:-translate-y-0.5 hover:border-[#d8b268]/45"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/95 p-2 shadow-sm transition-transform duration-300 group-hover:scale-105">
                    <img
                      src={school.logo}
                      alt={`${school.name} logo`}
                      loading="lazy"
                      className="max-h-10 max-w-10 object-contain"
                    />
                  </div>
                  <p className="mt-3 text-xs font-semibold text-[#f5f1e8]">
                    {school.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[9px] tracking-[0.14em] text-[#8e8e98] uppercase">
                    {school.conference}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 4 Playable College Visit Reels */}
          <div className="mt-12">
            <div className="mb-5 flex items-center justify-between">
              <p className="meta text-[10px] tracking-[0.2em] text-[#e5c37a]">
                ON-CAMPUS VISIT REELS
              </p>
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#8e8e98] uppercase">
                BAYLOR · ARIZONA · HOUSTON · NEVADA
              </span>
            </div>

            <div className="dim-gallery grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {visitReels.map((reel) => (
                <button
                  key={reel.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setActiveReel(reel);
                  }}
                  className="dim-item group relative aspect-[9/14] w-full overflow-hidden rounded-3xl border border-white/12 bg-[#111115] text-left shadow-[0_20px_55px_rgba(0,0,0,0.5)] transition-all hover:border-[#d8b268]/65"
                >
                  <img
                    src={reel.poster}
                    alt={reel.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/35 to-black/15" />

                  <div className="absolute top-4 left-4">
                    <span className="rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[9.5px] tracking-[0.16em] text-[#f2dba6] uppercase backdrop-blur-md">
                      {reel.tag}
                    </span>
                  </div>

                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#f2dba6]/50 bg-black/55 text-[#f2dba6] shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#e5c37a] group-hover:bg-[#e5c37a] group-hover:text-[#09090b]">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display-caps text-2xl text-[#f5f1e8]">
                      {reel.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#c8c8d0]">
                      {reel.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 4 On-Campus Visit Photos */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COLLEGE_VISIT_PHOTOS.map((photo, idx) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => openPhotoLightbox(COLLEGE_VISIT_PHOTOS, idx)}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-[#111115] text-left transition-all hover:border-[#d8b268]/55"
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-xs font-semibold text-[#f5f1e8]">
                    {photo.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          APPLE LIQUID GLASS REEL MODAL
          ========================================================= */}
      {activeReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeReel.title}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/88 p-4 backdrop-blur-xl md:p-8"
          onClick={() => {
            sound.playClick();
            setActiveReel(null);
          }}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-3xl apple-glass p-3.5 md:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-3 px-1">
              <div className="min-w-0">
                <p className="meta text-[9.5px] text-[#e5c37a]">
                  {activeReel.tag}
                </p>
                <h3 className="font-display-caps mt-0.5 truncate text-xl text-[#f5f1e8]">
                  {activeReel.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setActiveReel(null);
                }}
                aria-label="Close video"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 text-[#ede8dd] transition-colors hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex max-h-[75vh] w-full items-center justify-center overflow-hidden rounded-2xl bg-black">
              <video
                key={activeReel.src}
                src={activeReel.src}
                poster={activeReel.poster}
                controls
                autoPlay
                playsInline
                className="max-h-[75vh] w-full object-contain"
              />
            </div>

            <p className="mt-3 px-1 text-xs text-[#c8c8d0]">
              {activeReel.subtitle}
            </p>
          </div>
        </div>
      )}

      {/* =========================================================
          APPLE LIQUID GLASS PHOTO LIGHTBOX
          ========================================================= */}
      {lightboxPhotos && lightboxPhotos[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhotos[lightboxIndex].title}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl md:p-10"
          onClick={() => {
            sound.playClick();
            setLightboxPhotos(null);
          }}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl apple-glass p-3.5 md:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4 px-1">
              <div>
                <p className="meta text-[9.5px] text-[#e5c37a]">
                  {lightboxIndex + 1} / {lightboxPhotos.length}
                </p>
                <h3 className="font-display-caps mt-0.5 text-xl text-[#f5f1e8] md:text-2xl">
                  {lightboxPhotos[lightboxIndex].title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setLightboxPhotos(null);
                }}
                aria-label="Close photo"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-[#ede8dd] transition-colors hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex items-center justify-center overflow-hidden rounded-2xl bg-black/70">
              <img
                src={lightboxPhotos[lightboxIndex].src}
                alt={lightboxPhotos[lightboxIndex].title}
                className="max-h-[68vh] w-auto object-contain"
              />

              {lightboxPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setLightboxIndex(
                        (i) =>
                          (i - 1 + lightboxPhotos.length) %
                          lightboxPhotos.length
                      );
                    }}
                    aria-label="Previous photo"
                    className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-[#e5c37a] hover:text-[#09090b]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setLightboxIndex((i) => (i + 1) % lightboxPhotos.length);
                    }}
                    aria-label="Next photo"
                    className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-[#e5c37a] hover:text-[#09090b]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <p className="mt-3 px-1 text-sm text-[#c8c8d0]">
              {lightboxPhotos[lightboxIndex].caption}
            </p>
          </div>
        </div>
      )}
    </>
  );
}

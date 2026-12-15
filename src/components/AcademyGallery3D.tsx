"use client";

import React from "react";
import { Maximize2 } from "lucide-react";
import { sound } from "@/lib/sound";
import type { AcademyGalleryPhoto } from "@/data/academy";

interface AcademyGallery3DProps {
  photos: AcademyGalleryPhoto[];
  onOpenPhoto: (index: number) => void;
}

export function AcademyGallery3D({
  photos,
  onOpenPhoto,
}: AcademyGallery3DProps) {
  if (!photos.length) return null;

  const isCompact = photos.length <= 3;

  return (
    <div className="mt-10">
      <div
        className={
          isCompact
            ? `dim-gallery grid grid-cols-1 gap-5 ${
                photos.length === 2
                  ? "sm:grid-cols-2"
                  : photos.length === 3
                    ? "sm:grid-cols-2 lg:grid-cols-3"
                    : ""
              }`
            : "dim-gallery columns-1 gap-5 sm:columns-2 lg:columns-3"
        }
      >
        {photos.map((photo, idx) => {
          const isLandscape = photo.orientation === "landscape";

          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenPhoto(idx);
              }}
              className={`dim-item group relative block w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111115] text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#e5c37a]/55 ${
                isCompact ? "" : "mb-5 break-inside-avoid"
              }`}
            >
              <div
                className={`relative w-full overflow-hidden bg-black ${
                  isLandscape ? "aspect-[3/2]" : "aspect-[3/4]"
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] ${
                    isLandscape ? "object-center" : "object-top"
                  }`}
                />

                {/* Subtle bottom scrim — keeps photography clean and unobstructed */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-75 transition-opacity duration-400 group-hover:opacity-95" />

                {/* Top hover controls */}
                <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between">
                  <span className="rounded-full border border-white/15 bg-black/50 px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-[#f2dba6] uppercase backdrop-blur-md">
                    {photo.category}
                  </span>
                  <span className="flex h-8 w-8 translate-y-1 items-center justify-center rounded-full border border-white/20 bg-black/55 text-[#f2dba6] opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:bg-[#e5c37a] group-hover:text-[#09090b] group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>
                </div>

                {/* Clean bottom caption */}
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h4 className="font-display-caps text-xl leading-tight text-[#f5f1e8] transition-colors duration-300 group-hover:text-[#ffe082]">
                    {photo.title}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#d4d4dc]/80">
                    {photo.caption}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { VideoItem } from "@/data/content";
import { sound } from "@/lib/sound";

interface VideoModalProps {
  video: VideoItem | null;
  onClose: () => void;
}

export function VideoModal({ video, onClose }: VideoModalProps) {
  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [video, onClose]);

  if (!video) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/88 p-4 backdrop-blur-xl md:p-10"
      onClick={() => {
        sound.playClick();
        onClose();
      }}
    >
      <div
        className="relative w-full max-w-5xl overflow-hidden rounded-3xl apple-glass p-3 md:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-4 px-2">
          <div>
            <p className="meta text-[10px] text-[#efaa1f]">{video.subtitle}</p>
            <h3 className="font-display-caps mt-1 text-xl text-[#ede8dd] md:text-2xl">
              {video.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            aria-label="Close video"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-[#ede8dd] transition-colors hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}

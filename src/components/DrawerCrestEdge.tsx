"use client";

import React from "react";

/**
 * Ordered top-to-bottom so reading upward along the bottom-to-top vertical text
 * reads in exact sequence: EQUALITY ★ PEACE ★ CHANGE ★ JUSTICE ★
 */
const CREST_VALUES = ["JUSTICE", "CHANGE", "PEACE", "EQUALITY"] as const;

/** Three cycles per half (~1750px) ensures seamless coverage on any viewport height. */
const CYCLES_PER_HALF = [0, 1, 2] as const;

function CrestStar({ compact, gradId }: { compact: boolean; gradId: string }) {
  const size = compact ? 9 : 10;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255, 255, 255, 0.52)" />
          <stop offset="55%" stopColor="rgba(255, 255, 255, 0.28)" />
          <stop offset="100%" stopColor="rgba(255, 255, 255, 0.16)" />
        </linearGradient>
      </defs>
      <polygon
        fill={`url(#${gradId})`}
        points="12,2 14.245,8.91 21.511,8.91 15.633,13.18 17.878,20.09 12,15.82 6.122,20.09 8.367,13.18 2.489,8.91 9.755,8.91"
      />
    </svg>
  );
}

function CrestRailHalf({
  instanceId,
  halfKey,
  compact,
}: {
  instanceId: string;
  halfKey: string;
  compact: boolean;
}) {
  return (
    <div className="flex flex-col items-center">
      {CYCLES_PER_HALF.map((cycleIdx) => (
        <React.Fragment key={`${halfKey}-${cycleIdx}`}>
          {CREST_VALUES.map((word) => (
            <div
              key={`${halfKey}-${cycleIdx}-${word}`}
              className={`flex flex-col items-center ${
                compact ? "gap-5 py-2.5" : "gap-6 py-3"
              }`}
            >
              <CrestStar
                compact={compact}
                gradId={`${instanceId}-${halfKey}-${cycleIdx}-${word}`}
              />
              <span
                className={`select-none font-sans font-medium uppercase text-white/35 [writing-mode:vertical-rl] rotate-180 ${
                  compact
                    ? "text-[9px] tracking-[0.26em]"
                    : "text-[10.5px] tracking-[0.28em]"
                }`}
              >
                {word}
              </span>
            </div>
          ))}
        </React.Fragment>
      ))}
    </div>
  );
}

interface DrawerCrestEdgeProps {
  /** Whether the parent menu drawer is open (pauses animation while hidden). */
  active: boolean;
  /** Narrower sizing for mobile drawer. */
  compact?: boolean;
}

/**
 * Unrolled vertical recreation of the Compton Magic circular crest's outer rim:
 * thick outer gold border → deep obsidian channel with crisp white
 * EQUALITY · PEACE · CHANGE · JUSTICE & gold 5-point stars → signature
 * double inner gold border separating the rim from the drawer surface.
 */
export function DrawerCrestEdge({
  active,
  compact = false,
}: DrawerCrestEdgeProps) {
  const instanceId = React.useId().replace(/:/g, "");

  return (
    <div
      aria-hidden="true"
      className={`crest-rail-container relative z-20 flex h-full shrink-0 overflow-hidden ${
        compact ? "w-[32px]" : "w-[36px] md:w-[38px]"
      }`}
    >
      {/* Clear Apple Liquid Glass vertical ribbon that reveals from center outward */}
      <div
        className="relative flex h-full w-full border-l border-r border-l-white/[0.18] border-r-white/[0.09] transition-[clip-path,opacity] duration-[700ms] delay-100 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{
          clipPath: active ? "inset(0% 0 0% 0)" : "inset(50% 0 50% 0)",
          opacity: active ? 1 : 0,
          background:
            "linear-gradient(160deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0.025) 52%, rgba(255, 255, 255, 0.05) 100%)",
          backdropFilter: "blur(22px) saturate(180%)",
          WebkitBackdropFilter: "blur(22px) saturate(180%)",
          boxShadow:
            "inset 1px 0 0 rgba(255, 255, 255, 0.22), inset -1px 0 0 rgba(255, 255, 255, 0.06)",
        }}
      >
        {/* Frosted glass channel with etched stars & crest value words */}
        <div
          className="relative flex min-w-0 flex-1 justify-center overflow-hidden"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)",
          }}
        >
          {/* Seamless vertical ticker track */}
          <div
            className="animate-crest-rail flex flex-col items-center"
            style={{
              animationPlayState: active ? undefined : "paused",
            }}
          >
            <CrestRailHalf
              instanceId={instanceId}
              halfKey="a"
              compact={compact}
            />
            <CrestRailHalf
              instanceId={instanceId}
              halfKey="b"
              compact={compact}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";

/**
 * 3D spinning Compton Magic medallion in its original full-color artwork,
 * with solid matte-obsidian & subtle gold-edge extrusion and continuous 360° Y-axis rotation.
 */

const LAYERS = 16;
const DEPTH = 0.45; // px per slice (~7px solid coin thickness)

function sideColor(t: number): string {
  // Subtle dark obsidian & warm gold edge matching the original crest (no chrome)
  const edge = Math.min(t, 1 - t);
  if (edge < 0.14) {
    return "#c9952a";
  }
  const shade = Math.round(16 + Math.sin(t * Math.PI) * 14);
  return `rgb(${shade}, ${shade}, ${Math.max(12, shade - 2)})`;
}

type Props = {
  src?: string;
  alt?: string;
  className?: string;
  /** Seconds per full 360° rotation */
  seconds?: number;
};

export function ChromeCrest({
  src = "/images/brand/crest.png",
  alt = "Compton Magic Crest",
  className = "",
  seconds = 14,
}: Props) {
  const halfDepth = ((LAYERS - 1) * DEPTH) / 2;

  return (
    <span
      className={`cm-spin ${className}`}
      role="img"
      aria-label={alt}
    >
      <style>{`
        .cm-spin {
          display: inline-block;
          position: relative;
          perspective: 460px;
          perspective-origin: 50% 50%;
          background: transparent;
        }
        .cm-spin__stage {
          position: absolute;
          inset: 0;
          transform-style: preserve-3d;
          transform: rotateX(-7deg);
          animation: cm-spin-y var(--cm-spin-dur, 14s) linear infinite;
          will-change: transform;
        }
        .cm-spin:hover .cm-spin__stage {
          animation-duration: 6s;
        }
        .cm-spin__face {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          overflow: hidden;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .cm-spin__img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .cm-spin__side {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
        }
        @keyframes cm-spin-y {
          from { transform: rotateX(-7deg) rotateY(0deg); }
          to   { transform: rotateX(-7deg) rotateY(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-spin__stage {
            animation: none;
            transform: rotateX(-7deg) rotateY(-18deg);
          }
        }
      `}</style>

      <span
        className="cm-spin__stage"
        style={{ "--cm-spin-dur": `${seconds}s` } as React.CSSProperties}
      >
        {/* Front crest face (original colors) */}
        <span
          className="cm-spin__face"
          style={{ transform: `translateZ(${(halfDepth + 0.15).toFixed(2)}px)` }}
        >
          <img src={src} alt="" aria-hidden="true" className="cm-spin__img" />
        </span>

        {/* Extruded medallion side wall */}
        {Array.from({ length: LAYERS }, (_, i) => {
          const z = halfDepth - i * DEPTH;
          const t = i / Math.max(1, LAYERS - 1);
          return (
            <span
              key={i}
              aria-hidden="true"
              className="cm-spin__side"
              style={{
                transform: `translateZ(${z.toFixed(2)}px)`,
                backgroundColor: sideColor(t),
              }}
            />
          );
        })}

        {/* Back crest face (original colors) */}
        <span
          className="cm-spin__face"
          style={{
            transform: `translateZ(${(-halfDepth - 0.15).toFixed(2)}px) rotateY(180deg)`,
          }}
        >
          <img src={src} alt="" aria-hidden="true" className="cm-spin__img" />
        </span>
      </span>
    </span>
  );
}

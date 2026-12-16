"use client";

import React from "react";
import { usePathname } from "next/navigation";

type TextureVariant =
  | "home"
  | "history"
  | "academy"
  | "alumni"
  | "teams"
  | "community"
  | "media"
  | "partners"
  | "contact";

const VARIANT_BASE_BG: Record<TextureVariant, string> = {
  home: "#0c0c0b",
  history: "#0d0c0a",
  academy: "#09090b", // Clean Apple-grade Obsidian for maximum clarity
  alumni: "#1b090b", // Compton Crimson-Obsidian
  teams: "#1d0a0c", // 3SSB Heritage Red-Black
  community: "#1a1307", // Civic Amber-Umber
  media: "#12090b", // Screening Room Noir-Crimson
  partners: "#161209", // Championship Gold-Ink
  contact: "#13120e", // Warm Slate-Bronze
};

function getVariant(pathname: string): TextureVariant {
  if (pathname.startsWith("/history")) return "history";
  if (pathname.startsWith("/academy")) return "academy";
  if (pathname.startsWith("/alumni")) return "alumni";
  if (pathname.startsWith("/teams")) return "teams";
  if (pathname.startsWith("/community")) return "community";
  if (pathname.startsWith("/media")) return "media";
  if (pathname.startsWith("/partners")) return "partners";
  if (pathname.startsWith("/contact")) return "contact";
  return "home";
}

export function PageTexture() {
  const pathname = usePathname() || "/";
  const variant = getVariant(pathname);
  const baseBg = VARIANT_BASE_BG[variant];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden transition-colors duration-700"
      style={{ backgroundColor: baseBg }}
    >
      {/* 1. Visible matte concrete/paper SVG fractal noise on EVERY page */}
      <div className="absolute inset-0 texture-noise opacity-[0.22] mix-blend-soft-light" />
      <div className="absolute inset-0 texture-noise opacity-[0.1] mix-blend-screen" />

      {/* 2. Per-page signature Compton Magic color & texture layers */}
      {variant === "home" && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center opacity-[0.16] invert mix-blend-screen"
            style={{ backgroundImage: "url('/images/textures/camo-2.jpg')" }}
          />
          <div className="absolute inset-0 texture-court-lines opacity-[0.75]" />
          <div className="absolute inset-0 texture-halftone opacity-[0.35]" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255,224,130,0.12) 0%, transparent 65%), radial-gradient(ellipse 55% 45% at 88% 85%, rgba(158,101,8,0.16) 0%, transparent 70%)",
            }}
          />
        </>
      )}

      {variant === "history" && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center opacity-[0.18] invert mix-blend-screen"
            style={{ backgroundImage: "url('/images/textures/camo-1.jpg')" }}
          />
          <div className="absolute inset-0 texture-halftone opacity-[0.55]" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 55% at 50% 25%, rgba(255,224,130,0.12) 0%, transparent 68%), radial-gradient(circle at 15% 85%, rgba(158,101,8,0.16) 0%, transparent 55%)",
            }}
          />
        </>
      )}

      {variant === "academy" && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 65% 40% at 50% 0%, rgba(239,170,31,0.11) 0%, transparent 65%), radial-gradient(ellipse 50% 35% at 50% 100%, rgba(255,255,255,0.04) 0%, transparent 70%)",
            }}
          />
        </>
      )}

      {variant === "alumni" && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center opacity-[0.24] mix-blend-luminosity"
            style={{ backgroundImage: "url('/images/textures/backboard.jpg')" }}
          />
          <div className="absolute inset-0 texture-mesh opacity-[0.7]" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(27,9,11,0.5) 0%, rgba(27,9,11,0.8) 55%, rgba(16,6,8,0.94) 100%), radial-gradient(ellipse 70% 48% at 50% 8%, rgba(214,40,40,0.28) 0%, transparent 68%), radial-gradient(ellipse 55% 45% at 85% 82%, rgba(239,170,31,0.14) 0%, transparent 65%)",
            }}
          />
        </>
      )}

      {variant === "teams" && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center opacity-[0.2] mix-blend-luminosity"
            style={{ backgroundImage: "url('/images/textures/jersey-21.jpg')" }}
          />
          <div className="absolute inset-0 texture-mesh opacity-[0.8]" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(29,10,12,0.45) 0%, rgba(22,8,10,0.82) 60%, rgba(14,6,7,0.95) 100%), radial-gradient(ellipse 65% 50% at 20% 18%, rgba(214,40,40,0.32) 0%, transparent 65%), radial-gradient(ellipse 55% 45% at 82% 75%, rgba(239,170,31,0.16) 0%, transparent 65%)",
            }}
          />
        </>
      )}

      {variant === "community" && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center opacity-[0.18] invert mix-blend-screen"
            style={{ backgroundImage: "url('/images/textures/camo-1.jpg')" }}
          />
          <div className="absolute inset-0 texture-canvas opacity-[0.8]" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 80% 55% at 78% 15%, rgba(239,170,31,0.26) 0%, transparent 68%), radial-gradient(ellipse 60% 45% at 12% 78%, rgba(184,118,11,0.18) 0%, transparent 65%)",
            }}
          />
        </>
      )}

      {variant === "media" && (
        <>
          <div className="absolute inset-0 texture-scanlines opacity-[0.6]" />
          <div className="absolute inset-0 texture-halftone opacity-[0.35]" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 50% at 50% 8%, rgba(214,40,40,0.24) 0%, transparent 65%), radial-gradient(ellipse 60% 50% at 50% 100%, rgba(239,170,31,0.14) 0%, transparent 60%)",
            }}
          />
        </>
      )}

      {variant === "partners" && (
        <>
          <div className="absolute inset-0 texture-brushed opacity-[0.9]" />
          <div
            className="absolute inset-0 bg-cover bg-center opacity-[0.15] invert mix-blend-screen"
            style={{ backgroundImage: "url('/images/textures/camo-2.jpg')" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 50% at 25% 15%, rgba(239,170,31,0.22) 0%, transparent 65%), radial-gradient(ellipse 55% 45% at 85% 80%, rgba(214,40,40,0.12) 0%, transparent 65%)",
            }}
          />
        </>
      )}

      {variant === "contact" && (
        <>
          <div className="absolute inset-0 texture-blueprint opacity-[0.85]" />
          <div
            className="absolute inset-0 bg-cover bg-center opacity-[0.15] invert mix-blend-screen"
            style={{ backgroundImage: "url('/images/textures/camo-2.jpg')" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 50% at 75% 20%, rgba(239,170,31,0.2) 0%, transparent 65%), radial-gradient(ellipse 50% 45% at 15% 85%, rgba(214,40,40,0.12) 0%, transparent 65%)",
            }}
          />
        </>
      )}

      {/* 3. Subtle architectural basketball court arc watermark */}
      <svg
        className="absolute -right-[14vw] top-[12vh] h-[72vh] w-[72vh] opacity-[0.055]"
        viewBox="0 0 600 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="300" cy="300" r="280" stroke="#efaa1f" strokeWidth="1" />
        <circle
          cx="300"
          cy="300"
          r="190"
          stroke="#ede8dd"
          strokeWidth="0.75"
          strokeDasharray="6 8"
        />
        <circle cx="300" cy="300" r="95" stroke="#ffe082" strokeWidth="1" />
        <line x1="20" y1="300" x2="580" y2="300" stroke="#ede8dd" strokeWidth="0.75" />
        <line x1="300" y1="20" x2="300" y2="580" stroke="#ede8dd" strokeWidth="0.75" />
      </svg>

      {/* 4. Cinema edge vignette for depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 92% 88% at 50% 45%, transparent 48%, rgba(6,6,5,0.62) 100%)",
        }}
      />
    </div>
  );
}

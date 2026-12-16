"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { sound } from "@/lib/sound";

gsap.registerPlugin(ScrollTrigger);

export interface TimelineMilestone {
  year: string;
  title: string;
  note: string;
  chapterId: string;
  image: string;
  eraTag: string;
  stat: string;
  accent: string;
}

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    year: "1993",
    title: "BORN IN COMPTON",
    note: "Etop Udo-Ema & Rod Palmer launch Compton Magic to open collegiate and pro doors for SoCal's hungriest talent.",
    chapterId: "era-01",
    image: "/images/banners/history-hero.jpg",
    eraTag: "CHAPTER 01 · ORIGIN",
    stat: "EST. 1993 · COMPTON, CA",
    accent: "#efaa1f",
  },
  {
    year: "1999",
    title: "EARLY D1 WAVE",
    note: "Jeff Trepagnier, Tito Maddox & Compton High standouts forge the fearless identity that still defines the crest.",
    chapterId: "era-01",
    image: "/images/banners/history-collage.jpg",
    eraTag: "CHAPTER 01 · PIONEERS",
    stat: "FIRST WAVE OF D1 & NBA",
    accent: "#ffe082",
  },
  {
    year: "2002",
    title: "ADIDAS PARTNERSHIP",
    note: "First landmark adidas contract — launching a 20+ year flagship grassroots alliance across the global basketball stage.",
    chapterId: "era-02",
    image: "/images/banners/adidas-hbe.jpg",
    eraTag: "CHAPTER 02 · GLOBAL STAGE",
    stat: "20+ YEARS · ADIDAS",
    accent: "#efaa1f",
  },
  {
    year: "2014",
    title: "VEGAS DOMINANCE",
    note: "Packed July live periods and national titles cement Compton Magic as the undeniable gold standard of AAU basketball.",
    chapterId: "era-03",
    image: "/images/banners/stage-champs.jpg",
    eraTag: "CHAPTER 03 · DYNASTY",
    stat: "300+ DIVISION I ALUMNI",
    accent: "#ffca3a",
  },
  {
    year: "2018",
    title: "CLASSIC MATCHUPS",
    note: "Iconic battles vs. Team Takeover & viral Double OT thrillers watched by millions of basketball fans worldwide.",
    chapterId: "era-03",
    image: "/images/banners/adidas-vs-nike.png",
    eraTag: "CHAPTER 03 · SHOWSTOPPERS",
    stat: "MILLIONS OF VIEWS",
    accent: "#efaa1f",
  },
  {
    year: "2020",
    title: "THE MAGIC BUBBLE",
    note: "Equality · Peace · Change · Justice — uniting elite hoops with social justice dialogue, voter drives & youth camps.",
    chapterId: "era-04",
    image: "/images/community/bubble-1.jpg",
    eraTag: "CHAPTER 04 · BEYOND HOOPS",
    stat: "501(C) COMMUNITY IMPACT",
    accent: "#f0e9da",
  },
  {
    year: "2021",
    title: "NBA LOTTERY PIPELINE",
    note: "Evan Mobley (#3) & Onyeka Okongwu (#6) headline 9 Compton Magic pros drafted in a 6-year stretch.",
    chapterId: "era-05",
    image: "/images/banners/mobley-draft.jpg",
    eraTag: "CHAPTER 05 · PRO PIPELINE",
    stat: "9 DRAFTED IN 6 YEARS",
    accent: "#efaa1f",
  },
  {
    year: "2025",
    title: "FEAR OF GOD ATHLETICS",
    note: "Compton Magic featured in the global Fear of God Athletics Ash Silver campaign filmed at The Magic Lab.",
    chapterId: "era-02",
    image: "/images/banners/group-table.jpg",
    eraTag: "CHAPTER 02 · CULTURE",
    stat: "THE MAGIC LAB · CORONA",
    accent: "#ffe082",
  },
  {
    year: "2026",
    title: "MAGIC BOYZ ACADEMY",
    note: "McDonald's All-Americans Bruce Branch III & Cameron Williams + full-time academy carrying the torch forward.",
    chapterId: "era-05",
    image: "/images/banners/mcdaag-2026.jpg",
    eraTag: "CHAPTER 05 · NEXT ERA",
    stat: "33+ YEARS & COUNTING",
    accent: "#efaa1f",
  },
];

interface Timeline3DProps {
  onJumpToChapter: (chapterId: string) => void;
}

interface CardTargetPose {
  pos: THREE.Vector3;
  rotY: number;
  rotX: number;
  spine: THREE.Vector3;
}

// Architectural 3D Helix layout
function getHelixCardPose(index: number, total: number): CardTargetPose {
  const angle = index * 0.68 - 1.15;
  const radius = 5.65;
  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius - index * 2.25;
  const y = (index - (total - 1) / 2) * 1.12;
  return {
    pos: new THREE.Vector3(x, y, z),
    rotY: angle,
    rotX: -0.02,
    spine: new THREE.Vector3(x * 0.62, y - 1.98, z),
  };
}

function getHelixCameraGoal(
  floatIndex: number,
  total: number
): { pos: THREE.Vector3; lookAt: THREE.Vector3 } {
  const clamped = Math.max(0, Math.min(total - 1, floatIndex));
  const i0 = Math.floor(clamped);
  const i1 = Math.min(total - 1, i0 + 1);
  const frac = clamped - i0;

  const p0 = getHelixCardPose(i0, total);
  const p1 = getHelixCardPose(i1, total);

  const cardPos = new THREE.Vector3().lerpVectors(p0.pos, p1.pos, frac);
  const rotY = p0.rotY + (p1.rotY - p0.rotY) * frac;

  const outDir = new THREE.Vector3(Math.sin(rotY), 0, Math.cos(rotY));
  const camPos = cardPos
    .clone()
    .addScaledVector(outDir, 8.95)
    .add(new THREE.Vector3(0, 0.16, 0));

  return {
    pos: camPos,
    lookAt: cardPos.clone().add(new THREE.Vector3(0, -0.45, 0)),
  };
}

// Custom GLSL shaders: borderless archival page floating in wind with fizzing, dissipating particle edges
const PAGE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uHover;
  uniform float uFocus;
  uniform float uMotion;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Edges & corners billow more freely in the wind while the center stays composed
    float edgeX = abs(uv.x - 0.5) * 2.0;
    float edgeY = abs(uv.y - 0.5) * 2.0;
    float edgeBias = smoothstep(0.12, 1.0, max(edgeX, edgeY));
    float cornerBias = smoothstep(0.35, 1.35, length(vec2(edgeX, edgeY)));

    float phase = uTime * 1.15 + uSeed * 2.4;
    float wavePrimary = sin(uv.x * 4.4 - phase + uv.y * 1.55) * 0.095;
    float waveCross = cos(uv.y * 4.9 - phase * 0.82 + uv.x * 2.15) * 0.052;
    float edgeFlutter = sin(uv.x * 11.5 - phase * 2.1 + uv.y * 6.8) * 0.018 * edgeBias;
    float cornerCurl = sin(phase * 0.9 + uv.x * 3.1 - uv.y * 2.7) * 0.045 * cornerBias;

    float gust = ((wavePrimary + waveCross) * (0.26 + 0.74 * edgeBias) + edgeFlutter + cornerCurl)
      * (1.0 + uHover * 0.32 + uFocus * 0.12)
      * uMotion;

    pos.z += gust;
    pos.y += sin(uv.x * 2.8 - phase * 0.72) * 0.028 * edgeBias * uMotion;

    vWave = gust;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const PAGE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uSeed;
  uniform float uLuminance;
  uniform float uFocus;
  uniform float uHover;
  uniform vec3 uAccent;

  varying vec2 vUv;
  varying float vWave;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.52;
    for (int i = 0; i < 4; i++) {
      v += amp * valueNoise(p);
      p = p * 2.04 + vec2(13.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec4 tex = texture2D(uMap, vUv);

    // Soft rounded-box edge distance (zero harsh corners)
    vec2 centered = (vUv - 0.5) * 2.0;
    vec2 q = abs(centered) - vec2(0.84, 0.80);
    float boxSdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    // dIn > 0 inside the page, approaches 0 and negative toward outer boundary
    float dIn = 0.16 - boxSdf;

    // Wind-drifting organic noise so the edges continually breathe & erode smoothly
    vec2 windDrift = vec2(-uTime * 0.22, -uTime * 0.065);
    float wisp = fbm(vUv * vec2(6.5, 4.5) + windDrift + uSeed * 3.1);
    float fineWisp = fbm(vUv * vec2(18.0, 12.5) + windDrift * 1.85 + uSeed * 5.7);

    // Silky, ultra-fine circular micro-particle fizz (smooth Voronoi-like dots, zero blocky grid)
    vec2 cellUv1 = (vUv + windDrift * 0.34) * vec2(115.0, 74.0);
    vec2 cellId1 = floor(cellUv1);
    vec2 cellF1 = fract(cellUv1) - 0.5;
    vec2 jitter1 = (vec2(hash21(cellId1 + uSeed * 11.0), hash21(cellId1 + 37.2 + uSeed * 11.0)) - 0.5) * 0.65;
    float dot1 = smoothstep(0.32, 0.04, length(cellF1 - jitter1)) * step(0.46, hash21(cellId1 + 91.7 + uSeed));

    vec2 cellUv2 = (vUv + windDrift * 0.58) * vec2(195.0, 126.0);
    vec2 cellId2 = floor(cellUv2);
    vec2 cellF2 = fract(cellUv2) - 0.5;
    vec2 jitter2 = (vec2(hash21(cellId2 + uSeed * 23.0), hash21(cellId2 + 19.4 + uSeed * 23.0)) - 0.5) * 0.65;
    float dot2 = smoothstep(0.36, 0.04, length(cellF2 - jitter2)) * step(0.54, hash21(cellId2 + 53.1 + uSeed));

    float fizzDots = clamp(dot1 * 0.85 + dot2 * 0.65, 0.0, 1.0);

    // Main page alpha with soft, wispy wind-eroded boundary
    float organicDist = dIn + (wisp - 0.5) * 0.135 + (fineWisp - 0.5) * 0.055;
    float sheetAlpha = smoothstep(0.015, 0.165, organicDist);

    // Delicate fizzing micro-particles detaching into the wind beyond the soft edge
    float outerBand = smoothstep(-0.06, 0.055, organicDist) * (1.0 - smoothstep(0.05, 0.175, organicDist));
    float uvFade = smoothstep(0.0, 0.055, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
    float fizzAlpha = outerBand * fizzDots * uvFade;

    float alpha = clamp(sheetAlpha + fizzAlpha * 0.9, 0.0, 1.0);
    if (alpha < 0.008) discard;

    // Whisper-soft warm champagne shimmer right where the particles detach
    float emberBand = smoothstep(-0.01, 0.075, organicDist) * (1.0 - smoothstep(0.06, 0.16, organicDist));
    float emberSpark = (emberBand * fineWisp * 0.45 + fizzAlpha * 0.85) * (0.35 + uFocus * 0.5 + uHover * 0.35);

    // Subtle cloth-fold light variation across the billowing surface
    float foldLight = 1.0 + vWave * 0.6;
    vec3 color = tex.rgb * uLuminance * foldLight;
    vec3 fizzTint = mix(vec3(0.96, 0.93, 0.86), uAccent, 0.52);
    color += fizzTint * emberSpark * 0.32;

    gl_FragColor = vec4(color, alpha);
  }
`;

// Dedicated 3D perimeter wind-swept fizzing particles drifting off each page's edges
const FIZZ_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aRandom;
  attribute vec3 aDir;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uMotion;
  uniform float uHover;
  uniform float uFocus;

  varying float vAlpha;
  varying float vSpark;

  void main() {
    float life = fract(uTime * (0.22 + aRandom.y * 0.28) * max(uMotion, 0.05) + aRandom.x);
    float driftDist = pow(life, 1.18) * (0.45 + aRandom.z * 0.85) * (1.0 + uHover * 0.35);

    vec3 pos = position;
    // Outward edge fizz + gentle rightward/upward arena breeze curl
    vec3 wind = vec3(0.72, 0.24 + sin(uTime * 1.4 + aRandom.x * 12.0) * 0.14, 0.16);
    vec3 flow = normalize(aDir * 0.55 + wind * 0.85);
    pos += flow * driftDist * uMotion;
    pos.y += sin(life * 5.0 + aRandom.x * 18.0) * 0.06 * life * uMotion;
    pos.z += cos(life * 4.2 + aRandom.y * 14.0) * 0.09 * life * uMotion;

    float fadeIn = smoothstep(0.0, 0.16, life);
    float fadeOut = 1.0 - smoothstep(0.38, 1.0, life);
    float twinkle = 0.65 + 0.35 * sin(uTime * 5.2 + aRandom.x * 40.0);

    vAlpha = fadeIn * fadeOut * twinkle * (0.28 + uFocus * 0.58 + uHover * 0.35);
    vSpark = aRandom.z;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float baseSize = (9.5 + aRandom.z * 14.0) * (1.0 - life * 0.45) * uPixelRatio;
    gl_PointSize = clamp(baseSize / max(-mvPos.z, 1.0), 1.5, 16.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FIZZ_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAccent;

  varying float vAlpha;
  varying float vSpark;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.06, d);
    float softGlow = pow(core, 1.75);
    vec3 col = mix(vec3(0.96, 0.94, 0.90), uAccent, 0.35 + vSpark * 0.55);

    gl_FragColor = vec4(col, softGlow * vAlpha);
  }
`;

function createEdgeFizzGeometry(
  width: number,
  height: number,
  count: number,
  seedOffset: number
): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const randoms = new Float32Array(count * 3);
  const dirs = new Float32Array(count * 3);

  const hw = width * 0.47;
  const hh = height * 0.46;

  // Deterministic pseudo-random per card so SSR/re-mounts stay consistent
  let s = 1337 + seedOffset * 97;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < count; i++) {
    const rSide = rand();
    let x = 0;
    let y = 0;
    let dx = 0;
    let dy = 0;

    // Slight bias toward right & top edges where wind sweeps particles off the page
    if (rSide < 0.34) {
      // Right edge
      x = hw - rand() * 0.18;
      y = (rand() * 2 - 1) * hh;
      dx = 1;
      dy = (rand() - 0.4) * 0.45;
    } else if (rSide < 0.58) {
      // Top edge
      x = (rand() * 2 - 1) * hw;
      y = hh - rand() * 0.14;
      dx = 0.45 + rand() * 0.4;
      dy = 1;
    } else if (rSide < 0.80) {
      // Bottom edge
      x = (rand() * 2 - 1) * hw;
      y = -hh + rand() * 0.14;
      dx = 0.35 + rand() * 0.4;
      dy = -0.85;
    } else {
      // Left edge
      x = -hw + rand() * 0.18;
      y = (rand() * 2 - 1) * hh;
      dx = -0.6;
      dy = (rand() - 0.5) * 0.5;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = (rand() - 0.5) * 0.08;

    randoms[i * 3] = rand();
    randoms[i * 3 + 1] = rand();
    randoms[i * 3 + 2] = rand();

    dirs[i * 3] = dx;
    dirs[i * 3 + 1] = dy;
    dirs[i * 3 + 2] = (rand() - 0.5) * 0.4;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 3));
  geo.setAttribute("aDir", new THREE.BufferAttribute(dirs, 3));
  return geo;
}

// Canvas helper for rounded pill badges
function drawRoundedPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// High-DPI Apple-editorial card texture (clean full-bleed photography, restrained typography, glass lip sheen)
function createMilestoneCanvasTexture(
  milestone: TimelineMilestone,
  index: number,
  total: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1016;
  const ctx = canvas.getContext("2d");

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;

  let loadedImg: HTMLImageElement | undefined;

  const drawCard = (img?: HTMLImageElement) => {
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    // Deep Apple space-black base
    ctx.fillStyle = "#101012";
    ctx.fillRect(0, 0, W, H);

    // Subtle soft studio radial backdrop (visible behind contained graphics or while loading)
    const studioGrad = ctx.createRadialGradient(
      W * 0.5,
      H * 0.42,
      40,
      W * 0.5,
      H * 0.5,
      W * 0.72
    );
    studioGrad.addColorStop(0, "rgba(255, 255, 255, 0.06)");
    studioGrad.addColorStop(1, "rgba(12, 12, 14, 1)");
    ctx.fillStyle = studioGrad;
    ctx.fillRect(0, 0, W, H);

    // Full-bleed archival photography
    if (img && img.naturalWidth > 0) {
      const isContain =
        milestone.image.includes("adidas-hbe") ||
        milestone.image.includes("stage-champs");

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = W / H;

      let dw = W;
      let dh = H;
      let dx = 0;
      let dy = 0;

      if (isContain) {
        if (imgRatio > boxRatio) {
          dw = W * 0.9;
          dh = dw / imgRatio;
        } else {
          dh = H * 0.84;
          dw = dh * imgRatio;
        }
        dx = (W - dw) / 2;
        dy = (H - dh) / 2 - 28;
      } else {
        if (imgRatio > boxRatio) {
          dh = H;
          dw = dh * imgRatio;
          dx = (W - dw) / 2;
          dy = 0;
        } else {
          dw = W;
          dh = dw / imgRatio;
          dx = 0;
          dy = (H - dh) / 2;
        }
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    // Whisper-clean natural bottom scrim (keeps upper 60% of photography completely pure)
    const bottomScrim = ctx.createLinearGradient(0, H * 0.46, 0, H);
    bottomScrim.addColorStop(0, "rgba(9, 9, 11, 0)");
    bottomScrim.addColorStop(0.52, "rgba(9, 9, 11, 0.42)");
    bottomScrim.addColorStop(0.82, "rgba(9, 9, 11, 0.82)");
    bottomScrim.addColorStop(1, "rgba(9, 9, 11, 0.94)");
    ctx.fillStyle = bottomScrim;
    ctx.fillRect(0, H * 0.46, W, H * 0.54);

    // Ultra-subtle top vignette for frosted pill legibility
    const topScrim = ctx.createLinearGradient(0, 0, 0, H * 0.22);
    topScrim.addColorStop(0, "rgba(9, 9, 11, 0.44)");
    topScrim.addColorStop(1, "rgba(9, 9, 11, 0)");
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, H * 0.22);

    // Top-left frosted glass index pill (inset cleanly from the wind-dissolving edge)
    const pillLabel = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}  ·  ${milestone.eraTag.replace(/^CHAPTER \d+ · /, "")}`;
    ctx.font =
      '500 20px "Fragment Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    const pillTextW = ctx.measureText(pillLabel).width;
    const pillPadX = 24;
    const pillW = pillTextW + pillPadX * 2;
    const pillH = 48;
    const pillX = 96;
    const pillY = 86;

    drawRoundedPill(ctx, pillX, pillY, pillW, pillH, 24);
    ctx.fillStyle = "rgba(18, 18, 20, 0.56)";
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.stroke();

    ctx.fillStyle = "rgba(245, 245, 247, 0.9)";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(pillLabel, pillX + pillPadX, pillY + pillH / 2 + 1);

    // Bottom hairline divider above typography lockup
    const dividerGrad = ctx.createLinearGradient(96, 0, W - 96, 0);
    dividerGrad.addColorStop(0, "rgba(255, 255, 255, 0.16)");
    dividerGrad.addColorStop(0.7, "rgba(255, 255, 255, 0.08)");
    dividerGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = dividerGrad;
    ctx.fillRect(96, H - 214, W - 192, 1.5);

    // Bottom-left: clean Apple eyebrow + crisp title
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.font =
      '500 21px "Fragment Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = "rgba(245, 245, 247, 0.65)";
    ctx.fillText(milestone.stat, 96, H - 162);

    ctx.font =
      '700 58px "Instrument Sans", -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
    ctx.fillStyle = "#f5f5f7";
    ctx.fillText(milestone.title, 96, H - 94);

    // Bottom-right: architectural year numeral (clean, refined, high-contrast)
    ctx.textAlign = "right";
    ctx.font =
      '300 80px "Instrument Sans", -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
    ctx.fillStyle = "rgba(245, 245, 247, 0.94)";
    ctx.fillText(milestone.year, W - 96, H - 92);
    ctx.textAlign = "left";

    texture.needsUpdate = true;
  };

  drawCard();

  if (typeof document !== "undefined" && document.fonts?.ready) {
    document.fonts.ready.then(() => drawCard(loadedImg));
  }

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    loadedImg = img;
    drawCard(img);
  };
  img.src = milestone.image;

  return texture;
}

export function Timeline3D({ onJumpToChapter }: Timeline3DProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  // Live animation refs (zero React re-render overhead inside rAF)
  const targetFloatRef = useRef(0);
  const smoothFloatRef = useRef(0);
  const isManualOverrideRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const activeMilestone =
    TIMELINE_MILESTONES[activeIndex] ?? TIMELINE_MILESTONES[0];

  // Navigate to a specific milestone (syncs pinned ScrollTrigger on desktop)
  const goToMilestone = useCallback((idx: number, playSfx = true) => {
    const clamped = Math.max(
      0,
      Math.min(TIMELINE_MILESTONES.length - 1, idx)
    );
    if (playSfx) sound.playClick();
    setActiveIndex(clamped);
    targetFloatRef.current = clamped;

    const st = scrollTriggerRef.current;
    if (st && window.innerWidth >= 1024) {
      const progress = clamped / Math.max(1, TIMELINE_MILESTONES.length - 1);
      const targetScroll = st.start + (st.end - st.start) * progress;
      isManualOverrideRef.current = true;
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
      window.setTimeout(() => {
        isManualOverrideRef.current = false;
      }, 650);
    }
  }, []);

  // Keyboard navigation when 3D helix is in view
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const inView =
        rect.top < window.innerHeight * 0.6 &&
        rect.bottom > window.innerHeight * 0.4;
      if (!inView) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        goToMilestone(Math.round(targetFloatRef.current) + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToMilestone(Math.round(targetFloatRef.current) - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goToMilestone]);

  // GSAP ScrollTrigger pinning on desktop so scrolling naturally glides along the 3D helix
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const st = ScrollTrigger.create({
          trigger: sec,
          start: "top top",
          end: () => `+=${(TIMELINE_MILESTONES.length - 1) * 340}`,
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (isManualOverrideRef.current) return;
            const f = self.progress * (TIMELINE_MILESTONES.length - 1);
            targetFloatRef.current = f;
            const nearest = Math.round(f);
            setActiveIndex((prev) => (prev === nearest ? prev : nearest));
          },
        });
        scrollTriggerRef.current = st;
      });
    }, sectionRef);

    return () => {
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, []);

  // Three.js Interactive 3D Helix Engine (Apple Studio PBR + Rounded Titanium & Glass Cards)
  useEffect(() => {
    const container = canvasWrapRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09090a, 0.028);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 140);
    const initialGoal = getHelixCameraGoal(0, TIMELINE_MILESTONES.length);
    camera.position.copy(initialGoal.pos);
    camera.lookAt(initialGoal.lookAt);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // True studio softbox environment map for physical titanium & glass reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.65;
    roomEnv.dispose();

    // Clean Apple-grade studio lighting
    const ambient = new THREE.AmbientLight(0xf5f5f7, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(8, 14, 12);
    scene.add(keyLight);

    const coolRimLight = new THREE.DirectionalLight(0xdce8ff, 0.55);
    coolRimLight.position.set(-10, 6, -8);
    scene.add(coolRimLight);

    const activeAccentLight = new THREE.PointLight(0xfff1d6, 5.5, 22, 1.7);
    scene.add(activeAccentLight);

    // Continuous sculpted metallic-glass helix spine ribbon
    const initialSpinePts = TIMELINE_MILESTONES.map(
      (_, i) => getHelixCardPose(i, TIMELINE_MILESTONES.length).spine
    );
    const spineCurve = new THREE.CatmullRomCurve3(initialSpinePts);
    const spineTubeGeo = new THREE.TubeGeometry(spineCurve, 180, 0.014, 10, false);
    const spineTubeMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8d4cc,
      metalness: 0.9,
      roughness: 0.22,
      clearcoat: 1,
      transparent: true,
      opacity: 0.34,
    });
    const spineMesh = new THREE.Mesh(spineTubeGeo, spineTubeMat);
    scene.add(spineMesh);

    // Subtle precision active ring on the helix spine
    const activeRingGeo = new THREE.TorusGeometry(0.24, 0.012, 16, 64);
    const activeRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5e2b8,
      emissive: 0xefaa1f,
      emissiveIntensity: 0.35,
      metalness: 0.92,
      roughness: 0.16,
      transparent: true,
      opacity: 0.72,
    });
    const activeRing = new THREE.Mesh(activeRingGeo, activeRingMat);
    activeRing.rotation.x = Math.PI / 2;
    scene.add(activeRing);

    // Whisper-subtle atmospheric motes
    const pCount = 180;
    const pArr = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pArr[i * 3] = (Math.random() - 0.5) * 28;
      pArr[i * 3 + 1] = (Math.random() - 0.5) * 18;
      pArr[i * 3 + 2] = 10 - Math.random() * 44;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pArr, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xf5f5f7,
      size: 0.032,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dust = new THREE.Points(pGeo, pMat);
    scene.add(dust);

    // Shared borderless subdivided page geometry (allows organic wind flutter & dissolving edges)
    const CARD_W = 5.15;
    const CARD_H = 3.28;
    const pixelRatio = Math.min(window.devicePixelRatio, 2);

    const pageGeo = new THREE.PlaneGeometry(CARD_W, CARD_H, 48, 32);

    const hitProxyGeo = new THREE.PlaneGeometry(CARD_W - 0.1, CARD_H - 0.1);
    const hitProxyMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
      side: THREE.DoubleSide,
    });

    const beadGeo = new THREE.SphereGeometry(0.085, 24, 24);

    interface CardBundle {
      index: number;
      group: THREE.Group;
      hitProxy: THREE.Mesh;
      pageMat: THREE.ShaderMaterial;
      fizzGeo: THREE.BufferGeometry;
      fizzMat: THREE.ShaderMaterial;
      beadMesh: THREE.Mesh;
      beadMat: THREE.MeshPhysicalMaterial;
      stemLine: THREE.Line;
      stemPositions: Float32Array;
      stemMat: THREE.LineBasicMaterial;
      basePos: THREE.Vector3;
      currentPos: THREE.Vector3;
      spinePos: THREE.Vector3;
      rotY: number;
      rotX: number;
      hoverWeight: number;
      texture: THREE.CanvasTexture;
    }

    const cards: CardBundle[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    TIMELINE_MILESTONES.forEach((m, idx) => {
      const pose = getHelixCardPose(idx, TIMELINE_MILESTONES.length);
      const group = new THREE.Group();
      group.position.copy(pose.pos);
      group.rotation.y = pose.rotY;
      group.rotation.x = pose.rotX;

      const texture = createMilestoneCanvasTexture(
        m,
        idx,
        TIMELINE_MILESTONES.length,
        maxAniso
      );

      const accentColor = new THREE.Color(m.accent);

      // Borderless wind-billowing archival page with fizzing, dissipating particle edges
      const pageMat = new THREE.ShaderMaterial({
        vertexShader: PAGE_VERTEX_SHADER,
        fragmentShader: PAGE_FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: texture },
          uTime: { value: 0 },
          uSeed: { value: idx + 1.0 },
          uLuminance: { value: 1.0 },
          uFocus: { value: idx === 0 ? 1.0 : 0.0 },
          uHover: { value: 0.0 },
          uMotion: { value: reducedMotion ? 0.0 : 1.0 },
          uAccent: { value: accentColor },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const pageMesh = new THREE.Mesh(pageGeo, pageMat);
      group.add(pageMesh);

      // 3D perimeter wind-swept fizzing dust particles drifting off the edges
      const fizzGeo = createEdgeFizzGeometry(CARD_W, CARD_H, 150, idx);
      const fizzMat = new THREE.ShaderMaterial({
        vertexShader: FIZZ_VERTEX_SHADER,
        fragmentShader: FIZZ_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: pixelRatio },
          uMotion: { value: reducedMotion ? 0.0 : 1.0 },
          uHover: { value: 0.0 },
          uFocus: { value: idx === 0 ? 1.0 : 0.0 },
          uAccent: { value: accentColor },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const fizzPoints = new THREE.Points(fizzGeo, fizzMat);
      group.add(fizzPoints);

      scene.add(group);

      // Stable invisible raycast proxy anchored to base pose (zero hover jitter)
      const hitProxy = new THREE.Mesh(hitProxyGeo, hitProxyMat);
      hitProxy.position.copy(pose.pos);
      hitProxy.rotation.y = pose.rotY;
      hitProxy.rotation.x = pose.rotX;
      hitProxy.userData = { milestoneIndex: idx };
      scene.add(hitProxy);
      hitMeshes.push(hitProxy);

      // Minimal polished champagne-titanium milestone bead on the helix spine
      const beadMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6dfd3,
        emissive: 0xefaa1f,
        emissiveIntensity: 0.18,
        metalness: 0.92,
        roughness: 0.16,
        clearcoat: 1.0,
      });
      const beadMesh = new THREE.Mesh(beadGeo, beadMat);
      beadMesh.position.copy(pose.spine);
      scene.add(beadMesh);

      // Hairline architectural tether down to the helix spine
      const stemPositions = new Float32Array(6);
      const stemGeo = new THREE.BufferGeometry();
      stemGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(stemPositions, 3)
      );
      const stemMat = new THREE.LineBasicMaterial({
        color: 0xf5f5f7,
        transparent: true,
        opacity: 0.14,
      });
      const stemLine = new THREE.Line(stemGeo, stemMat);
      scene.add(stemLine);

      cards.push({
        index: idx,
        group,
        hitProxy,
        pageMat,
        fizzGeo,
        fizzMat,
        beadMesh,
        beadMat,
        stemLine,
        stemPositions,
        stemMat,
        basePos: pose.pos.clone(),
        currentPos: pose.pos.clone(),
        spinePos: pose.spine.clone(),
        rotY: pose.rotY,
        rotX: pose.rotX,
        hoverWeight: 0,
        texture,
      });
    });

    // Pointer interaction: hover raycasting + smooth drag-to-orbit + click-to-fly
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    let hoverIdx: number | null = null;
    let pointerParallaxX = 0;
    let pointerParallaxY = 0;

    let pointerDown = false;
    let dragDistance = 0;
    let lastClientX = 0;
    let lastClientY = 0;
    let orbitYawTarget = 0;
    let orbitPitchTarget = 0;
    let orbitYaw = 0;
    let orbitPitch = 0;

    const dom = renderer.domElement;

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = dom.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerParallaxX = pointerNdc.x;
      pointerParallaxY = pointerNdc.y;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      dragDistance = 0;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      updateNdc(e.clientX, e.clientY);
      setIsDragging(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointerDown) {
        updateNdc(e.clientX, e.clientY);
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        dragDistance += Math.hypot(dx, dy);
        lastClientX = e.clientX;
        lastClientY = e.clientY;

        orbitYawTarget = Math.max(
          -0.55,
          Math.min(0.55, orbitYawTarget - dx * 0.0038)
        );
        orbitPitchTarget = Math.max(
          -0.28,
          Math.min(0.32, orbitPitchTarget + dy * 0.0028)
        );
      } else if (e.target === dom) {
        updateNdc(e.clientX, e.clientY);
      } else {
        pointerNdc.set(-99, -99);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      setIsDragging(false);
      updateNdc(e.clientX, e.clientY);

      if (dragDistance < 8) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.milestoneIndex as number;
          if (typeof hitIdx === "number") {
            goToMilestone(hitIdx, true);
          }
        }
      }
    };

    const onPointerLeave = () => {
      pointerDown = false;
      setIsDragging(false);
      pointerNdc.set(-99, -99);
      pointerParallaxX = 0;
      pointerParallaxY = 0;
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointerleave", onPointerLeave);

    const onResize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    const currentCamPos = initialGoal.pos.clone();
    const currentLookAt = initialGoal.lookAt.clone();
    const tempLookAt = new THREE.Vector3();
    const tempCamPos = new THREE.Vector3();
    const upAxis = new THREE.Vector3(0, 1, 0);
    let rafId = 0;

    const animate = () => {
      const t = clock.getElapsedTime();

      // Butter-smooth Apple spring-like interpolation
      smoothFloatRef.current +=
        (targetFloatRef.current - smoothFloatRef.current) *
        (reducedMotion ? 0.25 : 0.075);

      if (!pointerDown) {
        orbitYawTarget *= 0.93;
        orbitPitchTarget *= 0.93;
      }
      orbitYaw += (orbitYawTarget - orbitYaw) * 0.09;
      orbitPitch += (orbitPitchTarget - orbitPitch) * 0.09;

      // Hover detection against stable hit proxies
      if (!pointerDown && pointerNdc.x > -2) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        const nextHover =
          hits.length > 0
            ? (hits[0].object.userData.milestoneIndex as number)
            : null;
        if (nextHover !== hoverIdx) {
          hoverIdx = nextHover;
          setHoveredIndex(nextHover);
          dom.style.cursor = nextHover !== null ? "pointer" : "grab";
        }
      } else if (pointerDown) {
        dom.style.cursor = "grabbing";
      } else if (hoverIdx !== null) {
        hoverIdx = null;
        setHoveredIndex(null);
        dom.style.cursor = "grab";
      }

      const nearestActive = Math.round(smoothFloatRef.current);

      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        const dist = Math.abs(i - smoothFloatRef.current);
        const focusWeight = Math.max(0, 1 - dist * 0.78);
        const isHovered = hoverIdx === i;

        c.hoverWeight += ((isHovered ? 1 : 0) - c.hoverWeight) * 0.11;
        const hw = c.hoverWeight;

        // Calm, barely-perceptible zero-gravity poise
        const floatY = reducedMotion ? 0 : Math.sin(t * 0.85 + i * 0.85) * 0.045;
        const hoverLift = hw * 0.14;

        c.currentPos.set(
          c.basePos.x,
          c.basePos.y + floatY + hoverLift,
          c.basePos.z
        );

        c.group.position.copy(c.currentPos);
        c.group.rotation.y = c.rotY;
        c.group.rotation.x = c.rotX - 0.025 * hw;

        // Refined scale hierarchy: active card steps forward with quiet authority
        const targetScale = 0.9 + focusWeight * 0.14 + hw * 0.032;
        c.group.scale.setScalar(targetScale);

        // Depth-of-field luminance focus + live wind & fizzing particle-edge shader uniforms
        const luminance = Math.min(1, 0.46 + focusWeight * 0.54 + hw * 0.18);
        c.pageMat.uniforms.uTime.value = t;
        c.pageMat.uniforms.uLuminance.value = luminance;
        c.pageMat.uniforms.uFocus.value = focusWeight;
        c.pageMat.uniforms.uHover.value = hw;

        c.fizzMat.uniforms.uTime.value = t;
        c.fizzMat.uniforms.uFocus.value = focusWeight;
        c.fizzMat.uniforms.uHover.value = hw;

        // Spine bead & tether focus
        const beadScale = 0.78 + focusWeight * 0.52 + hw * 0.2;
        c.beadMesh.scale.setScalar(beadScale);
        c.beadMat.emissiveIntensity = 0.08 + focusWeight * 0.65;
        c.stemMat.opacity = 0.06 + focusWeight * 0.18 + hw * 0.08;

        c.stemPositions[0] = c.currentPos.x;
        c.stemPositions[1] = c.currentPos.y - (CARD_H * 0.42) * targetScale;
        c.stemPositions[2] = c.currentPos.z;
        c.stemPositions[3] = c.spinePos.x;
        c.stemPositions[4] = c.spinePos.y;
        c.stemPositions[5] = c.spinePos.z;
        c.stemLine.geometry.attributes.position.needsUpdate = true;
      }

      // Active precision ring tracks the active milestone bead
      const activeCard = cards[nearestActive] ?? cards[0];
      activeRing.position.lerp(activeCard.spinePos, 0.12);
      const ringPulse = 1 + Math.sin(t * 2.0) * 0.05;
      activeRing.scale.set(ringPulse, ringPulse, 1);

      // Studio accent light glides smoothly in front of active card for specular clearcoat sheen
      const activeOutX = Math.sin(activeCard.rotY);
      const activeOutZ = Math.cos(activeCard.rotY);
      activeAccentLight.position.lerp(
        new THREE.Vector3(
          activeCard.currentPos.x + activeOutX * 4.5 + pointerParallaxX * 1.4,
          activeCard.currentPos.y + 2.2 - pointerParallaxY * 0.9,
          activeCard.currentPos.z + activeOutZ * 4.5
        ),
        0.09
      );

      // Compute camera flight goal + subtle pointer parallax + drag-orbit
      const goal = getHelixCameraGoal(
        smoothFloatRef.current,
        TIMELINE_MILESTONES.length
      );

      const offset = goal.pos.clone().sub(goal.lookAt);
      const totalYaw = orbitYaw + (reducedMotion ? 0 : -pointerParallaxX * 0.1);
      const totalPitch =
        orbitPitch + (reducedMotion ? 0 : pointerParallaxY * 0.06);

      offset.applyAxisAngle(upAxis, totalYaw);
      offset.y += totalPitch * 2.8;

      tempCamPos.copy(goal.lookAt).add(offset);
      tempLookAt.copy(goal.lookAt);

      currentCamPos.lerp(tempCamPos, 0.08);
      currentLookAt.lerp(tempLookAt, 0.09);

      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookAt);

      if (!reducedMotion) {
        dust.rotation.y = Math.sin(t * 0.05) * 0.04;
        dust.position.y = Math.sin(t * 0.18) * 0.15;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);

      envRT.dispose();
      pmrem.dispose();
      pageGeo.dispose();
      hitProxyGeo.dispose();
      hitProxyMat.dispose();
      beadGeo.dispose();
      activeRingGeo.dispose();
      activeRingMat.dispose();
      spineTubeGeo.dispose();
      spineTubeMat.dispose();
      pGeo.dispose();
      pMat.dispose();

      cards.forEach((c) => {
        c.texture.dispose();
        c.pageMat.dispose();
        c.fizzGeo.dispose();
        c.fizzMat.dispose();
        c.beadMat.dispose();
        c.stemLine.geometry.dispose();
        c.stemMat.dispose();
      });

      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [goToMilestone]);

  const progressPct =
    (activeIndex / Math.max(1, TIMELINE_MILESTONES.length - 1)) * 100;

  return (
    <section
      ref={sectionRef}
      id="timeline-reel"
      className="relative z-10 flex h-[92vh] min-h-[700px] w-full flex-col justify-between overflow-hidden border-y border-white/10 bg-[#09090a] lg:h-screen"
    >
      {/* Serene Apple studio radial vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 72% 58% at 50% 42%, rgba(255, 245, 224, 0.055) 0%, rgba(16, 16, 18, 0.55) 54%, rgba(9, 9, 10, 0.98) 100%)",
        }}
      />

      {/* FULL-BLEED INTERACTIVE 3D HELIX CANVAS */}
      <div
        ref={canvasWrapRef}
        className={`absolute inset-0 z-10 ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        aria-label="Interactive 3D Helix Compton Magic Timeline from 1993 to 2026"
      />

      {/* TOP HUD: Minimal Apple-clean header */}
      <div className="pointer-events-none relative z-20 mx-auto w-full max-w-7xl px-6 pt-24 md:px-10 xl:pl-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="meta text-[10px] text-[#ede8dd]/55">
              INTERACTIVE ARCHIVE · 3D HELIX
            </span>
            <h2 className="font-display-caps mt-2 text-3xl text-[#f5f5f7] md:text-5xl">
              1993 <span className="text-gold-gradient">—</span> 2026
            </h2>
          </div>

          <div className="hidden flex-col items-end gap-2 md:flex">
            <span className="meta text-[9.5px] text-[#ede8dd]/45">
              SCROLL TO GLIDE · DRAG TO ORBIT · CLICK ANY CARD
            </span>
            {hoveredIndex !== null && hoveredIndex !== activeIndex && (
              <span className="meta rounded-full border border-white/15 bg-black/55 px-3.5 py-1 text-[9.5px] text-[#f5f5f7]/90 backdrop-blur-xl">
                JUMP TO {TIMELINE_MILESTONES[hoveredIndex].year} ·{" "}
                {TIMELINE_MILESTONES[hoveredIndex].title}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM HUD: Active Milestone Spotlight + 1993–2026 Interactive Year Rail */}
      <div className="pointer-events-none relative z-20 mx-auto w-full max-w-7xl px-6 pb-8 md:px-10 md:pb-12 xl:pl-16">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          {/* Active Milestone Inspector Card */}
          <div className="pointer-events-auto max-w-xl rounded-[26px] p-5 smoked-glass shadow-[0_24px_64px_rgba(0,0,0,0.65)] md:p-6">
            <div className="flex items-center justify-between gap-4">
              <span className="meta text-[9.5px] text-[#efaa1f]">
                {activeMilestone.eraTag} ·{" "}
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(TIMELINE_MILESTONES.length).padStart(2, "0")}
              </span>
              <span className="meta text-[9.5px] text-[#ede8dd]/50">
                {activeMilestone.stat}
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline gap-4">
              <span className="font-display-caps text-4xl text-gold-gradient md:text-5xl">
                {activeMilestone.year}
              </span>
              <h3 className="font-display-caps text-xl text-[#f5f5f7] md:text-2xl">
                {activeMilestone.title}
              </h3>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#ede8dd]/72 md:text-sm">
              {activeMilestone.note}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => onJumpToChapter(activeMilestone.chapterId)}
                className="group inline-flex items-center gap-2 rounded-full bg-[#f5f5f7] px-4 py-2 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-[#0c0c0b] uppercase transition-colors hover:bg-[#efaa1f]"
              >
                <span>READ FULL CHAPTER</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToMilestone(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="Previous milestone"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f5f5f7] transition-colors hover:border-white/35 hover:bg-white/12 disabled:opacity-30"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goToMilestone(activeIndex + 1)}
                  disabled={activeIndex === TIMELINE_MILESTONES.length - 1}
                  aria-label="Next milestone"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f5f5f7] transition-colors hover:border-white/35 hover:bg-white/12 disabled:opacity-30"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Interactive 1993–2026 Year Scrubber Rail */}
          <div className="pointer-events-auto w-full rounded-[22px] px-4 py-3.5 smoked-glass lg:w-auto lg:min-w-[460px]">
            <div className="relative mb-3 h-[2px] w-full overflow-hidden rounded-full bg-white/12">
              <div
                className="h-full origin-left bg-gradient-to-r from-[#9e6508] via-[#efaa1f] to-[#ffe082] transition-all duration-300"
                style={{ width: `${Math.max(4, progressPct)}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-1 overflow-x-auto">
              {TIMELINE_MILESTONES.map((m, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={`${m.year}-${idx}`}
                    type="button"
                    onClick={() => goToMilestone(idx)}
                    className={`group flex flex-col items-center rounded-xl px-2 py-1.5 transition-all duration-300 ${
                      isActive
                        ? "crystal-glider text-white"
                        : "text-[#ede8dd]/55 hover:bg-white/5 hover:text-[#f5f5f7]"
                    }`}
                  >
                    <span
                      className={`mb-1 h-1.5 w-1.5 rounded-full transition-all ${
                        isActive
                          ? "scale-125 bg-[#ffe082] shadow-[0_0_10px_#ffe082]"
                          : idx < activeIndex
                            ? "bg-[#efaa1f]/70"
                            : "bg-white/25 group-hover:bg-white/60"
                      }`}
                    />
                    <span className="font-mono text-[10px] tracking-[0.12em]">
                      {m.year}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

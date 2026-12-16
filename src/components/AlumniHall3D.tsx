"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  Box,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Play,
} from "lucide-react";
import type { NbaAlumniSpotlight, VideoItem } from "@/data/content";
import { sound } from "@/lib/sound";

interface AlumniHall3DProps {
  players: NbaAlumniSpotlight[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onWatchVideo?: (video: VideoItem) => void;
  viewMode: "3d" | "grid";
  onToggleViewMode: (mode: "3d" | "grid") => void;
}

function getResolvedFontFamily(varName: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  return raw ? `${raw}, ${fallback}` : fallback;
}

function getInitials(name: string): string {
  const words = name.replace(/\./g, "").split(" ").filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function getTierStamp(player: NbaAlumniSpotlight): string {
  if (player.draftPick && player.draftYear) {
    return `${player.draftPick} · ${player.draftYear}`;
  }
  return player.draftYear ? `NBA · ${player.draftYear}` : "NBA ALUMNI";
}

function createRoundedRectShape(
  width: number,
  height: number,
  radius: number
): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function createRoundedPlaneGeometry(
  width: number,
  height: number,
  radius: number,
  curveSegments = 28
): THREE.ShapeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const geo = new THREE.ShapeGeometry(shape, curveSegments);
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + width / 2) / width;
    uvs[i * 2 + 1] = (y + height / 2) / height;
  }

  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return geo;
}

function createRoundedRimGeometry(
  width: number,
  height: number,
  radius: number,
  tubeRadius = 0.0055
): THREE.TubeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const pts2d = shape.getSpacedPoints(140);
  const pts3d = pts2d.map((p) => new THREE.Vector3(p.x, p.y, 0));
  const curve = new THREE.CatmullRomCurve3(pts3d, true, "centripetal", 0.5);
  return new THREE.TubeGeometry(curve, 160, tubeRadius, 12, true);
}

/**
 * Architectural studio reflection environment: crisp overhead alabaster strip,
 * warm champagne key softbox, and cool platinum architectural rim panels.
 */
function createStudioEnvironment(
  renderer: THREE.WebGLRenderer
): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x050507);

  // Overhead museum gallery linear skylight
  const topStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 1.8),
    new THREE.MeshBasicMaterial({ color: 0xfff7e8, side: THREE.DoubleSide })
  );
  topStrip.position.set(0, 10, 2);
  topStrip.rotation.x = Math.PI / 2;
  envScene.add(topStrip);

  // Secondary rear warm-gold architectural rim bar
  const rearBar = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 0.9),
    new THREE.MeshBasicMaterial({ color: 0xecd095, side: THREE.DoubleSide })
  );
  rearBar.position.set(0, 5.2, -10);
  envScene.add(rearBar);

  // Left champagne-gold vertical studio softbox
  const leftPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 11),
    new THREE.MeshBasicMaterial({ color: 0xe3c58b, side: THREE.DoubleSide })
  );
  leftPanel.position.set(-11, 2.2, 4.5);
  leftPanel.rotation.y = Math.PI / 2.5;
  envScene.add(leftPanel);

  // Right cool platinum vertical fill panel for crisp beveled specular separation
  const rightPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 10),
    new THREE.MeshBasicMaterial({ color: 0xbac7da, side: THREE.DoubleSide })
  );
  rightPanel.position.set(11, 2.0, 5.5);
  rightPanel.rotation.y = -Math.PI / 2.5;
  envScene.add(rightPanel);

  // Dark basalt floor bounce
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26),
    new THREE.MeshBasicMaterial({ color: 0x121110, side: THREE.DoubleSide })
  );
  floorBounce.position.set(0, -6, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  const rt = pmrem.fromScene(envScene, 0.032);
  pmrem.dispose();
  return rt;
}

/**
 * Vertical fade alpha map so floor mirror reflections melt seamlessly into obsidian stone.
 */
function createReflectionAlphaMap(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.45, "rgba(255,255,255,0.06)");
    g.addColorStop(0.82, "rgba(255,255,255,0.34)");
    g.addColorStop(1, "rgba(255,255,255,0.72)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft vertical gradient texture for the subtle overhead volumetric spotlight cone.
 */
function createSpotlightBeamTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(245, 224, 175, 0.24)");
    g.addColorStop(0.42, "rgba(229, 195, 122, 0.09)");
    g.addColorStop(0.82, "rgba(216, 178, 104, 0.025)");
    g.addColorStop(1, "rgba(216, 178, 104, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Museum-mounted fine-art monolith texture:
 * Restraint & luxury — clean photography, minimal champagne keyline, zero trading-card clutter.
 */
function createPlayerMonolithTexture(
  player: NbaAlumniSpotlight,
  maxAnisotropy: number,
  sharedCrestImg?: HTMLImageElement
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1365;
  const ctx = canvas.getContext("2d");

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;

  let loadedImg: HTMLImageElement | undefined;
  let loadedCrest: HTMLImageElement | undefined = sharedCrestImg;

  const drawCard = (img?: HTMLImageElement, crest?: HTMLImageElement) => {
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    const displayFont = getResolvedFontFamily(
      "--font-display-face",
      '"Arial Black", system-ui, sans-serif'
    );
    const monoFont = getResolvedFontFamily(
      "--font-fragment",
      "ui-monospace, SFMono-Regular, Menlo, monospace"
    );

    ctx.clearRect(0, 0, W, H);

    // Honed obsidian exhibition base
    ctx.fillStyle = "#09090b";
    ctx.fillRect(0, 0, W, H);

    if (img && img.naturalWidth > 0) {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = W / H;

      let dw = W;
      let dh = H;
      let dx = 0;
      let dy = 0;

      if (imgRatio > boxRatio) {
        dh = H;
        dw = dh * imgRatio;
        dx = (W - dw) / 2;
        dy = 0;
      } else {
        dw = W;
        dh = dw / imgRatio;
        dx = 0;
        dy = Math.min(0, (H - dh) * 0.08);
      }

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    } else {
      // Engraved brushed-obsidian & champagne-brass commemorative museum plaque
      const bgGrad = ctx.createRadialGradient(
        W * 0.5,
        H * 0.36,
        30,
        W * 0.5,
        H * 0.45,
        W * 0.85
      );
      bgGrad.addColorStop(0, "#1c1914");
      bgGrad.addColorStop(0.5, "#101012");
      bgGrad.addColorStop(1, "#070709");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle vertical brushed-metal micro-grain
      ctx.fillStyle = "rgba(255, 245, 220, 0.015)";
      for (let x = 0; x < W; x += 6) {
        if (x % 12 === 0) ctx.fillRect(x, 0, 2, H);
      }

      const cx = W * 0.5;
      const cy = H * 0.42;

      // Soft warm champagne gallery halo
      const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 330);
      halo.addColorStop(0, "rgba(216, 178, 104, 0.22)");
      halo.addColorStop(0.5, "rgba(216, 178, 104, 0.06)");
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      // Architectural engraved medallion rings
      ctx.save();
      ctx.strokeStyle = "rgba(216, 178, 104, 0.32)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 205, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(216, 178, 104, 0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 238, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle Compton Magic crest watermark behind monogram
      if (crest && crest.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = 0.08;
        const csz = 340;
        ctx.drawImage(crest, cx - csz / 2, cy - csz / 2, csz, csz);
        ctx.restore();
      }

      // Sculptural champagne-foil monogram
      const initials = getInitials(player.name);
      const foilGrad = ctx.createLinearGradient(cx - 120, cy - 110, cx + 120, cy + 110);
      foilGrad.addColorStop(0, "rgba(248, 228, 178, 0.55)");
      foilGrad.addColorStop(0.5, "rgba(216, 178, 104, 0.28)");
      foilGrad.addColorStop(1, "rgba(245, 222, 165, 0.45)");

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `400 205px ${displayFont}`;
      ctx.fillStyle = foilGrad;
      ctx.fillText(initials, cx, cy + 12);

      // Quiet heritage stamp under medallion
      ctx.font = `400 18px ${monoFont}`;
      ctx.fillStyle = "rgba(216, 178, 104, 0.68)";
      ctx.fillText("COMPTON MAGIC · NBA ARCHIVE", cx, cy + 286);
      ctx.restore();
    }

    // Subtle cinema lens vignette
    const vignette = ctx.createRadialGradient(
      W * 0.5,
      H * 0.42,
      W * 0.3,
      W * 0.5,
      H * 0.5,
      W * 0.88
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(5, 5, 7, 0.52)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);

    // Whisper-soft top scrim for provenance stamp legibility
    const topScrim = ctx.createLinearGradient(0, 0, 0, H * 0.17);
    topScrim.addColorStop(0, "rgba(5, 5, 7, 0.65)");
    topScrim.addColorStop(1, "rgba(5, 5, 7, 0)");
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, H * 0.17);

    // Clean, compact bottom obsidian museum fade (lets portraits breathe)
    const bottomScrim = ctx.createLinearGradient(0, H * 0.63, 0, H);
    bottomScrim.addColorStop(0, "rgba(6, 6, 8, 0)");
    bottomScrim.addColorStop(0.5, "rgba(7, 7, 9, 0.78)");
    bottomScrim.addColorStop(0.84, "rgba(6, 6, 8, 0.96)");
    bottomScrim.addColorStop(1, "rgba(5, 5, 7, 0.99)");
    ctx.fillStyle = bottomScrim;
    ctx.fillRect(0, H * 0.63, W, H * 0.37);

    // Single whisper-thin champagne museum keyline (no clunky corner brackets)
    const pad = 28;
    ctx.strokeStyle = player.isDrafted
      ? "rgba(229, 195, 122, 0.28)"
      : "rgba(237, 232, 221, 0.16)";
    ctx.lineWidth = 1.25;
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

    // Top-right quiet provenance stamp ONLY
    const stamp = getTierStamp(player);
    ctx.font = `400 20px ${monoFont}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = player.isDrafted ? "#f0cf88" : "rgba(237, 232, 221, 0.78)";
    ctx.fillText(stamp, W - 56, 70);

    // Hairline gold rule above bottom name plate
    const ruleGrad = ctx.createLinearGradient(56, 0, W - 56, 0);
    ruleGrad.addColorStop(
      0,
      player.isDrafted ? "rgba(229, 195, 122, 0.58)" : "rgba(237, 232, 221, 0.32)"
    );
    ruleGrad.addColorStop(0.55, "rgba(216, 178, 104, 0.18)");
    ruleGrad.addColorStop(1, "rgba(216, 178, 104, 0)");
    ctx.strokeStyle = ruleGrad;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(56, H - 178);
    ctx.lineTo(W - 56, H - 178);
    ctx.stroke();

    // Sculptural Display Name — auto-fitted
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    const maxNameW = W - 112;
    const upperName = player.name.toUpperCase();
    let fontSize = 72;
    ctx.font = `400 ${fontSize}px ${displayFont}`;
    while (ctx.measureText(upperName).width > maxNameW && fontSize > 42) {
      fontSize -= 3;
      ctx.font = `400 ${fontSize}px ${displayFont}`;
    }
    ctx.fillStyle = "#f7f3ea";
    ctx.fillText(upperName, 56, H - 102);

    // Single quiet team provenance line underneath
    ctx.font = `400 18px ${monoFont}`;
    ctx.fillStyle = player.isDrafted ? "#e5c37a" : "rgba(237, 232, 221, 0.6)";
    let teamLine = player.team.toUpperCase();
    while (ctx.measureText(teamLine).width > maxNameW && teamLine.length > 12) {
      teamLine = teamLine.slice(0, -2) + "…";
    }
    ctx.fillText(teamLine, 56, H - 62);

    texture.needsUpdate = true;
  };

  drawCard(loadedImg, loadedCrest);

  if (player.image) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      loadedImg = img;
      drawCard(loadedImg, loadedCrest);
    };
    img.src = player.image;
  } else if (!loadedCrest) {
    const cImg = new Image();
    cImg.crossOrigin = "anonymous";
    cImg.onload = () => {
      loadedCrest = cImg;
      drawCard(loadedImg, loadedCrest);
    };
    cImg.src = "/images/brand/crest.png";
  }

  if (typeof document !== "undefined" && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      drawCard(loadedImg, loadedCrest);
    });
  }

  return texture;
}

/**
 * Engraved obsidian rear plaque shown when monoliths orbit behind center stage.
 */
function createMonolithBackTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 682;
  const ctx = canvas.getContext("2d");

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  const drawBack = (crestImg?: HTMLImageElement) => {
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0f0f12");
    bg.addColorStop(0.5, "#09090b");
    bg.addColorStop(1, "#11100e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(216, 178, 104, 0.2)";
    ctx.lineWidth = 1.25;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    if (crestImg && crestImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      const sz = 170;
      ctx.drawImage(crestImg, (W - sz) / 2, (H - sz) / 2 - 16, sz, sz);
      ctx.restore();
    }

    const monoFont = getResolvedFontFamily(
      "--font-fragment",
      "ui-monospace, SFMono-Regular, Menlo, monospace"
    );
    ctx.font = `400 12px ${monoFont}`;
    ctx.fillStyle = "rgba(216, 178, 104, 0.36)";
    ctx.textAlign = "center";
    ctx.fillText("COMPTON MAGIC · EST. 1993", W / 2, H - 56);

    texture.needsUpdate = true;
  };

  drawBack();
  const crest = new Image();
  crest.crossOrigin = "anonymous";
  crest.onload = () => drawBack(crest);
  crest.src = "/images/brand/crest.png";

  return texture;
}

/**
 * Honed basalt & inlaid champagne-brass gallery floor.
 */
function createGalleryFloorTexture(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const S = 1536;
  const C = S / 2;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = S;
  colorCanvas.height = S;
  const ctx = colorCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rctx = roughCanvas.getContext("2d");

  if (rctx) {
    rctx.fillStyle = "#464646";
    rctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 64; i++) {
      const x = (i / 64) * 512;
      rctx.fillStyle =
        i % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.045)";
      rctx.fillRect(x, 0, 8, 512);
    }
    const rGrad = rctx.createRadialGradient(256, 256, 24, 256, 256, 256);
    rGrad.addColorStop(0, "rgba(24,24,24,0.55)");
    rGrad.addColorStop(0.68, "rgba(75,75,75,0.25)");
    rGrad.addColorStop(1, "rgba(185,185,185,0.88)");
    rctx.fillStyle = rGrad;
    rctx.fillRect(0, 0, 512, 512);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;

  const drawFloor = (crestImg?: HTMLImageElement) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, S, S);

    const bg = ctx.createRadialGradient(C, C, 20, C, C, C);
    bg.addColorStop(0, "#151412");
    bg.addColorStop(0.38, "#0e0e10");
    bg.addColorStop(0.76, "#08080a");
    bg.addColorStop(1, "#050507");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S, S);

    // Fine honed basalt joints
    ctx.strokeStyle = "rgba(237, 232, 221, 0.022)";
    ctx.lineWidth = 1;
    for (let x = 0; x < S; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, S);
      ctx.stroke();
    }

    // Ultra-refined inlaid brass rotunda rings
    const rings = [
      { r: 195, alpha: 0.16, width: 1.25 },
      { r: 350, alpha: 0.28, width: 1.5 },
      { r: 358, alpha: 0.09, width: 1 },
      { r: 535, alpha: 0.14, width: 1.25 },
      { r: 675, alpha: 0.08, width: 1 },
    ];
    for (const ring of rings) {
      ctx.beginPath();
      ctx.arc(C, C, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(216, 178, 104, ${ring.alpha})`;
      ctx.lineWidth = ring.width;
      ctx.stroke();
    }

    // Subtle radial architectural ticks
    ctx.strokeStyle = "rgba(216, 178, 104, 0.06)";
    ctx.lineWidth = 1;
    for (let a = 0; a < 36; a++) {
      const rad = (a / 36) * Math.PI * 2;
      const inner = a % 3 === 0 ? 360 : 512;
      const outer = 670;
      ctx.beginPath();
      ctx.moveTo(C + Math.cos(rad) * inner, C + Math.sin(rad) * inner);
      ctx.lineTo(C + Math.cos(rad) * outer, C + Math.sin(rad) * outer);
      ctx.stroke();
    }

    if (crestImg && crestImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.14;
      const size = 220;
      ctx.drawImage(crestImg, C - size / 2, C - size / 2, size, size);
      ctx.restore();
    }

    map.needsUpdate = true;
  };

  drawFloor();

  const crest = new Image();
  crest.crossOrigin = "anonymous";
  crest.onload = () => drawFloor(crest);
  crest.src = "/images/brand/crest.png";

  return { map, roughnessMap };
}

function shortestAngleDiff(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function AlumniHall3D({
  players,
  activeIndex,
  onSelectIndex,
  onWatchVideo,
  viewMode,
  onToggleViewMode,
}: AlumniHall3DProps) {
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const railButtonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);

  const activeIndexRef = useRef(activeIndex);
  const inspectModeRef = useRef(inspectMode);
  inspectModeRef.current = inspectMode;

  const targetRotRef = useRef(0);
  const currentRotRef = useRef(0);
  const isDraggingRef = useRef(false);
  const hoverSyncingRef = useRef(false);
  const hoveredRef = useRef<number | null>(null);
  const onSelectRef = useRef(onSelectIndex);
  onSelectRef.current = onSelectIndex;

  const total = players.length;
  const stepAngle = (Math.PI * 2) / Math.max(1, total);

  const draftedCount = useMemo(
    () => players.filter((p) => p.isDrafted).length,
    [players]
  );

  const duplicateLastNames = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of players) {
      const parts = p.name.split(" ");
      const last = parts[parts.length - 1] ?? p.name;
      counts.set(last, (counts.get(last) ?? 0) + 1);
    }
    return new Set(
      [...counts.entries()].filter(([, c]) => c > 1).map(([k]) => k)
    );
  }, [players]);

  // Sync external activeIndex changes into rotunda target angle (shortest path)
  useEffect(() => {
    activeIndexRef.current = activeIndex;
    if (hoverSyncingRef.current) {
      hoverSyncingRef.current = false;
    } else {
      const desired = -activeIndex * stepAngle;
      const diff = shortestAngleDiff(targetRotRef.current, desired);
      targetRotRef.current += diff;
    }

    // Auto-center active player pill inside the horizontal index rail
    const btn = railButtonsRef.current[activeIndex];
    if (btn && btn.parentElement) {
      const parent = btn.parentElement;
      const targetLeft =
        btn.offsetLeft - parent.clientWidth / 2 + btn.clientWidth / 2;
      parent.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }
  }, [activeIndex, stepAngle]);

  const stepPlayer = useCallback(
    (delta: number) => {
      sound.playClick();
      const next = (activeIndexRef.current + delta + total) % total;
      onSelectIndex(next);
    },
    [onSelectIndex, total]
  );

  // Keyboard arrow navigation when in 3D view
  useEffect(() => {
    if (viewMode !== "3d") return;
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.key === "ArrowRight") stepPlayer(1);
      if (e.key === "ArrowLeft") stepPlayer(-1);
      if (e.key === "Escape" && inspectModeRef.current) {
        setInspectMode(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepPlayer, viewMode]);

  // Three.js Luxury Architectural Rotunda Scene
  useEffect(() => {
    if (viewMode !== "3d") return;
    const container = canvasWrapRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050507, 0.056);

    // Refined telephoto FOV for architectural gallery compression
    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 200);
    // Smaller, gallery-scale monolith pitch so 5–7 cards curve gracefully across the viewport
    const RING_RADIUS = Math.max(5.2, (total * 2.02) / (Math.PI * 2));
    const baseCamZ = width < 900 ? RING_RADIUS + 6.9 : RING_RADIUS + 5.75;
    camera.position.set(0, 0.14, baseCamZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    // Studio reflection environment
    const envRT = createStudioEnvironment(renderer);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.9;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Sculpted Museum Gallery Lighting
    const ambient = new THREE.AmbientLight(0xf2ede4, 0.3);
    scene.add(ambient);

    const gallerySpot = new THREE.SpotLight(
      0xfff2d9,
      38,
      22,
      Math.PI / 5.5,
      0.72,
      1.35
    );
    gallerySpot.position.set(0, 5.4, RING_RADIUS + 1.9);
    gallerySpot.target.position.set(0, 0.05, RING_RADIUS);
    scene.add(gallerySpot);
    scene.add(gallerySpot.target);

    const keyWarm = new THREE.DirectionalLight(0xedd19b, 1.3);
    keyWarm.position.set(-5.2, 4.2, RING_RADIUS + 5.5);
    scene.add(keyWarm);

    const coolRim = new THREE.DirectionalLight(0xaabed9, 0.9);
    coolRim.position.set(7.2, 2.2, RING_RADIUS + 3.0);
    scene.add(coolRim);

    // Ultra-subtle stationary volumetric spotlight beam over centerpiece monolith
    const beamTex = createSpotlightBeamTexture();
    const beamGeo = new THREE.CylinderGeometry(0.18, 1.4, 3.8, 36, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(0, 0.72, RING_RADIUS);
    scene.add(beamMesh);

    // Master Rotating Rotunda Group
    const rotundaGroup = new THREE.Group();
    scene.add(rotundaGroup);

    const FLOOR_Y = -1.24;

    // Polished Honed-Obsidian Museum Floor
    const { map: floorMap, roughnessMap: floorRoughMap } =
      createGalleryFloorTexture(maxAniso);
    const floorGeo = new THREE.CircleGeometry(
      Math.max(24, RING_RADIUS + 14),
      128
    );
    const floorMat = new THREE.MeshPhysicalMaterial({
      map: floorMap,
      roughnessMap: floorRoughMap,
      roughness: 0.28,
      metalness: 0.38,
      clearcoat: 0.92,
      clearcoatRoughness: 0.16,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = FLOOR_Y;
    rotundaGroup.add(floorMesh);

    // Whisper-thin Overhead Champagne-Brass Gallery Canopy Track
    const brassTrackMat = new THREE.MeshStandardMaterial({
      color: 0xd8b268,
      metalness: 0.96,
      roughness: 0.18,
      transparent: true,
      opacity: 0.34,
    });

    const canopyOuterGeo = new THREE.TorusGeometry(
      RING_RADIUS + 0.42,
      0.008,
      16,
      160
    );
    const canopyOuter = new THREE.Mesh(canopyOuterGeo, brassTrackMat);
    canopyOuter.rotation.x = Math.PI / 2;
    canopyOuter.position.y = 1.98;
    rotundaGroup.add(canopyOuter);

    const canopyInnerGeo = new THREE.TorusGeometry(
      RING_RADIUS - 0.42,
      0.005,
      12,
      160
    );
    const canopyInnerMat = new THREE.MeshStandardMaterial({
      color: 0xe8d0a0,
      metalness: 0.94,
      roughness: 0.2,
      transparent: true,
      opacity: 0.18,
    });
    const canopyInner = new THREE.Mesh(canopyInnerGeo, canopyInnerMat);
    canopyInner.rotation.x = Math.PI / 2;
    canopyInner.position.y = 2.12;
    rotundaGroup.add(canopyInner);

    // Sleeker, Smaller Museum Monolith Proportions (3:4 Gallery Fine-Art Scale)
    const CARD_W = 1.32;
    const CARD_H = 1.76;
    const CARD_R = 0.055;

    const frontGeo = createRoundedPlaneGeometry(CARD_W, CARD_H, CARD_R, 28);
    const backFaceGeo = createRoundedPlaneGeometry(
      CARD_W - 0.03,
      CARD_H - 0.03,
      CARD_R - 0.008,
      24
    );
    const rimGeo = createRoundedRimGeometry(
      CARD_W + 0.016,
      CARD_H + 0.016,
      CARD_R + 0.006,
      0.0055
    );
    const chassisShape = createRoundedRectShape(
      CARD_W + 0.026,
      CARD_H + 0.026,
      CARD_R + 0.008
    );
    const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
      depth: 0.056,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 4,
    });
    chassisGeo.center();

    // Recessed Flush Brass Floor Inlay Ring (replaces chunky cylinder pedestals)
    const floorInlayGeo = new THREE.RingGeometry(0.56, 0.578, 64);

    // Inverted Floor Mirror Reflection Plane
    const reflectionGeo = new THREE.PlaneGeometry(CARD_W, CARD_H * 0.62);
    const reflectionAlphaMap = createReflectionAlphaMap();

    const sharedBackTex = createMonolithBackTexture(maxAniso);
    const sharedBackFaceMat = new THREE.MeshStandardMaterial({
      map: sharedBackTex,
      roughness: 0.44,
      metalness: 0.34,
    });
    const sharedChassisMat = new THREE.MeshStandardMaterial({
      color: 0x0b0b0e,
      metalness: 0.78,
      roughness: 0.28,
    });

    interface MonolithEntry {
      group: THREE.Group;
      cardTiltGroup: THREE.Group;
      hitMesh: THREE.Mesh;
      frontMat: THREE.MeshPhysicalMaterial;
      rimMat: THREE.MeshStandardMaterial;
      inlayMat: THREE.MeshBasicMaterial;
      reflectionMat: THREE.MeshBasicMaterial;
      angle: number;
      baseY: number;
      index: number;
    }

    const monoliths: MonolithEntry[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const texturesToDispose: THREE.Texture[] = [
      floorMap,
      floorRoughMap,
      sharedBackTex,
      reflectionAlphaMap,
      beamTex,
    ];
    const perCardMaterials: THREE.Material[] = [];

    players.forEach((player, i) => {
      const angle = i * stepAngle;
      const x = Math.sin(angle) * RING_RADIUS;
      const z = Math.cos(angle) * RING_RADIUS;

      const stationGroup = new THREE.Group();
      const baseY = 0.06;
      stationGroup.position.set(x, 0, z);
      stationGroup.rotation.y = angle;
      rotundaGroup.add(stationGroup);

      // Flush recessed champagne-brass floor light-well ring
      const inlayMat = new THREE.MeshBasicMaterial({
        color: player.isDrafted ? 0xd8b268 : 0x9c968a,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      });
      perCardMaterials.push(inlayMat);

      const inlayMesh = new THREE.Mesh(floorInlayGeo, inlayMat);
      inlayMesh.rotation.x = -Math.PI / 2;
      inlayMesh.position.set(0, FLOOR_Y + 0.004, 0);
      stationGroup.add(inlayMesh);

      // Floating monolith pivot (for subtle levitation & cursor specular tilt)
      const cardTiltGroup = new THREE.Group();
      cardTiltGroup.position.set(0, baseY, 0);
      stationGroup.add(cardTiltGroup);

      // Slim anodized obsidian architectural chassis
      const chassisMesh = new THREE.Mesh(chassisGeo, sharedChassisMat);
      chassisMesh.position.z = -0.033;
      cardTiltGroup.add(chassisMesh);

      // Engraved rear plaque
      const backFaceMesh = new THREE.Mesh(backFaceGeo, sharedBackFaceMat);
      backFaceMesh.rotation.y = Math.PI;
      backFaceMesh.position.z = -0.072;
      cardTiltGroup.add(backFaceMesh);

      // Front portrait behind optical museum clearcoat
      const cardTex = createPlayerMonolithTexture(player, maxAniso);
      texturesToDispose.push(cardTex);

      const frontMat = new THREE.MeshPhysicalMaterial({
        map: cardTex,
        roughness: 0.18,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        reflectivity: 0.95,
        color: new THREE.Color(0xffffff),
      });
      perCardMaterials.push(frontMat);

      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      frontMesh.position.z = 0.009;
      frontMesh.userData.playerIndex = i;
      cardTiltGroup.add(frontMesh);
      hitMeshes.push(frontMesh);

      // Razor-slim machined champagne-brass or brushed-platinum bezel
      const rimMat = new THREE.MeshStandardMaterial({
        color: player.isDrafted ? 0xe0c182 : 0xa59f94,
        emissive: new THREE.Color(player.isDrafted ? 0xd8b268 : 0xbdb6a8),
        emissiveIntensity: 0.03,
        metalness: 0.97,
        roughness: 0.16,
      });
      perCardMaterials.push(rimMat);

      const rimMesh = new THREE.Mesh(rimGeo, rimMat);
      rimMesh.position.z = 0.01;
      cardTiltGroup.add(rimMesh);

      // Subtle mirror reflection beneath each monolith on the polished basalt floor
      const reflectionMat = new THREE.MeshBasicMaterial({
        map: cardTex,
        alphaMap: reflectionAlphaMap,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      });
      perCardMaterials.push(reflectionMat);

      const reflectionMesh = new THREE.Mesh(reflectionGeo, reflectionMat);
      reflectionMesh.scale.y = -1;
      reflectionMesh.position.set(0, FLOOR_Y - 0.56, 0.01);
      // Clip cleanly below floor level by offsetting vertically right under card bottom
      reflectionMesh.position.y = -CARD_H * 0.84 - 0.12;
      stationGroup.add(reflectionMesh);

      monoliths.push({
        group: stationGroup,
        cardTiltGroup,
        hitMesh: frontMesh,
        frontMat,
        rimMat,
        inlayMat,
        reflectionMat,
        angle,
        baseY,
        index: i,
      });
    });

    // Ultra-fine ambient gold dust motes
    const dustCount = 140;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const r = Math.max(2.6, RING_RADIUS - 4.5) + Math.random() * 10;
      const a = Math.random() * Math.PI * 2;
      dustPositions[i * 3] = Math.cos(a) * r;
      dustPositions[i * 3 + 1] = -1.0 + Math.random() * 4.2;
      dustPositions[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xebd4a0,
      size: 0.02,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Initialize rotation directly to current activeIndex
    currentRotRef.current = -activeIndexRef.current * stepAngle;
    targetRotRef.current = currentRotRef.current;

    // Weighted Pointer Drag, Inertia & Raycast Selection
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDown = false;
    let pointerInside = false;
    let wasHoverDrifting = false;
    let lastPointerX = 0;
    let dragVelocity = 0;
    let totalDragPx = 0;
    let mouseNormX = 0;
    let mouseNormY = 0;

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      lastPointerX = e.clientX;
      dragVelocity = 0;
      totalDragPx = 0;
      isDraggingRef.current = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseNormX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseNormY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (pointerDown) {
        const dx = e.clientX - lastPointerX;
        lastPointerX = e.clientX;
        totalDragPx += Math.abs(dx);
        dragVelocity = dx * 0.0044 * (6.2 / RING_RADIUS);

        if (totalDragPx > 6 && !isDraggingRef.current) {
          isDraggingRef.current = true;
          setIsDragging(true);
        }

        targetRotRef.current += dragVelocity;
        return;
      }

      // Hover raycast
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const hitIdx =
        hits.length > 0 ? (hits[0].object.userData.playerIndex as number) : null;

      if (hitIdx !== hoveredRef.current) {
        hoveredRef.current = hitIdx;
        setHoveredIndex(hitIdx);
      }
    };

    const snapToNearest = () => {
      const projected = targetRotRef.current + dragVelocity * 5;
      const rawIndex = Math.round(-projected / stepAngle);
      const snappedIndex = ((rawIndex % total) + total) % total;
      onSelectRef.current(snappedIndex);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;

      if (totalDragPx < 8) {
        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.playerIndex as number;
          sound.playClick();
          if (idx === activeIndexRef.current) {
            setInspectMode((v) => !v);
          } else {
            onSelectRef.current(idx);
          }
        }
      } else {
        snapToNearest();
      }

      isDraggingRef.current = false;
      setIsDragging(false);
    };

    const onPointerEnter = () => {
      pointerInside = true;
    };

    const onPointerLeave = () => {
      pointerInside = false;
      if (pointerDown) {
        pointerDown = false;
        snapToNearest();
      }
      isDraggingRef.current = false;
      setIsDragging(false);
      hoveredRef.current = null;
      setHoveredIndex(null);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerenter", onPointerEnter);
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointerleave", onPointerLeave);

    const onResize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || 500;
      if (nw <= 0 || nh <= 0) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let prevT = 0;
    let rafId = 0;

    const animate = () => {
      const t = clock.getElapsedTime();
      const dt = Math.min(0.05, Math.max(0.001, t - prevT));
      prevT = t;

      // Gentle mouse-position rotation: hover left → front moves right, hover right → front moves left
      const isInspect = inspectModeRef.current;
      let hoverSpin = 0;
      if (pointerInside && !pointerDown && !isInspect && !reducedMotion) {
        const absX = Math.min(1, Math.abs(mouseNormX));
        const deadZone = 0.2;
        if (absX > deadZone) {
          const tEdge = (absX - deadZone) / (1 - deadZone);
          const eased = Math.pow(tEdge, 1.6);
          const maxHoverSpeed = 0.44; // smooth, responsive architectural glide (rad/sec)
          hoverSpin = -Math.sign(mouseNormX) * eased * maxHoverSpeed;
        }
      }

      if (Math.abs(hoverSpin) > 0.0001) {
        wasHoverDrifting = true;
        targetRotRef.current += hoverSpin * dt;
        const rawIdx = Math.round(-currentRotRef.current / stepAngle);
        const nearestIdx = ((rawIdx % total) + total) % total;
        if (nearestIdx !== activeIndexRef.current) {
          hoverSyncingRef.current = true;
          activeIndexRef.current = nearestIdx;
          onSelectRef.current(nearestIdx);
        }
      } else if (wasHoverDrifting) {
        wasHoverDrifting = false;
        const desired = -activeIndexRef.current * stepAngle;
        const diff = shortestAngleDiff(targetRotRef.current, desired);
        targetRotRef.current += diff;
      }

      // Heavy, architectural damped rotation
      currentRotRef.current +=
        (targetRotRef.current - currentRotRef.current) * 0.068;
      rotundaGroup.rotation.y = currentRotRef.current;

      // Smooth camera framing + close-up inspect push-in
      const isCompact = (container.clientWidth || window.innerWidth) < 900;
      const desiredCamZ = isInspect
        ? RING_RADIUS + (isCompact ? 4.3 : 3.55)
        : isCompact
          ? RING_RADIUS + 6.9
          : RING_RADIUS + 5.75;

      const targetCamX = reducedMotion
        ? 0
        : mouseNormX * (isInspect ? 0.16 : 0.28);
      const targetCamY = reducedMotion
        ? isInspect
          ? 0.12
          : 0.14
        : (isInspect ? 0.12 : 0.14) - mouseNormY * 0.09;

      camera.position.x += (targetCamX - camera.position.x) * 0.05;
      camera.position.y += (targetCamY - camera.position.y) * 0.05;
      camera.position.z += (desiredCamZ - camera.position.z) * 0.06;
      camera.lookAt(0, isInspect ? 0.1 : -0.02, RING_RADIUS - 1.2);

      // Per-monolith depth-aware luminance, cursor specular tilt & floor reflections
      const actIdx = activeIndexRef.current;
      const hovIdx = hoveredRef.current;

      for (const m of monoliths) {
        const isActive = m.index === actIdx;
        const isHovered = m.index === hovIdx;

        // World facing cosine: +1 at dead center front, -1 at far rear
        const frontness = Math.cos(m.angle + currentRotRef.current);

        const floatOffset = reducedMotion
          ? 0
          : Math.sin(t * 0.8 + m.index * 0.75) * 0.016;
        const targetY =
          m.baseY + (isActive ? 0.09 : isHovered ? 0.05 : 0) + floatOffset;
        m.cardTiltGroup.position.y +=
          (targetY - m.cardTiltGroup.position.y) * 0.08;

        const targetScale = isActive ? 1.055 : isHovered ? 1.015 : 0.94;
        m.cardTiltGroup.scale.x +=
          (targetScale - m.cardTiltGroup.scale.x) * 0.08;
        m.cardTiltGroup.scale.y +=
          (targetScale - m.cardTiltGroup.scale.y) * 0.08;

        // Subtle cursor-driven specular tilt on the centerpiece monolith
        const tiltX =
          isActive && !reducedMotion && !isDraggingRef.current
            ? mouseNormY * 0.05
            : 0;
        const tiltY =
          isActive && !reducedMotion && !isDraggingRef.current
            ? mouseNormX * 0.065
            : 0;
        m.cardTiltGroup.rotation.x +=
          (tiltX - m.cardTiltGroup.rotation.x) * 0.07;
        m.cardTiltGroup.rotation.y +=
          (tiltY - m.cardTiltGroup.rotation.y) * 0.07;

        // Atmospheric depth-of-field luminance falloff around the monolith arc
        const depthLum = Math.max(0.11, Math.min(0.62, (frontness + 0.35) * 0.48));
        const targetLum = isActive ? 1.0 : isHovered ? 0.88 : depthLum;
        const curLum = m.frontMat.color.r;
        const nextLum = curLum + (targetLum - curLum) * 0.08;
        m.frontMat.color.setRGB(nextLum, nextLum, nextLum);

        // Quiet brushed-brass rim highlight
        const targetEmissive = isActive ? 0.28 : isHovered ? 0.14 : 0.015;
        m.rimMat.emissiveIntensity +=
          (targetEmissive - m.rimMat.emissiveIntensity) * 0.08;

        // Flush floor brass inlay ring glow
        const targetInlay = isActive
          ? 0.52
          : isHovered
            ? 0.24
            : Math.max(0.03, frontness * 0.12);
        m.inlayMat.opacity += (targetInlay - m.inlayMat.opacity) * 0.08;

        // Mirror floor reflection fades softly toward back of rotunda
        const targetRefl = isActive
          ? 0.22
          : Math.max(0.02, frontness * 0.13);
        m.reflectionMat.opacity +=
          (targetRefl - m.reflectionMat.opacity) * 0.08;
      }

      if (!reducedMotion) {
        dustPoints.rotation.y = t * 0.012;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      domEl.removeEventListener("pointerenter", onPointerEnter);
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      domEl.removeEventListener("pointerleave", onPointerLeave);
      resizeObserver.disconnect();
      window.removeEventListener("resize", onResize);

      frontGeo.dispose();
      backFaceGeo.dispose();
      rimGeo.dispose();
      chassisGeo.dispose();
      floorInlayGeo.dispose();
      reflectionGeo.dispose();
      beamGeo.dispose();
      beamMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      canopyOuterGeo.dispose();
      canopyInnerGeo.dispose();
      brassTrackMat.dispose();
      canopyInnerMat.dispose();
      sharedBackFaceMat.dispose();
      sharedChassisMat.dispose();
      perCardMaterials.forEach((mat) => mat.dispose());
      dustGeo.dispose();
      dustMat.dispose();
      texturesToDispose.forEach((tex) => tex.dispose());
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [players, stepAngle, total, viewMode]);

  const activePlayer = players[activeIndex] ?? players[0];

  return (
    <section
      id="nba-rotunda"
      className="relative z-10 flex min-h-screen w-full flex-col overflow-hidden border-b border-white/[0.07] bg-[#050507]"
    >
      {/* Architectural dark studio ambient bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 62% 46% at 50% 42%, rgba(216, 178, 104, 0.06) 0%, rgba(10, 10, 12, 0.8) 56%, rgba(5, 5, 7, 1) 100%)",
        }}
      />

      {/* ZONE 1: TOP GALLERY HEADER — QUIET LUXURY MUSEUM LOCKUP */}
      <div className="relative z-20 mx-auto w-full max-w-7xl shrink-0 px-6 pt-24 pb-3 md:px-10 md:pt-28 md:pb-4">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8b268]/20 pb-4">
          <div>
            <p className="meta text-[9.5px] tracking-[0.24em] text-[#d8b268]/90">
              OFFICIAL NBA ALUMNI HALL · {players.length} NBA ALUMNI ·{" "}
              {draftedCount} DRAFTED
            </p>
            <div className="mt-2 flex items-center gap-5">
              <h1 className="font-display-caps text-2xl tracking-[0.02em] text-[#f7f3ea] sm:text-3xl md:text-[2.35rem]">
                ALUMNI <span className="text-[#e5c37a]">HALL</span>
              </h1>
              <span aria-hidden="true" className="h-6 w-px bg-[#d8b268]/30" />
              <img
                src="/images/brand/nba-logo.png"
                alt="NBA"
                className="h-7 w-auto shrink-0 object-contain drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:h-8"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {viewMode === "3d" && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setInspectMode((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[10px] tracking-[0.16em] uppercase backdrop-blur-xl transition-all ${
                  inspectMode
                    ? "border-[#d8b268]/70 bg-[#d8b268]/18 text-[#f5dfa9] shadow-[0_0_24px_rgba(216,178,104,0.18)]"
                    : "border-white/12 bg-white/[0.03] text-[#ede8dd]/75 hover:border-[#d8b268]/40 hover:text-white"
                }`}
              >
                {inspectMode ? (
                  <>
                    <Minimize2 className="h-3 w-3" />
                    <span>GALLERY VIEW</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="h-3 w-3" />
                    <span>INSPECT</span>
                  </>
                )}
              </button>
            )}

            {/* 3D GALLERY / ARCHIVE GRID SWITCHER */}
            <div className="inline-flex items-center gap-0.5 rounded-full border border-white/12 bg-[#0a0a0d]/90 p-1 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onToggleViewMode("3d");
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.15em] uppercase transition-all ${
                  viewMode === "3d"
                    ? "bg-[#f5f1e8] text-[#09090b] shadow-sm"
                    : "text-[#ede8dd]/60 hover:text-white"
                }`}
              >
                <Box className="h-3 w-3" />
                <span>3D HALL</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setInspectMode(false);
                  onToggleViewMode("grid");
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.15em] uppercase transition-all ${
                  viewMode === "grid"
                    ? "bg-[#f5f1e8] text-[#09090b] shadow-sm"
                    : "text-[#ede8dd]/60 hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3 w-3" />
                <span>ARCHIVE</span>
              </button>
            </div>
          </div>
        </div>

        {/* Subtle interactive status whisper */}
        {viewMode === "3d" && (
          <div className="mt-2.5 flex items-center justify-between">
            <span className="meta text-[9px] tracking-[0.22em] text-[#ede8dd]/42">
              HOVER TO ORBIT · CLICK CENTERPIECE TO INSPECT · ARROW KEYS
            </span>
            {hoveredIndex !== null && hoveredIndex !== activeIndex ? (
              <span className="meta text-[9.5px] tracking-[0.18em] text-[#e5c37a]">
                FOCUS → {players[hoveredIndex].name}
              </span>
            ) : (
              <span className="meta hidden text-[9px] tracking-[0.2em] text-[#d8b268]/65 sm:inline">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(players.length).padStart(2, "0")} · NBA ALUMNI PIPELINE
              </span>
            )}
          </div>
        )}
      </div>

      {/* ZONE 2: DEDICATED 3D ROTUNDA STAGE */}
      {viewMode === "3d" && (
        <div className="relative z-10 min-h-[430px] w-full flex-1 sm:min-h-[490px] lg:min-h-[520px]">
          <div
            ref={canvasWrapRef}
            className={`absolute inset-0 touch-pan-y ${
              isDragging
                ? "cursor-grabbing"
                : hoveredIndex !== null
                  ? "cursor-pointer"
                  : "cursor-grab"
            }`}
            aria-label="Interactive 3D NBA Alumni Hall Gallery"
          />

          {/* Soft feathered studio edge vignettes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-[#050507] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-[#050507] to-transparent"
          />

          {/* Floating gallery edge navigation controls */}
          <button
            type="button"
            onClick={() => stepPlayer(-1)}
            aria-label="Previous alum"
            className="absolute top-1/2 left-4 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-[#09090c]/65 text-[#ede8dd]/70 backdrop-blur-xl transition-all duration-300 hover:border-[#d8b268]/60 hover:bg-[#0c0c10]/90 hover:text-[#f5dfa9] md:inline-flex lg:left-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => stepPlayer(1)}
            aria-label="Next alum"
            className="absolute top-1/2 right-4 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-[#09090c]/65 text-[#ede8dd]/70 backdrop-blur-xl transition-all duration-300 hover:border-[#d8b268]/60 hover:bg-[#0c0c10]/90 hover:text-[#f5dfa9] md:inline-flex lg:right-8"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ARCHIVE GRID VIEW */}
      {viewMode === "grid" && (
        <div className="relative z-20 mx-auto w-full max-w-7xl flex-1 px-6 py-10 md:px-10">
          <div className="mb-7 flex items-center justify-between">
            <p className="meta text-[10px] tracking-[0.22em] text-[#ede8dd]/55">
              NBA ALUMNI EXHIBITION · {players.length} ALUMNI
            </p>
            <span className="meta text-[9.5px] tracking-[0.18em] text-[#d8b268]/85">
              SELECT ANY PORTRAIT TO ENTER 3D HALL
            </span>
          </div>

          <div className="dim-gallery grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {players.map((player, idx) => (
              <button
                key={player.slug}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSelectIndex(idx);
                  onToggleViewMode("3d");
                }}
                className="dim-item group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b0b0e] text-left shadow-[0_20px_50px_rgba(0,0,0,0.55)] transition-all duration-500 hover:-translate-y-1 hover:border-[#d8b268]/45"
              >
                <div className="relative aspect-[3/4] w-full shrink-0 overflow-hidden bg-[#08080a]">
                  {player.image ? (
                    <img
                      src={player.image}
                      alt={`${player.name} — Compton Magic NBA Alumni`}
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                  ) : (
                    <div className="relative flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_42%,rgba(216,178,104,0.16),rgba(10,10,12,0.96)_65%)] p-6">
                      <img
                        src="/images/brand/crest.png"
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute h-32 w-32 object-contain opacity-[0.07]"
                      />
                      <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-[#d8b268]/30 bg-black/25">
                        <span className="font-display-caps text-4xl text-[#e5c37a]/65">
                          {getInitials(player.name)}
                        </span>
                      </div>
                      <span className="meta mt-4 text-[8px] tracking-[0.22em] text-[#d8b268]/60">
                        NBA ARCHIVE PLAQUE
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0e] via-transparent to-black/30 opacity-85" />
                  <span className="meta absolute top-3.5 left-3.5 text-[9px] text-[#ede8dd]/70">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`meta absolute top-3.5 right-3.5 rounded-full border px-2.5 py-0.5 text-[8.5px] tracking-[0.16em] backdrop-blur-md ${
                      player.isDrafted
                        ? "border-[#d8b268]/40 bg-black/60 text-[#f0cf88]"
                        : "border-white/15 bg-black/55 text-[#ede8dd]/80"
                    }`}
                  >
                    {getTierStamp(player)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col border-t border-[#d8b268]/15 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="meta truncate text-[9px] tracking-[0.18em] text-[#d8b268]">
                      {player.team}
                    </p>
                    <span className="meta shrink-0 text-[8.5px] tracking-[0.16em] text-[#ede8dd]/40">
                      {player.college}
                    </span>
                  </div>
                  <h2 className="font-display-caps mt-1.5 text-lg text-[#f7f3ea] md:text-xl">
                    {player.name}
                  </h2>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#ede8dd]/55">
                    {player.accolade}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ZONE 3: SLEEK ARCHITECTURAL EXHIBITION DOSSIER (3D MODE) */}
      {viewMode === "3d" && activePlayer && (
        <div className="relative z-20 mx-auto w-full max-w-7xl shrink-0 px-6 pt-1 pb-7 md:px-10 md:pb-9">
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0a0a0d]/92 backdrop-blur-2xl shadow-[0_28px_90px_rgba(0,0,0,0.85)]">
            {/* Champagne-gold top shimmer hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(216,178,104,0.45) 28%, rgba(245,223,169,0.75) 50%, rgba(216,178,104,0.45) 72%, transparent 100%)",
              }}
            />

            {/* Upper Exhibition Dossier Strip (fixed shape across all players) */}
            <div className="grid items-center gap-4 px-6 py-4 lg:h-[132px] lg:grid-cols-12 lg:gap-7 lg:px-8 lg:py-5">
              {/* Identity & Provenance */}
              <div className="min-w-0 lg:col-span-4">
                <div className="flex items-center gap-2.5 overflow-hidden whitespace-nowrap">
                  <span className="meta shrink-0 text-[9.5px] tracking-[0.22em] text-[#e5c37a]">
                    {activePlayer.draftBadge}
                  </span>
                  <span className="h-3 w-px shrink-0 bg-white/15" />
                  <span className="meta truncate text-[9.5px] tracking-[0.18em] text-[#ede8dd]/50">
                    {activePlayer.college} → NBA
                  </span>
                </div>
                <h2 className="font-display-caps mt-1.5 truncate text-2xl tracking-[0.015em] text-[#f7f3ea] md:text-[1.85rem]">
                  {activePlayer.name}
                </h2>
                <p className="meta mt-1 truncate text-[9.5px] tracking-[0.2em] text-[#ede8dd]/55">
                  {activePlayer.team}
                </p>
              </div>

              {/* Editorial Note & Accolade */}
              <div className="min-w-0 border-[#d8b268]/15 lg:col-span-5 lg:border-l lg:pl-7">
                <p className="line-clamp-3 min-h-[3.75rem] text-xs leading-relaxed text-[#ede8dd]/78 md:text-[13px]">
                  {activePlayer.note}
                </p>
                <p className="meta mt-2 truncate text-[9px] tracking-[0.18em] text-[#d8b268]/75">
                  {activePlayer.accolade}
                </p>
              </div>

              {/* Actions & Stepping */}
              <div className="flex items-center justify-between gap-3 lg:col-span-3 lg:justify-end">
                {activePlayer.video && onWatchVideo ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onWatchVideo(activePlayer.video!);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-[#d8b268]/55 bg-[#d8b268]/14 px-4 py-2 font-mono text-[9.5px] tracking-[0.16em] text-[#f5dfa9] uppercase transition-all hover:bg-[#d8b268] hover:text-[#09090b]"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>DRAFT FILM</span>
                  </button>
                ) : (
                  <span className="meta hidden text-[9.5px] tracking-[0.2em] text-[#ede8dd]/40 xl:inline">
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(players.length).padStart(2, "0")}
                  </span>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepPlayer(-1)}
                    aria-label="Previous alum"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-[#f5f1e8] transition-colors hover:border-[#d8b268]/60 hover:text-[#f5dfa9]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepPlayer(1)}
                    aria-label="Next alum"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-[#f5f1e8] transition-colors hover:border-[#d8b268]/60 hover:text-[#f5dfa9]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Lower Swiss-Catalog Auto-Centering Index Rail */}
            <div className="border-t border-white/[0.07] bg-black/25 px-4 py-2.5 lg:px-6">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {players.map((p, idx) => {
                  const isActive = idx === activeIndex;
                  const parts = p.name.split(" ");
                  const rawLast = parts[parts.length - 1] ?? p.name;
                  const baseLast =
                    rawLast === "JR." && parts.length >= 2
                      ? `${parts[parts.length - 2]} JR.`
                      : rawLast;
                  const lastName =
                    duplicateLastNames.has(rawLast) && parts.length >= 2
                      ? `${parts[0][0]}. ${baseLast}`
                      : baseLast;
                  return (
                    <button
                      key={p.slug}
                      ref={(el) => {
                        railButtonsRef.current[idx] = el;
                      }}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onSelectIndex(idx);
                      }}
                      className={`group relative flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 transition-all duration-300 ${
                        isActive
                          ? "border border-[#d8b268]/40 bg-[#d8b268]/[0.12] text-[#f7f3ea]"
                          : "border border-transparent text-[#ede8dd]/45 hover:bg-white/[0.03] hover:text-[#ede8dd]/85"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-all ${
                          isActive
                            ? p.isDrafted
                              ? "bg-[#f0cf88] shadow-[0_0_10px_#f0cf88]"
                              : "bg-[#f5f1e8] shadow-[0_0_8px_rgba(245,241,232,0.7)]"
                            : p.isDrafted
                              ? "bg-[#d8b268]/45 group-hover:bg-[#d8b268]/85"
                              : "bg-[#ede8dd]/25 group-hover:bg-[#ede8dd]/60"
                        }`}
                      />
                      {p.draftPick ? (
                        <span
                          className={`font-mono text-[8.5px] tracking-[0.14em] ${
                            isActive ? "text-[#e5c37a]" : "text-[#d8b268]/55"
                          }`}
                        >
                          {p.draftPick}
                        </span>
                      ) : (
                        <span
                          className={`font-mono text-[8px] tracking-[0.14em] ${
                            isActive ? "text-[#ede8dd]/75" : "text-[#ede8dd]/35"
                          }`}
                        >
                          NBA
                        </span>
                      )}
                      <span className="font-mono text-[9.5px] tracking-[0.14em] uppercase">
                        {lastName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

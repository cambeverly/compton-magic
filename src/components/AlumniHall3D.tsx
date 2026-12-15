"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
  tubeRadius = 0.0085
): THREE.TubeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const pts2d = shape.getSpacedPoints(140);
  const pts3d = pts2d.map((p) => new THREE.Vector3(p.x, p.y, 0));
  const curve = new THREE.CatmullRomCurve3(pts3d, true, "centripetal", 0.5);
  return new THREE.TubeGeometry(curve, 160, tubeRadius, 12, true);
}

/**
 * Custom luxury studio lighting environment for crisp, editorial specular
 * reflections on brushed champagne brass and optical glass (no colorful boxes).
 */
function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x060608);

  // Overhead elongated warm alabaster softbox strip
  const topStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 2.2),
    new THREE.MeshBasicMaterial({ color: 0xfff8eb, side: THREE.DoubleSide })
  );
  topStrip.position.set(0, 9.5, 2);
  topStrip.rotation.x = Math.PI / 2;
  envScene.add(topStrip);

  // Secondary rear rim light bar
  const rearBar = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 1.1),
    new THREE.MeshBasicMaterial({ color: 0xf0d295, side: THREE.DoubleSide })
  );
  rearBar.position.set(0, 5.5, -10);
  envScene.add(rearBar);

  // Left champagne-gold key softbox
  const leftPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 10),
    new THREE.MeshBasicMaterial({ color: 0xdfc084, side: THREE.DoubleSide })
  );
  leftPanel.position.set(-11, 2.5, 4);
  leftPanel.rotation.y = Math.PI / 2.6;
  envScene.add(leftPanel);

  // Right cool platinum fill panel for high-contrast architectural edge separation
  const rightPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 9),
    new THREE.MeshBasicMaterial({ color: 0xb7c4d8, side: THREE.DoubleSide })
  );
  rightPanel.position.set(11, 2, 5);
  rightPanel.rotation.y = -Math.PI / 2.6;
  envScene.add(rightPanel);

  // Subtle warm floor bounce
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: 0x161412, side: THREE.DoubleSide })
  );
  floorBounce.position.set(0, -6, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt;
}

function createPlayerMonolithTexture(
  player: NbaAlumniSpotlight,
  index: number,
  total: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1440;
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

    const displayFont = getResolvedFontFamily(
      "--font-display-face",
      '"Arial Black", system-ui, sans-serif'
    );
    const monoFont = getResolvedFontFamily(
      "--font-fragment",
      "ui-monospace, SFMono-Regular, Menlo, monospace"
    );

    ctx.clearRect(0, 0, W, H);

    // Rich gallery obsidian base
    ctx.fillStyle = "#0b0b0d";
    ctx.fillRect(0, 0, W, H);

    const studioGrad = ctx.createRadialGradient(
      W * 0.5,
      H * 0.3,
      40,
      W * 0.5,
      H * 0.45,
      W * 0.9
    );
    studioGrad.addColorStop(0, "rgba(216, 178, 104, 0.09)");
    studioGrad.addColorStop(0.55, "rgba(18, 17, 16, 0.94)");
    studioGrad.addColorStop(1, "rgba(8, 8, 10, 1)");
    ctx.fillStyle = studioGrad;
    ctx.fillRect(0, 0, W, H);

    // Full-bleed editorial portrait photography OR bespoke museum monogram exhibition plaque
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
        dy = Math.min(0, (H - dh) * 0.1);
      }

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
    } else if (!player.image) {
      // Bespoke architectural monogram medallion for NBA alumni without archival portrait
      const cx = W * 0.5;
      const cy = H * 0.42;

      const halo = ctx.createRadialGradient(cx, cy, 20, cx, cy, 340);
      halo.addColorStop(0, "rgba(216, 178, 104, 0.2)");
      halo.addColorStop(0.55, "rgba(216, 178, 104, 0.05)");
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.strokeStyle = "rgba(216, 178, 104, 0.26)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 220, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(216, 178, 104, 0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 255, 0, Math.PI * 2);
      ctx.stroke();

      const words = player.name.replace(/\./g, "").split(" ").filter(Boolean);
      const initials =
        words.length >= 2
          ? `${words[0][0]}${words[1][0]}`
          : player.name.slice(0, 2);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `400 220px ${displayFont}`;
      ctx.fillStyle = "rgba(235, 206, 145, 0.22)";
      ctx.fillText(initials.toUpperCase(), cx, cy + 12);

      ctx.font = `400 22px ${monoFont}`;
      ctx.fillStyle = "rgba(216, 178, 104, 0.72)";
      ctx.fillText("COMPTON MAGIC · NBA ALUMNI", cx, cy + 172);
      ctx.restore();
    }

    // Subtle cinema edge vignette for luxury gallery depth
    const vignette = ctx.createRadialGradient(
      W * 0.5,
      H * 0.42,
      W * 0.28,
      W * 0.5,
      H * 0.5,
      W * 0.88
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(6, 6, 8, 0.58)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);

    // Whisper-soft top editorial scrim
    const topScrim = ctx.createLinearGradient(0, 0, 0, H * 0.22);
    topScrim.addColorStop(0, "rgba(6, 6, 8, 0.72)");
    topScrim.addColorStop(1, "rgba(6, 6, 8, 0)");
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, H * 0.22);

    // Deep obsidian bottom exhibition scrim (compact so Draft Day suits & hats breathe)
    const bottomScrim = ctx.createLinearGradient(0, H * 0.56, 0, H);
    bottomScrim.addColorStop(0, "rgba(6, 6, 8, 0)");
    bottomScrim.addColorStop(0.46, "rgba(7, 7, 9, 0.72)");
    bottomScrim.addColorStop(0.78, "rgba(6, 6, 8, 0.95)");
    bottomScrim.addColorStop(1, "rgba(5, 5, 7, 0.99)");
    ctx.fillStyle = bottomScrim;
    ctx.fillRect(0, H * 0.56, W, H * 0.44);

    // Double architectural hairline inset frame (champagne gold at low opacity)
    const pad = 32;
    ctx.strokeStyle = "rgba(216, 178, 104, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

    ctx.strokeStyle = "rgba(255, 240, 200, 0.08)";
    ctx.lineWidth = 1;
    ctx.strokeRect(pad + 8, pad + 8, W - (pad + 8) * 2, H - (pad + 8) * 2);

    // Corner precision registration ticks
    const tick = 20;
    ctx.strokeStyle = "rgba(235, 206, 145, 0.78)";
    ctx.lineWidth = 2.2;
    const corners: [number, number, number, number][] = [
      [pad, pad, 1, 1],
      [W - pad, pad, -1, 1],
      [pad, H - pad, 1, -1],
      [W - pad, H - pad, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * tick);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * tick, cy);
      ctx.stroke();
    }

    // Top metadata — quiet luxury editorial typography
    ctx.font = `400 21px ${monoFont}`;
    ctx.fillStyle = "rgba(237, 232, 221, 0.62)";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(
      `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`,
      62,
      78
    );

    const statusLabel = player.draftPick
      ? `${player.draftPick} · ${player.draftYear} DRAFT`
      : "NBA DRAFT";
    ctx.textAlign = "right";
    ctx.fillStyle = "#f0cf88";
    ctx.fillText(statusLabel, W - 62, 78);

    // Champagne hairline separator above bottom plaque
    const ruleGrad = ctx.createLinearGradient(62, 0, W - 62, 0);
    ruleGrad.addColorStop(0, "rgba(216, 178, 104, 0.55)");
    ruleGrad.addColorStop(0.5, "rgba(245, 220, 160, 0.28)");
    ruleGrad.addColorStop(1, "rgba(216, 178, 104, 0.12)");
    ctx.strokeStyle = ruleGrad;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(62, H - 224);
    ctx.lineTo(W - 62, H - 224);
    ctx.stroke();

    // Team & alma mater line
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = `400 19px ${monoFont}`;
    ctx.fillStyle = "#e5c37a";
    ctx.fillText(player.team.toUpperCase(), 62, H - 186);

    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(237, 232, 221, 0.56)";
    ctx.fillText(player.college.toUpperCase(), W - 62, H - 186);

    // Sculptural Display Name — auto-fitted so long names never clip
    ctx.textAlign = "left";
    const maxNameW = W - 124;
    const upperName = player.name.toUpperCase();
    let fontSize = 76;
    ctx.font = `400 ${fontSize}px ${displayFont}`;
    while (ctx.measureText(upperName).width > maxNameW && fontSize > 44) {
      fontSize -= 3;
      ctx.font = `400 ${fontSize}px ${displayFont}`;
    }
    ctx.fillStyle = "#f7f3ea";
    ctx.fillText(upperName, 62, H - 102);

    // Quiet accolade whisper underneath
    ctx.font = `400 17px ${monoFont}`;
    ctx.fillStyle = "rgba(237, 232, 221, 0.48)";
    let accoladeText = player.accolade.toUpperCase();
    while (ctx.measureText(accoladeText).width > maxNameW && accoladeText.length > 10) {
      accoladeText = accoladeText.slice(0, -2) + "…";
    }
    ctx.fillText(accoladeText, 62, H - 62);

    texture.needsUpdate = true;
  };

  drawCard();

  if (player.image) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      loadedImg = img;
      drawCard(loadedImg);
    };
    img.src = player.image;
  }

  if (typeof document !== "undefined" && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      drawCard(loadedImg);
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

    // Brushed obsidian backing
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#101013");
    bg.addColorStop(0.5, "#0a0a0c");
    bg.addColorStop(1, "#12110f");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle inset hairline
    ctx.strokeStyle = "rgba(216, 178, 104, 0.24)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(26, 26, W - 52, H - 52);

    if (crestImg && crestImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      const sz = 190;
      ctx.drawImage(crestImg, (W - sz) / 2, (H - sz) / 2 - 20, sz, sz);
      ctx.restore();
    }

    const monoFont = getResolvedFontFamily(
      "--font-fragment",
      "ui-monospace, SFMono-Regular, Menlo, monospace"
    );
    ctx.font = `400 13px ${monoFont}`;
    ctx.fillStyle = "rgba(216, 178, 104, 0.42)";
    ctx.textAlign = "center";
    ctx.fillText("COMPTON MAGIC · EST. 1993", W / 2, H - 64);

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
 * Honed obsidian & inlaid champagne-brass museum gallery floor.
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
    rctx.fillStyle = "#525252";
    rctx.fillRect(0, 0, 512, 512);
    // Subtle honed stone & micro-plank specular variation
    for (let i = 0; i < 64; i++) {
      const x = (i / 64) * 512;
      rctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.05)";
      rctx.fillRect(x, 0, 8, 512);
    }
    const rGrad = rctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    rGrad.addColorStop(0, "rgba(30,30,30,0.5)");
    rGrad.addColorStop(0.7, "rgba(80,80,80,0.2)");
    rGrad.addColorStop(1, "rgba(180,180,180,0.85)");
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

    // Deep honed basalt floor with subtle warm gallery pool in center
    const bg = ctx.createRadialGradient(C, C, 30, C, C, C);
    bg.addColorStop(0, "#171614");
    bg.addColorStop(0.36, "#101012");
    bg.addColorStop(0.75, "#09090b");
    bg.addColorStop(1, "#060608");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S, S);

    // Ultra-refined architectural stone joints
    ctx.strokeStyle = "rgba(237, 232, 221, 0.028)";
    ctx.lineWidth = 1;
    for (let x = 0; x < S; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, S);
      ctx.stroke();
    }

    // Whisper-thin inlaid champagne brass rotunda rings
    const rings = [
      { r: 168, alpha: 0.22, width: 1.5 },
      { r: 325, alpha: 0.34, width: 2 },
      { r: 334, alpha: 0.12, width: 1 },
      { r: 510, alpha: 0.18, width: 1.5 },
      { r: 660, alpha: 0.1, width: 1 },
    ];
    for (const ring of rings) {
      ctx.beginPath();
      ctx.arc(C, C, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(216, 178, 104, ${ring.alpha})`;
      ctx.lineWidth = ring.width;
      ctx.stroke();
    }

    // Precision architectural compass hairlines
    ctx.strokeStyle = "rgba(216, 178, 104, 0.08)";
    ctx.lineWidth = 1;
    for (let a = 0; a < 24; a++) {
      const rad = (a / 24) * Math.PI * 2;
      const inner = a % 2 === 0 ? 336 : 485;
      const outer = 656;
      ctx.beginPath();
      ctx.moveTo(C + Math.cos(rad) * inner, C + Math.sin(rad) * inner);
      ctx.lineTo(C + Math.cos(rad) * outer, C + Math.sin(rad) * outer);
      ctx.stroke();
    }

    // Subtle inlaid Compton Magic crest medallion at center court
    if (crestImg && crestImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.18;
      const size = 240;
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
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);

  const activeIndexRef = useRef(activeIndex);
  const inspectModeRef = useRef(inspectMode);
  inspectModeRef.current = inspectMode;

  const targetRotRef = useRef(0);
  const currentRotRef = useRef(0);
  const isDraggingRef = useRef(false);
  const hoveredRef = useRef<number | null>(null);
  const onSelectRef = useRef(onSelectIndex);
  onSelectRef.current = onSelectIndex;

  const total = players.length;
  const stepAngle = (Math.PI * 2) / Math.max(1, total);

  // Sync external activeIndex changes into rotunda target angle (shortest path)
  useEffect(() => {
    activeIndexRef.current = activeIndex;
    const desired = -activeIndex * stepAngle;
    const diff = shortestAngleDiff(targetRotRef.current, desired);
    targetRotRef.current += diff;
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

  // Three.js Luxury Museum Rotunda Scene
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
    scene.fog = new THREE.FogExp2(0x060608, 0.048);

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 200);
    const RING_RADIUS = Math.max(5.4, (total * 4.2) / (Math.PI * 2));
    const baseCamZ = width < 900 ? RING_RADIUS + 8.6 : RING_RADIUS + 6.9;
    camera.position.set(0, 0.24, baseCamZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // Custom high-fashion studio reflection environment
    const envRT = createStudioEnvironment(renderer);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Sculpted Museum Gallery Lighting
    const ambient = new THREE.AmbientLight(0xf2ede4, 0.35);
    scene.add(ambient);

    const gallerySpot = new THREE.SpotLight(
      0xfff1d6,
      36,
      24,
      Math.PI / 5.2,
      0.65,
      1.35
    );
    gallerySpot.position.set(0, 6.2, RING_RADIUS + 2.4);
    gallerySpot.target.position.set(0, 0.1, RING_RADIUS);
    scene.add(gallerySpot);
    scene.add(gallerySpot.target);

    const keyWarm = new THREE.DirectionalLight(0xedd19b, 1.35);
    keyWarm.position.set(-5.5, 4.5, RING_RADIUS + 6);
    scene.add(keyWarm);

    const coolRim = new THREE.DirectionalLight(0xa8bbd6, 0.85);
    coolRim.position.set(7.5, 2.5, RING_RADIUS + 3);
    scene.add(coolRim);

    // Master Rotating Rotunda Group
    const rotundaGroup = new THREE.Group();
    scene.add(rotundaGroup);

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
      roughness: 0.34,
      metalness: 0.36,
      clearcoat: 0.85,
      clearcoatRoughness: 0.2,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -1.78;
    rotundaGroup.add(floorMesh);

    // Architectural Champagne-Brass Overhead Gallery Canopy Track
    const brassTrackMat = new THREE.MeshStandardMaterial({
      color: 0xd8b268,
      metalness: 0.96,
      roughness: 0.2,
      transparent: true,
      opacity: 0.42,
    });

    const canopyOuterGeo = new THREE.TorusGeometry(
      RING_RADIUS + 0.55,
      0.011,
      16,
      160
    );
    const canopyOuter = new THREE.Mesh(canopyOuterGeo, brassTrackMat);
    canopyOuter.rotation.x = Math.PI / 2;
    canopyOuter.position.y = 2.68;
    rotundaGroup.add(canopyOuter);

    const canopyInnerGeo = new THREE.TorusGeometry(
      RING_RADIUS - 0.55,
      0.007,
      12,
      160
    );
    const canopyInnerMat = new THREE.MeshStandardMaterial({
      color: 0xe8d0a0,
      metalness: 0.94,
      roughness: 0.22,
      transparent: true,
      opacity: 0.22,
    });
    const canopyInner = new THREE.Mesh(canopyInnerGeo, canopyInnerMat);
    canopyInner.rotation.x = Math.PI / 2;
    canopyInner.position.y = 2.86;
    rotundaGroup.add(canopyInner);

    // Sculpted Monolith Proportions (3:4 Museum Exhibition Aspect Ratio)
    const CARD_W = 1.92;
    const CARD_H = 2.56;
    const CARD_R = 0.08;

    const frontGeo = createRoundedPlaneGeometry(CARD_W, CARD_H, CARD_R, 28);
    const backFaceGeo = createRoundedPlaneGeometry(
      CARD_W - 0.04,
      CARD_H - 0.04,
      CARD_R - 0.01,
      24
    );
    const rimGeo = createRoundedRimGeometry(
      CARD_W + 0.022,
      CARD_H + 0.022,
      CARD_R + 0.008,
      0.0085
    );
    const chassisShape = createRoundedRectShape(
      CARD_W + 0.036,
      CARD_H + 0.036,
      CARD_R + 0.01
    );
    const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
      depth: 0.085,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 4,
    });
    chassisGeo.center();

    // Machined Architectural Pedestal Disc under each monolith
    const plinthBaseGeo = new THREE.CylinderGeometry(0.92, 1.04, 0.08, 48);
    const plinthRingGeo = new THREE.TorusGeometry(0.96, 0.006, 12, 64);

    const sharedBackTex = createMonolithBackTexture(maxAniso);
    const sharedBackFaceMat = new THREE.MeshStandardMaterial({
      map: sharedBackTex,
      roughness: 0.42,
      metalness: 0.35,
    });
    const sharedChassisMat = new THREE.MeshStandardMaterial({
      color: 0x0d0d10,
      metalness: 0.72,
      roughness: 0.34,
    });
    const sharedPlinthMat = new THREE.MeshPhysicalMaterial({
      color: 0x0c0c0e,
      metalness: 0.5,
      roughness: 0.32,
      clearcoat: 0.7,
      clearcoatRoughness: 0.22,
    });

    interface MonolithEntry {
      group: THREE.Group;
      cardTiltGroup: THREE.Group;
      hitMesh: THREE.Mesh;
      frontMat: THREE.MeshPhysicalMaterial;
      rimMat: THREE.MeshStandardMaterial;
      plinthRingMat: THREE.MeshStandardMaterial;
      baseY: number;
      index: number;
    }

    const monoliths: MonolithEntry[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const texturesToDispose: THREE.Texture[] = [
      floorMap,
      floorRoughMap,
      sharedBackTex,
    ];
    const perCardMaterials: THREE.Material[] = [];

    players.forEach((player, i) => {
      const angle = i * stepAngle;
      const x = Math.sin(angle) * RING_RADIUS;
      const z = Math.cos(angle) * RING_RADIUS;

      const stationGroup = new THREE.Group();
      const baseY = 0.2;
      stationGroup.position.set(x, 0, z);
      stationGroup.rotation.y = angle;
      rotundaGroup.add(stationGroup);

      // Grounded architectural pedestal disc on the floor
      const plinthMesh = new THREE.Mesh(plinthBaseGeo, sharedPlinthMat);
      plinthMesh.position.set(0, -1.74, 0);
      stationGroup.add(plinthMesh);

      const plinthRingMat = new THREE.MeshStandardMaterial({
        color: 0xd8b268,
        emissive: new THREE.Color(0xd8b268),
        emissiveIntensity: 0.08,
        metalness: 0.96,
        roughness: 0.2,
      });
      perCardMaterials.push(plinthRingMat);

      const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
      plinthRing.rotation.x = Math.PI / 2;
      plinthRing.position.set(0, -1.695, 0);
      stationGroup.add(plinthRing);

      // Floating monolith pivot (for subtle levitation & cursor tilt)
      const cardTiltGroup = new THREE.Group();
      cardTiltGroup.position.set(0, baseY, 0);
      stationGroup.add(cardTiltGroup);

      // Anodized obsidian architectural chassis
      const chassisMesh = new THREE.Mesh(chassisGeo, sharedChassisMat);
      chassisMesh.position.z = -0.048;
      cardTiltGroup.add(chassisMesh);

      // Engraved rear plaque (visible as cards orbit the back arc)
      const backFaceMesh = new THREE.Mesh(backFaceGeo, sharedBackFaceMat);
      backFaceMesh.rotation.y = Math.PI;
      backFaceMesh.position.z = -0.106;
      cardTiltGroup.add(backFaceMesh);

      // Front portrait behind optical museum clearcoat
      const cardTex = createPlayerMonolithTexture(player, i, total, maxAniso);
      texturesToDispose.push(cardTex);

      const frontMat = new THREE.MeshPhysicalMaterial({
        map: cardTex,
        roughness: 0.22,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        reflectivity: 0.92,
        color: new THREE.Color(0xffffff),
      });
      perCardMaterials.push(frontMat);

      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      frontMesh.position.z = 0.011;
      frontMesh.userData.playerIndex = i;
      cardTiltGroup.add(frontMesh);
      hitMeshes.push(frontMesh);

      // Ultra-slim machined champagne-brass bezel
      const rimMat = new THREE.MeshStandardMaterial({
        color: player.isDrafted ? 0xdec082 : 0xa9a295,
        emissive: new THREE.Color(0xd8b268),
        emissiveIntensity: 0.04,
        metalness: 0.96,
        roughness: 0.18,
      });
      perCardMaterials.push(rimMat);

      const rimMesh = new THREE.Mesh(rimGeo, rimMat);
      rimMesh.position.z = 0.012;
      cardTiltGroup.add(rimMesh);

      monoliths.push({
        group: stationGroup,
        cardTiltGroup,
        hitMesh: frontMesh,
        frontMat,
        rimMat,
        plinthRingMat,
        baseY,
        index: i,
      });
    });

    // Subtle micro champagne dust motes (fine, quiet, atmospheric)
    const dustCount = 160;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const r = Math.max(2.4, RING_RADIUS - 5) + Math.random() * 11;
      const a = Math.random() * Math.PI * 2;
      dustPositions[i * 3] = Math.cos(a) * r;
      dustPositions[i * 3 + 1] = -1.4 + Math.random() * 5.2;
      dustPositions[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xebd4a0,
      size: 0.024,
      transparent: true,
      opacity: 0.28,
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
        dragVelocity = dx * 0.0046 * (6.35 / RING_RADIUS);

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

    const onPointerLeave = () => {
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
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    domEl.addEventListener("pointerleave", onPointerLeave);

    const onResize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || 520;
      if (nw <= 0 || nh <= 0) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      const t = clock.getElapsedTime();

      // Heavy, architectural damped rotation
      currentRotRef.current +=
        (targetRotRef.current - currentRotRef.current) * 0.068;
      rotundaGroup.rotation.y = currentRotRef.current;

      // Smooth camera framing + museum close-up inspect push-in
      const isCompact = (container.clientWidth || window.innerWidth) < 900;
      const isInspect = inspectModeRef.current;
      const desiredCamZ = isInspect
        ? RING_RADIUS + (isCompact ? 5.3 : 4.45)
        : isCompact
          ? RING_RADIUS + 8.6
          : RING_RADIUS + 6.9;

      const targetCamX = reducedMotion ? 0 : mouseNormX * (isInspect ? 0.22 : 0.36);
      const targetCamY = reducedMotion
        ? isInspect
          ? 0.22
          : 0.24
        : (isInspect ? 0.22 : 0.24) - mouseNormY * 0.12;

      camera.position.x += (targetCamX - camera.position.x) * 0.05;
      camera.position.y += (targetCamY - camera.position.y) * 0.05;
      camera.position.z += (desiredCamZ - camera.position.z) * 0.06;
      camera.lookAt(0, isInspect ? 0.18 : 0.04, RING_RADIUS - 1.0);

      // Per-monolith elevation, optical glass cursor micro-tilt & quiet brass luminance
      const actIdx = activeIndexRef.current;
      const hovIdx = hoveredRef.current;

      for (const m of monoliths) {
        const isActive = m.index === actIdx;
        const isHovered = m.index === hovIdx;
        const isHighlighted = isActive || isHovered;

        const floatOffset = reducedMotion
          ? 0
          : Math.sin(t * 0.85 + m.index * 0.9) * 0.024;
        const targetY =
          m.baseY + (isActive ? 0.12 : isHovered ? 0.07 : 0) + floatOffset;
        m.cardTiltGroup.position.y +=
          (targetY - m.cardTiltGroup.position.y) * 0.08;

        const targetScale = isActive ? 1.045 : isHovered ? 1.015 : 0.965;
        m.cardTiltGroup.scale.x += (targetScale - m.cardTiltGroup.scale.x) * 0.08;
        m.cardTiltGroup.scale.y += (targetScale - m.cardTiltGroup.scale.y) * 0.08;

        // Subtle cursor-driven specular tilt on the centerpiece monolith
        const tiltX =
          isActive && !reducedMotion && !isDraggingRef.current
            ? mouseNormY * 0.055
            : 0;
        const tiltY =
          isActive && !reducedMotion && !isDraggingRef.current
            ? mouseNormX * 0.075
            : 0;
        m.cardTiltGroup.rotation.x += (tiltX - m.cardTiltGroup.rotation.x) * 0.07;
        m.cardTiltGroup.rotation.y += (tiltY - m.cardTiltGroup.rotation.y) * 0.07;

        // Refined gallery luminance dimming (keeps depth readable without harshness)
        const targetLum = isHighlighted ? 1.0 : 0.36;
        const curLum = m.frontMat.color.r;
        const nextLum = curLum + (targetLum - curLum) * 0.08;
        m.frontMat.color.setRGB(nextLum, nextLum, nextLum);

        // Subtle brushed-brass bezel illumination (never neon)
        const targetEmissive = isActive ? 0.24 : isHovered ? 0.14 : 0.02;
        m.rimMat.emissiveIntensity +=
          (targetEmissive - m.rimMat.emissiveIntensity) * 0.08;

        const targetPlinthGlow = isActive ? 0.42 : isHovered ? 0.2 : 0.04;
        m.plinthRingMat.emissiveIntensity +=
          (targetPlinthGlow - m.plinthRingMat.emissiveIntensity) * 0.08;
      }

      if (!reducedMotion) {
        dustPoints.rotation.y = t * 0.014;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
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
      plinthBaseGeo.dispose();
      plinthRingGeo.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      canopyOuterGeo.dispose();
      canopyInnerGeo.dispose();
      brassTrackMat.dispose();
      canopyInnerMat.dispose();
      sharedBackFaceMat.dispose();
      sharedChassisMat.dispose();
      sharedPlinthMat.dispose();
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
      {/* Subtle architectural dark studio ambient bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 64% 48% at 50% 44%, rgba(216, 178, 104, 0.065) 0%, rgba(10, 10, 12, 0.78) 54%, rgba(5, 5, 7, 1) 100%)",
        }}
      />

      {/* ZONE 1: TOP GALLERY HEADER — QUIET LUXURY MUSEUM LOCKUP */}
      <div className="relative z-20 mx-auto w-full max-w-7xl shrink-0 px-6 pt-24 pb-4 md:px-10 md:pt-28 md:pb-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8b268]/20 pb-4">
          <div>
            <p className="meta text-[9.5px] tracking-[0.24em] text-[#d8b268]/90">
              OFFICIAL NBA DRAFT ARCHIVE · {players.length} FIRST-ROUND SELECTIONS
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
          <div className="mt-3 flex items-center justify-between">
            <span className="meta text-[9px] tracking-[0.22em] text-[#ede8dd]/42">
              DRAG TO ORBIT · CLICK CENTERPIECE TO INSPECT · ARROW KEYS
            </span>
            {hoveredIndex !== null && hoveredIndex !== activeIndex ? (
              <span className="meta text-[9.5px] tracking-[0.18em] text-[#e5c37a]">
                FOCUS → {players[hoveredIndex].name}
              </span>
            ) : (
              <span className="meta hidden text-[9px] tracking-[0.2em] text-[#d8b268]/65 sm:inline">
                OFFICIAL DRAFT DAY PORTRAITS
              </span>
            )}
          </div>
        )}
      </div>

      {/* ZONE 2: DEDICATED 3D ROTUNDA STAGE (ZERO TEXT OVERLAP) */}
      {viewMode === "3d" && (
        <div className="relative z-10 min-h-[460px] w-full flex-1 sm:min-h-[520px] lg:min-h-[540px]">
          <div
            ref={canvasWrapRef}
            className={`absolute inset-0 touch-pan-y ${
              isDragging
                ? "cursor-grabbing"
                : hoveredIndex !== null
                  ? "cursor-pointer"
                  : "cursor-grab"
            }`}
            aria-label="Interactive 3D NBA Drafted Alumni Hall Gallery"
          />

          {/* Soft feathered edge vignettes so the 3D rotunda melts into the obsidian studio */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-[#050507] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-[#050507] to-transparent"
          />

          {/* Subtle floating gallery edge navigation controls */}
          <button
            type="button"
            onClick={() => stepPlayer(-1)}
            aria-label="Previous drafted player"
            className="absolute top-1/2 left-4 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-[#09090c]/65 text-[#ede8dd]/70 backdrop-blur-xl transition-all duration-300 hover:border-[#d8b268]/60 hover:bg-[#0c0c10]/90 hover:text-[#f5dfa9] md:inline-flex lg:left-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => stepPlayer(1)}
            aria-label="Next drafted player"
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
              OFFICIAL DRAFT DAY EXHIBITION · {players.length} DRAFTED ALUMNI
            </p>
            <span className="meta text-[9.5px] tracking-[0.18em] text-[#d8b268]/85">
              SELECT ANY PORTRAIT TO ENTER 3D HALL
            </span>
          </div>

          <div className="dim-gallery grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-7">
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
                  <img
                    src={player.image}
                    alt={`${player.name} — ${player.draftYear} NBA Draft`}
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0e] via-transparent to-black/30 opacity-85" />
                  <span className="meta absolute top-3.5 left-3.5 text-[9px] text-[#ede8dd]/70">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {player.draftPick && (
                    <span className="meta absolute top-3.5 right-3.5 rounded-full border border-[#d8b268]/35 bg-black/55 px-2.5 py-0.5 text-[8.5px] tracking-[0.16em] text-[#f0cf88] backdrop-blur-md">
                      {player.draftPick} · {player.draftYear}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col border-t border-[#d8b268]/15 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="meta text-[9px] tracking-[0.18em] text-[#d8b268]">
                      {player.team}
                    </p>
                    <span className="meta text-[8.5px] tracking-[0.16em] text-[#ede8dd]/40">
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

      {/* ZONE 3: LUXURY ARCHITECTURAL EXHIBITION DOSSIER (3D MODE) */}
      {viewMode === "3d" && activePlayer && (
        <div className="relative z-20 mx-auto w-full max-w-7xl shrink-0 px-6 pt-2 pb-8 md:px-10 md:pb-10">
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0a0a0d]/92 backdrop-blur-2xl shadow-[0_28px_90px_rgba(0,0,0,0.85)]">
            {/* Champagne-gold top architectural shimmer hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(216,178,104,0.45) 28%, rgba(245,223,169,0.75) 50%, rgba(216,178,104,0.45) 72%, transparent 100%)",
              }}
            />

            {/* Upper Exhibition Dossier Strip */}
            <div className="grid items-center gap-5 px-6 py-5 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-6">
              {/* Identity & Provenance */}
              <div className="lg:col-span-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="meta text-[9.5px] tracking-[0.22em] text-[#e5c37a]">
                    {activePlayer.draftBadge}
                  </span>
                  <span className="h-3 w-px bg-white/15" />
                  <span className="meta text-[9.5px] tracking-[0.18em] text-[#ede8dd]/50">
                    {activePlayer.college} → NBA
                  </span>
                </div>
                <h2 className="font-display-caps mt-1.5 text-2xl tracking-[0.015em] text-[#f7f3ea] md:text-[2rem]">
                  {activePlayer.name}
                </h2>
                <p className="meta mt-1 text-[9.5px] tracking-[0.2em] text-[#ede8dd]/55">
                  {activePlayer.team}
                </p>
              </div>

              {/* Editorial Draft Note & Accolade */}
              <div className="border-[#d8b268]/15 lg:col-span-5 lg:border-l lg:pl-8">
                <p className="text-xs leading-relaxed text-[#ede8dd]/78 md:text-[13.5px]">
                  {activePlayer.note}
                </p>
                <p className="meta mt-2.5 text-[9px] tracking-[0.18em] text-[#d8b268]/75">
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
                    aria-label="Previous drafted alum"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-[#f5f1e8] transition-colors hover:border-[#d8b268]/60 hover:text-[#f5dfa9]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepPlayer(1)}
                    aria-label="Next drafted alum"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-[#f5f1e8] transition-colors hover:border-[#d8b268]/60 hover:text-[#f5dfa9]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Lower Swiss-Catalog Architectural Index Rail */}
            <div className="border-t border-white/[0.07] bg-black/25 px-4 py-2.5 lg:px-6">
              <div className="flex items-center justify-between gap-1.5 overflow-x-auto">
                {players.map((p, idx) => {
                  const isActive = idx === activeIndex;
                  const parts = p.name.split(" ");
                  const rawLast = parts[parts.length - 1] ?? p.name;
                  const lastName =
                    rawLast === "JR." && parts.length >= 2
                      ? `${parts[parts.length - 2]} JR.`
                      : rawLast;
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onSelectIndex(idx);
                      }}
                      className={`group relative flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 transition-all duration-300 ${
                        isActive
                          ? "border border-[#d8b268]/35 bg-[#d8b268]/[0.11] text-[#f7f3ea]"
                          : "border border-transparent text-[#ede8dd]/45 hover:bg-white/[0.03] hover:text-[#ede8dd]/85"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-all ${
                          isActive
                            ? "bg-[#f0cf88] shadow-[0_0_10px_#f0cf88]"
                            : "bg-[#d8b268]/40 group-hover:bg-[#d8b268]/80"
                        }`}
                      />
                      {p.draftPick && (
                        <span
                          className={`font-mono text-[8.5px] tracking-[0.14em] ${
                            isActive ? "text-[#e5c37a]" : "text-[#d8b268]/55"
                          }`}
                        >
                          {p.draftPick}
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

"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu } from "lucide-react";
import { NAV_ITEMS, VOLLEYBALL_URL } from "@/data/content";
import { TransitionLink } from "@/components/TransitionProvider";
import { ChromeCrest } from "@/components/ChromeCrest";
import { DrawerCrestEdge } from "@/components/DrawerCrestEdge";
import { sound } from "@/lib/sound";

const TOP_NAV_ITEMS = NAV_ITEMS.filter((item) => item.href !== "/partners");

const BUBBLE_PAD = 12;
const BUBBLE_MAX_BULGE = 4.5;
const BUBBLE_SIGMA = 26;

function buildBulgedPillPath(
  w: number,
  h: number,
  amp: number,
  cx: number,
  hw: number
): string {
  if (w <= 2 || h <= 2) return "";
  const r = (h - 1) / 2;
  const xL = 0.5 + r;
  const xR = w - 0.5 - r;
  const yC = h / 2;
  const halfSpan = Math.max(8, hw * 0.55);
  const invTwoSigmaSq = 1 / (2 * BUBBLE_SIGMA * BUBBLE_SIGMA);

  const pts: string[] = [];
  const pushPoint = (px: number, py: number, nx: number, ny: number) => {
    let x = px + BUBBLE_PAD;
    let y = py + BUBBLE_PAD;
    if (amp > 0.0005) {
      const dx = Math.max(0, Math.abs(px - cx) - halfSpan);
      const weight = Math.exp(-dx * dx * invTwoSigmaSq);
      const d = amp * BUBBLE_MAX_BULGE * weight;
      x += nx * d;
      y += ny * d;
    }
    pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  };

  const straightSteps = 56;
  const arcSteps = 20;

  // Top edge (left to right)
  for (let i = 0; i <= straightSteps; i++) {
    const t = i / straightSteps;
    pushPoint(xL + t * (xR - xL), 0.5, 0, -1);
  }
  // Right semicircle (top to bottom)
  for (let i = 1; i <= arcSteps; i++) {
    const angle = -Math.PI / 2 + (i / arcSteps) * Math.PI;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    pushPoint(xR + r * nx, yC + r * ny, nx, ny);
  }
  // Bottom edge (right to left)
  for (let i = 1; i <= straightSteps; i++) {
    const t = i / straightSteps;
    pushPoint(xR - t * (xR - xL), h - 0.5, 0, 1);
  }
  // Left semicircle (bottom to top)
  for (let i = 1; i < arcSteps; i++) {
    const angle = Math.PI / 2 + (i / arcSteps) * Math.PI;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    pushPoint(xL + r * nx, yC + r * ny, nx, ny);
  }

  return `M${pts[0]}L${pts.slice(1).join("L")}Z`;
}

export function GlassNav() {
  const pathname = usePathname();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [glider, setGlider] = useState({ left: 0, width: 0, visible: false });
  const [barSize, setBarSize] = useState({ w: 0, h: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const barRef = useRef<HTMLDivElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const borderPathRef = useRef<SVGPathElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const prevHoveredRef = useRef<number | null>(null);
  const bubbleAnimRef = useRef({
    amp: 0,
    velAmp: 0,
    cx: 0,
    hw: 36,
    rafId: 0,
  });

  const activeIdx = TOP_NAV_ITEMS.findIndex((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  );
  const targetIdx = hoveredIdx !== null ? hoveredIdx : activeIdx;
  const isBubbleExpanded = hoveredIdx !== null;

  useEffect(() => {
    setDrawerOpen(false);
    setHoveredIdx(null);
  }, [pathname]);

  useEffect(() => {
    const updateGlider = () => {
      const bar = barRef.current;
      if (bar) {
        const w = bar.offsetWidth;
        const h = bar.offsetHeight;
        setBarSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
      const el = itemRefs.current[targetIdx];
      if (!el) {
        setGlider((g) => ({ ...g, visible: false }));
        return;
      }
      setGlider({
        left: el.offsetLeft,
        width: el.offsetWidth,
        visible: true,
      });
    };

    updateGlider();
    const raf = requestAnimationFrame(updateGlider);
    const bar = barRef.current;
    const ro = bar ? new ResizeObserver(updateGlider) : null;
    if (bar && ro) ro.observe(bar);
    document.fonts?.ready.then(updateGlider);
    window.addEventListener("resize", updateGlider);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", updateGlider);
    };
  }, [targetIdx, pathname]);

  // Localized elastic bubble bulge directly over the hovered nav word
  useEffect(() => {
    if (barSize.w <= 2 || barSize.h <= 2) return;
    const anim = bubbleAnimRef.current;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const hoveredEl = hoveredIdx !== null ? itemRefs.current[hoveredIdx] : null;
    const targetAmp = !prefersReduced && hoveredEl ? 1 : 0;
    const targetCx = hoveredEl
      ? hoveredEl.offsetLeft + hoveredEl.offsetWidth / 2
      : anim.cx || barSize.w / 2;
    const targetHw = hoveredEl ? hoveredEl.offsetWidth / 2 : anim.hw;

    // When entering a word from resting state, anchor the bulge directly at that word
    if (prevHoveredRef.current === null && hoveredIdx !== null && hoveredEl) {
      anim.cx = targetCx;
      anim.hw = targetHw;
    }
    prevHoveredRef.current = hoveredIdx;

    const applyPath = (amp: number, cx: number, hw: number) => {
      const d = buildBulgedPillPath(barSize.w, barSize.h, amp, cx, hw);
      if (shellRef.current) {
        shellRef.current.style.clipPath = `path('${d}')`;
      }
      if (borderPathRef.current) {
        borderPathRef.current.setAttribute("d", d);
      }
    };

    if (prefersReduced) {
      anim.amp = 0;
      anim.velAmp = 0;
      applyPath(0, targetCx, targetHw);
      return;
    }

    cancelAnimationFrame(anim.rafId);
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Subtle elastic spring for bulge amplitude
      const stiffness = targetAmp > 0 ? 260 : 240;
      const damping = targetAmp > 0 ? 22 : 24;
      const force = (targetAmp - anim.amp) * stiffness;
      anim.velAmp = (anim.velAmp + force * dt) * Math.exp(-damping * dt);
      anim.amp += anim.velAmp * dt;
      if (anim.amp < 0) {
        anim.amp = 0;
        if (anim.velAmp < 0) anim.velAmp = 0;
      }

      // Smooth glide of bulge center & width when moving between words
      const glide = 1 - Math.exp(-16 * dt);
      anim.cx += (targetCx - anim.cx) * glide;
      anim.hw += (targetHw - anim.hw) * glide;

      applyPath(anim.amp, anim.cx, anim.hw);

      const settled =
        Math.abs(targetAmp - anim.amp) < 0.002 &&
        Math.abs(anim.velAmp) < 0.002 &&
        Math.abs(targetCx - anim.cx) < 0.2 &&
        Math.abs(targetHw - anim.hw) < 0.2;

      if (settled) {
        anim.amp = targetAmp;
        anim.velAmp = 0;
        anim.cx = targetCx;
        anim.hw = targetHw;
        applyPath(anim.amp, anim.cx, anim.hw);
        anim.rafId = 0;
        return;
      }

      anim.rafId = requestAnimationFrame(step);
    };

    anim.rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(anim.rafId);
  }, [hoveredIdx, barSize.w, barSize.h]);

  return (
    <>
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3.5 md:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center">
        {/* Spinning 3D Chrome Brand Crest */}
        <TransitionLink
          href="/"
          aria-label="Compton Magic — Home"
          className="pointer-events-auto relative inline-flex items-center justify-center lg:justify-self-start"
        >
          <ChromeCrest
            src="/images/brand/crest.png"
            alt="Compton Magic Crest"
            seconds={14}
            className="h-14 w-14 md:h-[60px] md:w-[60px]"
          />
        </TransitionLink>

        {/* Center Clear Apple Liquid Glass Bar (Desktop) */}
        <nav
          ref={barRef}
          aria-label="Primary"
          onMouseLeave={() => {
            setHoveredIdx(null);
            if (sheenRef.current) sheenRef.current.style.opacity = "0";
          }}
          onMouseMove={(e) => {
            const shell = shellRef.current;
            if (!shell || !sheenRef.current) return;
            const rect = shell.getBoundingClientRect();
            const x = e.clientX - rect.left - 72;
            sheenRef.current.style.transform = `translate3d(${x}px, -50%, 0)`;
            sheenRef.current.style.opacity = "1";
          }}
          className="pointer-events-auto relative hidden items-center rounded-full px-1.5 py-1.5 lg:flex lg:justify-self-center"
        >
          {/* Smoked-glass bubble shell (morphed locally over the hovered word only) */}
          <div
            ref={shellRef}
            aria-hidden="true"
            className="pointer-events-none absolute overflow-hidden smoked-glass !border-0"
            style={
              barSize.w > 0 && barSize.h > 0
                ? {
                    top: -BUBBLE_PAD,
                    bottom: -BUBBLE_PAD,
                    left: -BUBBLE_PAD,
                    right: -BUBBLE_PAD,
                  }
                : { inset: 0, borderRadius: "9999px" }
            }
          >
            {/* Cursor sheen (DOM-ref driven, zero React re-renders) */}
            <div
              ref={sheenRef}
              className="pointer-events-none absolute top-1/2 left-0 h-32 w-36 rounded-full opacity-0 transition-opacity duration-200 will-change-transform"
              style={{
                transform: "translate3d(-72px, -50%, 0)",
                background:
                  "radial-gradient(circle, rgba(255, 224, 130, 0.28) 0%, rgba(239, 170, 31, 0.16) 40%, transparent 72%)",
              }}
            />
          </div>

          {/* Crisp silver-ish border tracing the localized bubble bulge */}
          {barSize.w > 0 && barSize.h > 0 && (
            <svg
              aria-hidden="true"
              width={barSize.w + BUBBLE_PAD * 2}
              height={barSize.h + BUBBLE_PAD * 2}
              viewBox={`0 0 ${barSize.w + BUBBLE_PAD * 2} ${barSize.h + BUBBLE_PAD * 2}`}
              fill="none"
              className="pointer-events-none absolute z-[2] overflow-visible"
              style={{
                top: -BUBBLE_PAD,
                left: -BUBBLE_PAD,
                filter: "drop-shadow(0 8px 20px rgba(0, 0, 0, 0.42))",
              }}
            >
              <path
                ref={borderPathRef}
                stroke={
                  isBubbleExpanded
                    ? "rgba(255, 224, 130, 0.26)"
                    : "rgba(255, 255, 255, 0.14)"
                }
                strokeWidth={1}
                className="transition-[stroke] duration-300"
              />
            </svg>
          )}

          {/* Crystal Glider Pill */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-0 z-[1] rounded-full crystal-glider transition-[transform,width,opacity,top,bottom] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isBubbleExpanded
                ? "top-1 bottom-1 crystal-glider-hover"
                : "top-1.5 bottom-1.5"
            }`}
            style={{
              transform: `translateX(${glider.left}px)`,
              width: glider.width,
              opacity: glider.visible ? 1 : 0,
            }}
          />

          {TOP_NAV_ITEMS.map((item, i) => {
            const isActive = i === activeIdx;
            const isHovered = i === hoveredIdx;
            return (
              <TransitionLink
                key={item.href}
                href={item.href}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                onMouseEnter={() => {
                  setHoveredIdx(i);
                  sound.playClick();
                }}
                onClick={() => {
                  setHoveredIdx(null);
                  if (sheenRef.current) sheenRef.current.style.opacity = "0";
                }}
                className={`relative z-10 flex items-center justify-center whitespace-nowrap rounded-full px-3.5 py-2 font-mono text-[10.5px] tracking-[0.18em] uppercase transition-colors duration-200 ${
                  isHovered
                    ? "text-[#ffe082]"
                    : isActive
                      ? "text-white"
                      : "text-[#ede8dd]/65 hover:text-[#ffe082]"
                }`}
              >
                <span
                  className={`inline-block origin-center transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:scale-100 ${
                    isHovered ? "scale-[1.16]" : "scale-100"
                  }`}
                >
                  {item.label}
                </span>
              </TransitionLink>
            );
          })}
        </nav>

        {/* Right Controls: MENU + 3 Lines (opens Ecosystem Drawer on hover/click) */}
        <div className="pointer-events-auto flex items-center gap-2 lg:justify-self-end">
          {/* Desktop MENU ≡ trigger -> opens Compton Magic Ecosystem Drawer */}
          <button
            type="button"
            onMouseEnter={() =>
              window.dispatchEvent(new CustomEvent("cm:open-universe-menu"))
            }
            onClick={() =>
              window.dispatchEvent(new CustomEvent("cm:toggle-universe-menu"))
            }
            aria-label="Open Compton Magic Ecosystem Menu"
            className="group hidden h-10 items-center gap-2.5 rounded-full px-4 smoked-glass font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#ede8dd]/90 shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-all duration-300 hover:border-[#efaa1f]/50 hover:text-[#ffe082] lg:flex"
          >
            <span className="inline-block origin-center transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.12] motion-reduce:scale-100">
              MENU
            </span>
            <Menu className="h-4 w-4 text-[#efaa1f] transition-transform duration-300 group-hover:scale-110" />
          </button>

          {/* Mobile MENU ≡ trigger */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="flex h-10 items-center gap-2 rounded-full px-3.5 smoked-glass font-mono text-[10px] tracking-[0.18em] uppercase text-[#ede8dd] lg:hidden"
          >
            <span>MENU</span>
            <Menu className="h-4 w-4 text-[#efaa1f]" />
          </button>
        </div>
      </header>

      {/* Mobile Smoked-Glass Drawer */}
      <div
        className={`fixed inset-0 z-[80] transition-opacity duration-400 lg:hidden ${
          drawerOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
        />
        <aside
          className={`absolute top-0 right-0 bottom-0 flex w-[88vw] max-w-[410px] flex-row overflow-hidden smoked-glass !border-0 shadow-[-24px_0_72px_rgba(0,0,0,0.75),-2px_0_22px_rgba(239,170,31,0.18)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Left-Side Crest Values Edge Rail */}
          <DrawerCrestEdge active={drawerOpen} compact />

          <div className="relative flex min-w-0 flex-1 flex-col justify-between overflow-y-auto p-6">

          <div className="flex items-center justify-between">
            <span className="meta text-[#ede8dd]/60">NAVIGATION</span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="group flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-300 hover:scale-105"
            >
              <img
                src="/images/brand/star-badge.png"
                alt="Compton Magic Star"
                className="h-9 w-9 rounded-full object-contain shadow-[0_4px_12px_rgba(239,170,31,0.3)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[36deg]"
              />
            </button>
          </div>

          <nav className="my-8 flex flex-col gap-2">
            {NAV_ITEMS.map((item, idx) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`group flex items-baseline justify-between border-b border-white/8 py-3 transition-colors ${
                    isActive
                      ? "text-[#efaa1f]"
                      : "text-[#ede8dd]/80 hover:border-[#efaa1f]/30 hover:text-[#ffe082]"
                  }`}
                >
                  <span className="font-display-caps text-2xl">{item.label}</span>
                  <span className="meta text-[10px] text-[#ede8dd]/40">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </TransitionLink>
              );
            })}
            <a
              href={VOLLEYBALL_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setDrawerOpen(false)}
              className="group mt-2 flex items-center justify-between border-t border-[#efaa1f]/25 pt-4 text-[#ffe082] transition-colors hover:text-white"
            >
              <div>
                <span className="font-display-caps block text-2xl">
                  MAGIC VOLLEYBALL
                </span>
                <span className="meta text-[9px] text-[#efaa1f]">
                  NEW STANDALONE SITE
                </span>
              </div>
              <ArrowUpRight className="h-5 w-5 text-[#efaa1f]" />
            </a>
          </nav>

          <div className="meta text-[10px] text-[#ede8dd]/45">
            A BROTHERHOOD THAT LASTS FOREVER · EST. 1993
          </div>
          </div>
        </aside>
      </div>
    </>
  );
}

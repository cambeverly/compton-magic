"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu } from "lucide-react";
import { NAV_ITEMS, VOLLEYBALL_URL } from "@/data/content";
import { TransitionLink } from "@/components/TransitionProvider";
import { ChromeCrest } from "@/components/ChromeCrest";
import { sound } from "@/lib/sound";

const TOP_NAV_ITEMS = NAV_ITEMS.filter((item) => item.href !== "/partners");

export function GlassNav() {
  const pathname = usePathname();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [glider, setGlider] = useState({ left: 0, width: 0, visible: false });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const barRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  const activeIdx = TOP_NAV_ITEMS.findIndex((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  );
  const targetIdx = hoveredIdx !== null ? hoveredIdx : activeIdx;

  useEffect(() => {
    setDrawerOpen(false);
    setHoveredIdx(null);
  }, [pathname]);

  useEffect(() => {
    const updateGlider = () => {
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
            if (!barRef.current || !sheenRef.current) return;
            const rect = barRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left - 72;
            sheenRef.current.style.transform = `translate3d(${x}px, -50%, 0)`;
            sheenRef.current.style.opacity = "1";
          }}
          className="pointer-events-auto relative hidden items-center overflow-hidden rounded-full px-1.5 py-1.5 smoked-glass shadow-[0_8px_28px_rgba(0,0,0,0.4)] lg:flex lg:justify-self-center"
        >
          {/* Subtle glass glimmer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-[#ffe082]/20 to-transparent glimmer-sweep"
          />

          {/* Cursor sheen (DOM-ref driven, zero React re-renders) */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-0 h-32 w-36 rounded-full opacity-0 transition-opacity duration-200 will-change-transform"
            style={{
              transform: "translate3d(-72px, -50%, 0)",
              background:
                "radial-gradient(circle, rgba(255, 224, 130, 0.28) 0%, rgba(239, 170, 31, 0.16) 40%, transparent 72%)",
            }}
          />

          {/* Crystal Glider Pill */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1.5 bottom-1.5 left-0 rounded-full crystal-glider transition-[transform,width,opacity] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              hoveredIdx !== null ? "crystal-glider-hover" : ""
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
                {isActive && (
                  <span
                    className="pointer-events-none absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#efaa1f]"
                    style={{ boxShadow: "0 0 8px #ffe082" }}
                  />
                )}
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
          className={`absolute top-0 right-0 bottom-0 flex w-[84vw] max-w-sm flex-col justify-between p-6 smoked-glass transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Left Gold Ribbon Accent */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-0 w-[2px]"
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, #efaa1f 35%, #ffe082 55%, #9e6508 85%, transparent 100%)",
            }}
          />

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
        </aside>
      </div>
    </>
  );
}

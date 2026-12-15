"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { TransitionLink } from "@/components/TransitionProvider";
import { VOLLEYBALL_URL } from "@/data/content";
import { sound } from "@/lib/sound";

interface SubLink {
  label: string;
  href: string;
  external?: boolean;
}

interface EcosystemProgram {
  index: string;
  title: string;
  subtitle: string;
  href: string;
  external?: boolean;
  badge?: string;
  subLinks: SubLink[];
}

const ECOSYSTEM_PROGRAMS: EcosystemProgram[] = [
  {
    index: "01",
    title: "ROSTERS",
    subtitle: "ADIDAS 3SSB · 15U–17U",
    href: "/teams",
    subLinks: [
      { label: "17U", href: "/teams#17u" },
      { label: "16U", href: "/teams#16u" },
      { label: "15U", href: "/teams#15u" },
    ],
  },
  {
    index: "02",
    title: "MAGIC BOYZ ACADEMY",
    subtitle: "THE MAGIC LAB · CORONA",
    href: "/academy",
    subLinks: [
      { label: "Apply 2026–2027", href: "/academy#enroll" },
      { label: "Inside The Lab", href: "/academy" },
    ],
  },
  {
    index: "03",
    title: "CREATE-A-LEGACY 501(C)",
    subtitle: "THE MAGIC BUBBLE & COMMUNITY",
    href: "/community",
    subLinks: [
      { label: "Community Impact", href: "/community" },
      { label: "Media & Films", href: "/media" },
    ],
  },
  {
    index: "04",
    title: "BRAND PARTNERSHIPS",
    subtitle: "20+ YEAR ALLIANCES",
    href: "/partners",
    subLinks: [
      { label: "Trusted Partners", href: "/partners" },
      { label: "Partner With Us", href: "/contact" },
    ],
  },
  {
    index: "05",
    title: "MAGIC VOLLEYBALL",
    subtitle: "NEW STANDALONE SITE · LAUNCHING",
    href: VOLLEYBALL_URL,
    external: true,
    badge: "NEW",
    subLinks: [
      { label: "Launch Magic Volleyball", href: VOLLEYBALL_URL, external: true },
      { label: "Program Inquiries", href: "/contact" },
    ],
  },
];

export function UniverseDrawer() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [ribbon, setRibbon] = useState({ top: 0, height: 0, visible: false });
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const listRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      setHoveredIdx(null);
    }, 240);
  };

  const openDrawer = () => {
    clearCloseTimer();
    if (!open) {
      sound.playClick();
      setOpen(true);
    }
  };

  // Listen for top-right MENU ≡ trigger (hover or click)
  useEffect(() => {
    const onOpen = () => {
      clearCloseTimer();
      setOpen(true);
    };
    const onToggle = () => {
      clearCloseTimer();
      setOpen((v) => !v);
    };
    window.addEventListener("cm:open-universe-menu", onOpen);
    window.addEventListener("cm:toggle-universe-menu", onToggle);
    return () => {
      window.removeEventListener("cm:open-universe-menu", onOpen);
      window.removeEventListener("cm:toggle-universe-menu", onToggle);
    };
  }, []);

  // Close drawer on route change
  useEffect(() => {
    setOpen(false);
    setHoveredIdx(null);
  }, [pathname]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setHoveredIdx(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Track vertical gold energy ribbon to hovered row
  useEffect(() => {
    if (!open || hoveredIdx === null) {
      setRibbon((r) => ({ ...r, visible: false }));
      return;
    }
    const row = rowRefs.current[hoveredIdx];
    const list = listRef.current;
    if (!row || !list) return;
    const syncRibbon = () => {
      setRibbon({
        top: row.offsetTop,
        height: row.offsetHeight,
        visible: true,
      });
    };
    syncRibbon();
    const ro = new ResizeObserver(syncRibbon);
    ro.observe(row);
    return () => ro.disconnect();
  }, [hoveredIdx, open]);

  useEffect(() => () => clearCloseTimer(), []);

  return (
    <>
      {/* BACKDROP DIM LAYER */}
      <div
        aria-hidden="true"
        onClick={() => {
          sound.playClick();
          setOpen(false);
          setHoveredIdx(null);
        }}
        className={`fixed inset-0 z-[65] bg-black/60 backdrop-blur-[4px] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* RIGHT-SIDE SMOKED GLASS SLIDE-OUT DRAWER */}
      <aside
        aria-label="Compton Magic Ecosystem"
        onMouseEnter={clearCloseTimer}
        onMouseLeave={scheduleClose}
        className={`fixed top-0 right-0 bottom-0 z-[70] flex w-full max-w-[540px] flex-col justify-between overflow-y-auto smoked-glass border-y-0 border-r-0 border-l border-white/15 px-7 py-8 shadow-[-30px_0_90px_rgba(0,0,0,0.75)] transition-transform duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:px-10 md:py-10 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Subtle ambient gold rim glow inside drawer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 40% at 100% 10%, rgba(239,170,31,0.11) 0%, transparent 65%), radial-gradient(ellipse 60% 35% at 0% 90%, rgba(239,170,31,0.06) 0%, transparent 65%)",
          }}
        />

        {/* Drawer Top Bar */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-5">
          <div>
            <p className="meta text-[9.5px] tracking-[0.24em] text-[#efaa1f]">
              COMPTON MAGIC ECOSYSTEM
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-[#ede8dd]/50 uppercase">
              SELECT A PROGRAM
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setOpen(false);
              setHoveredIdx(null);
            }}
            aria-label="Close ecosystem drawer"
            className="group flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-300 hover:scale-105"
          >
            <img
              src="/images/brand/star-badge.png"
              alt="Compton Magic Star"
              className="h-10 w-10 rounded-full object-contain shadow-[0_4px_14px_rgba(239,170,31,0.3)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[36deg]"
            />
          </button>
        </div>

        {/* Numbered Display-Type Program Rows */}
        <div
          ref={listRef}
          onMouseLeave={() => setHoveredIdx(null)}
          className="relative z-10 my-auto py-6"
        >
          {/* Floating Gold Orb Ribbon along left rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 w-[2px] rounded-full bg-gradient-to-b from-[#ffe082] via-[#efaa1f] to-[#9e6508] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              top: ribbon.top,
              height: ribbon.height,
              opacity: ribbon.visible ? 1 : 0,
              boxShadow: "0 0 18px rgba(239, 170, 31, 0.85)",
            }}
          />

          <div className="divide-y divide-white/[0.08]">
            {ECOSYSTEM_PROGRAMS.map((program, idx) => {
              const isHovered = hoveredIdx === idx;
              const isDimmed = hoveredIdx !== null && !isHovered;

              const RowLink = program.external ? "a" : TransitionLink;
              const linkProps = program.external
                ? {
                    href: program.href,
                    target: "_blank",
                    rel: "noopener noreferrer",
                  }
                : { href: program.href };

              return (
                <div
                  key={program.index}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  onMouseEnter={() => {
                    if (hoveredIdx !== idx) {
                      sound.playClick();
                      setHoveredIdx(idx);
                    }
                  }}
                  className="group relative pl-5 pr-3 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ opacity: isDimmed ? 0.22 : 1 }}
                >
                  {/* Gold Hover Wipe Background */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 origin-left overflow-hidden bg-gradient-to-r from-[#efaa1f]/[0.14] via-[#ffe082]/[0.06] to-transparent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isHovered ? "scale-x-100" : "scale-x-0"
                    }`}
                  />

                  <div className="relative py-5">
                    <RowLink
                      {...(linkProps as any)}
                      onClick={() => {
                        sound.playClick();
                        setOpen(false);
                      }}
                      className="flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mono text-[10px] tracking-[0.2em] transition-colors duration-300 ${
                              isHovered
                                ? "text-[#ffe082]"
                                : "text-[#ede8dd]/45"
                            }`}
                          >
                            {program.index}
                          </span>
                          <span className="font-mono text-[9.5px] tracking-[0.18em] text-[#ede8dd]/50 uppercase">
                            {program.subtitle}
                          </span>
                          {program.badge && (
                            <span className="rounded-full bg-[#efaa1f]/20 px-2 py-0.5 font-mono text-[8.5px] font-semibold tracking-[0.16em] text-[#ffe082] uppercase">
                              {program.badge}
                            </span>
                          )}
                        </div>

                        <h3
                          className={`font-display-caps mt-2 text-2xl leading-[0.94] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-[1.85rem] ${
                            isHovered
                              ? "translate-x-2 text-[#ffe082]"
                              : "translate-x-0 text-[#f2ece0]"
                          }`}
                        >
                          {program.title}
                        </h3>
                      </div>

                      <span
                        className={`mt-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isHovered
                            ? "translate-x-0.5 -translate-y-0.5 border-[#efaa1f] bg-[#efaa1f] text-[#0c0c0b]"
                            : "border-white/15 bg-white/[0.03] text-[#ede8dd]/65"
                        }`}
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </RowLink>

                    {/* Gliding Sub-Links (reveal smoothly on hover) */}
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isHovered
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="mt-3.5 flex flex-wrap items-center gap-2 pl-2">
                          {program.subLinks.map((sub) =>
                            sub.external ? (
                              <a
                                key={sub.label}
                                href={sub.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => {
                                  sound.playClick();
                                  setOpen(false);
                                }}
                                className="inline-flex items-center gap-1 rounded-full border border-[#efaa1f]/40 bg-[#efaa1f]/10 px-3 py-1 font-mono text-[9.5px] tracking-[0.14em] text-[#ffe082] uppercase transition-colors hover:bg-[#efaa1f] hover:text-[#0c0c0b]"
                              >
                                <span>{sub.label}</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </a>
                            ) : (
                              <TransitionLink
                                key={sub.label}
                                href={sub.href}
                                onClick={() => {
                                  sound.playClick();
                                  setOpen(false);
                                }}
                                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[9.5px] tracking-[0.14em] text-[#ede8dd]/80 uppercase transition-colors hover:border-[#efaa1f]/60 hover:text-[#ffe082]"
                              >
                                {sub.label}
                              </TransitionLink>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 font-mono text-[9.5px] tracking-[0.18em] text-[#ede8dd]/45 uppercase">
          <span>COMPTON MAGIC · EST. 1993</span>
          <span>5 PROGRAMS</span>
        </div>
      </aside>
    </>
  );
}

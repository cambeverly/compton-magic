"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { sound } from "@/lib/sound";

gsap.registerPlugin(ScrollTrigger);

interface TransitionContextValue {
  navigate: (href: string) => void;
  prefetch: (href: string) => void;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigate: () => {},
  prefetch: () => {},
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

const ROUTE_TITLES: Record<
  string,
  { title: string; subtitle: string; accent: string }
> = {
  "/": { title: "COMPTON MAGIC", subtitle: "EST. 1993 · HOME", accent: "#efaa1f" },
  "/history": {
    title: "33 YEARS",
    subtitle: "INTERACTIVE DOCUMENTARY",
    accent: "#efaa1f",
  },
  "/academy": {
    title: "MAGIC BOYZ ACADEMY",
    subtitle: "THE MAGIC LAB · CORONA, CA",
    accent: "#f5b82e",
  },
  "/alumni": {
    title: "ALUMNI HALL",
    subtitle: "70+ PROS · 300+ DIVISION I",
    accent: "#d62828",
  },
  "/teams": {
    title: "COMPTON MAGIC 17U",
    subtitle: "2026 ADIDAS 3SSB",
    accent: "#d62828",
  },
  "/community": {
    title: "BEYOND BASKETBALL",
    subtitle: "501(C) COMMUNITY IMPACT",
    accent: "#efaa1f",
  },
  "/media": {
    title: "MAGIC MEDIA",
    subtitle: "DOCUMENTARIES & PODCAST",
    accent: "#d62828",
  },
  "/partners": {
    title: "TRUSTED PARTNERS",
    subtitle: "20+ YEAR GLOBAL ALLIANCES",
    accent: "#efaa1f",
  },
  "/contact": {
    title: "CONTACT US",
    subtitle: "CONNECT WITH THE BROTHERHOOD",
    accent: "#efaa1f",
  },
};

function cleanPath(href: string): string {
  const withoutHash = href.split("#")[0];
  const withoutQuery = withoutHash.split("?")[0];
  if (!withoutQuery || withoutQuery === "/") return "/";
  return withoutQuery.endsWith("/") ? withoutQuery.slice(0, -1) : withoutQuery;
}

function getRouteMeta(href: string) {
  const clean = cleanPath(href);
  return (
    ROUTE_TITLES[clean] || {
      title: "COMPTON MAGIC",
      subtitle: "A BROTHERHOOD THAT LASTS FOREVER",
      accent: "#efaa1f",
    }
  );
}

type TransitionPhase = "idle" | "entering" | "holding" | "exiting";

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const lenisRef = useRef<Lenis | null>(null);
  const phaseRef = useRef<TransitionPhase>("idle");
  const targetPathRef = useRef<string | null>(null);
  const targetHrefRef = useRef<string | null>(null);
  const enterCompleteRef = useRef(false);
  const routeReadyRef = useRef(false);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const enterRafRef = useRef<number | null>(null);
  const settleRaf1Ref = useRef<number | null>(null);
  const settleRaf2Ref = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const curtainRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLSpanElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);

  const [destMeta, setDestMeta] = useState(() => getRouteMeta(pathname || "/"));

  const clearPendingTimers = useCallback(() => {
    if (enterRafRef.current !== null) {
      cancelAnimationFrame(enterRafRef.current);
      enterRafRef.current = null;
    }
    if (settleRaf1Ref.current !== null) {
      cancelAnimationFrame(settleRaf1Ref.current);
      settleRaf1Ref.current = null;
    }
    if (settleRaf2Ref.current !== null) {
      cancelAnimationFrame(settleRaf2Ref.current);
      settleRaf2Ref.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const resetCurtainToIdle = useCallback(() => {
    const curtain = curtainRef.current;
    phaseRef.current = "idle";
    targetPathRef.current = null;
    targetHrefRef.current = null;
    enterCompleteRef.current = false;
    routeReadyRef.current = false;
    activeTlRef.current = null;
    if (curtain) {
      gsap.set(curtain, {
        visibility: "hidden",
        pointerEvents: "none",
        y: 0,
        yPercent: 100,
        force3D: true,
      });
    }
  }, []);

  const runExitWipe = useCallback(() => {
    const curtain = curtainRef.current;
    const glow = glowRef.current;
    const content = contentRef.current;
    const line = lineRef.current;

    if (!curtain || !content) {
      resetCurtainToIdle();
      return;
    }

    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }

    phaseRef.current = "exiting";
    activeTlRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        resetCurtainToIdle();
        ScrollTrigger.refresh();
      },
    });
    activeTlRef.current = tl;

    if (line) {
      tl.to(line, { scaleX: 1, duration: 0.16, ease: "power2.out" }, 0);
    }

    if (glow) {
      tl.to(glow, { opacity: 0, duration: 0.22, ease: "power2.in" }, 0.06);
    }

    tl.to(
      content,
      {
        y: -24,
        opacity: 0,
        duration: 0.24,
        ease: "power3.in",
        force3D: true,
      },
      0.1
    )
      .set(curtain, { pointerEvents: "none" }, 0.2)
      .to(
        curtain,
        {
          yPercent: -100,
          duration: 0.56,
          ease: "power4.inOut",
          force3D: true,
        },
        0.2
      );
  }, [resetCurtainToIdle]);

  const maybeStartExitWipe = useCallback(() => {
    if (
      phaseRef.current === "holding" &&
      enterCompleteRef.current &&
      routeReadyRef.current
    ) {
      runExitWipe();
    }
  }, [runExitWipe]);

  // Position curtain cleanly off-screen on initial mount.
  useEffect(() => {
    resetCurtainToIdle();

    return () => {
      clearPendingTimers();
      activeTlRef.current?.kill();
    };
  }, [clearPendingTimers, resetCurtainToIdle]);

  // Smooth scroll with Lenis synced to GSAP ScrollTrigger
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Reveal new page smoothly when pathname changes
  useEffect(() => {
    const hash = targetHrefRef.current?.includes("#")
      ? targetHrefRef.current.split("#")[1]
      : null;

    if (!hash) {
      window.scrollTo(0, 0);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      }
    }

    if (
      (phaseRef.current === "entering" || phaseRef.current === "holding") &&
      targetPathRef.current &&
      cleanPath(pathname) === targetPathRef.current
    ) {
      // Wait 2 frames for the newly mounted route (including WebGL/3D canvases)
      // to paint and settle before wiping the curtain away.
      if (settleRaf1Ref.current !== null) {
        cancelAnimationFrame(settleRaf1Ref.current);
      }
      if (settleRaf2Ref.current !== null) {
        cancelAnimationFrame(settleRaf2Ref.current);
      }

      settleRaf1Ref.current = requestAnimationFrame(() => {
        settleRaf1Ref.current = null;
        if (hash) {
          const targetEl = document.getElementById(hash);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: "instant" as ScrollBehavior });
          }
        }
        settleRaf2Ref.current = requestAnimationFrame(() => {
          settleRaf2Ref.current = null;
          routeReadyRef.current = true;
          maybeStartExitWipe();
        });
      });

      return;
    }

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(refreshTimer);
  }, [pathname, maybeStartExitWipe]);

  const prefetch = useCallback(
    (href: string) => {
      if (!href || href.startsWith("http") || href.startsWith("mailto:")) return;
      const targetPath = cleanPath(href);
      if (targetPath === cleanPath(pathnameRef.current)) return;
      router.prefetch(href);
    },
    [router]
  );

  const navigate = useCallback(
    (href: string) => {
      if (!href) return;
      if (href.startsWith("http")) {
        window.open(href, "_blank", "noopener,noreferrer");
        return;
      }

      const targetPath = cleanPath(href);
      const currentPath = cleanPath(pathnameRef.current);

      // Same-route click (e.g. clicking active tab or same-page #hash link)
      if (targetPath === currentPath) {
        const hash = href.includes("#") ? href.split("#")[1] : null;
        if (hash) {
          const el = document.getElementById(hash);
          if (el) {
            if (lenisRef.current) {
              lenisRef.current.scrollTo(el);
            } else {
              el.scrollIntoView({ behavior: "smooth" });
            }
          }
        }
        return;
      }

      // Avoid duplicate triggers for the exact same destination already in flight
      if (
        (phaseRef.current === "entering" || phaseRef.current === "holding") &&
        targetPathRef.current === targetPath
      ) {
        return;
      }

      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (mq.matches) {
        router.push(href);
        return;
      }

      const curtain = curtainRef.current;
      const glow = glowRef.current;
      const content = contentRef.current;
      const title = titleRef.current;
      const line = lineRef.current;

      if (!curtain || !content) {
        router.push(href);
        return;
      }

      // If user clicked a new tab while the curtain is already holding on screen,
      // redirect smoothly to the new destination without restarting from bottom.
      if (phaseRef.current === "holding") {
        targetPathRef.current = targetPath;
        targetHrefRef.current = href;
        routeReadyRef.current = false;
        setDestMeta(getRouteMeta(href));
        router.push(href);
        return;
      }

      // Cancel any in-progress exit wipe or pending timers so every tab click gets a full wipe
      clearPendingTimers();
      activeTlRef.current?.kill();
      gsap.killTweensOf([curtain, glow, content, title, line]);

      phaseRef.current = "entering";
      targetPathRef.current = targetPath;
      targetHrefRef.current = href;
      enterCompleteRef.current = false;
      routeReadyRef.current = false;

      setDestMeta(getRouteMeta(href));
      router.prefetch(href);
      sound.playTransition();

      // Wait 1 animation frame so React commits the new tab's title/subtitle/accent
      // before the curtain becomes visible and starts wiping upward.
      enterRafRef.current = requestAnimationFrame(() => {
        enterRafRef.current = null;

        gsap.set(curtain, {
          visibility: "visible",
          pointerEvents: "auto",
          y: 0,
          yPercent: 100,
          force3D: true,
        });
        if (glow) gsap.set(glow, { opacity: 0 });
        gsap.set(content, { y: 24, opacity: 0, force3D: true });
        if (title) gsap.set(title, { yPercent: 110, force3D: true });
        if (line) gsap.set(line, { scaleX: 0, transformOrigin: "left center" });

        let pushed = false;
        const triggerPush = () => {
          if (pushed) return;
          pushed = true;
          const dest = targetHrefRef.current || href;
          router.push(dest);
        };

        const tl = gsap.timeline({
          onComplete: () => {
            triggerPush();
            phaseRef.current = "holding";
            enterCompleteRef.current = true;

            // Safety fallback so curtain can never get permanently stuck
            safetyTimerRef.current = window.setTimeout(() => {
              if (phaseRef.current === "holding") {
                routeReadyRef.current = true;
                runExitWipe();
              }
            }, 3500);

            maybeStartExitWipe();
          },
        });
        activeTlRef.current = tl;

        tl.to(
          curtain,
          {
            yPercent: 0,
            duration: 0.48,
            ease: "power4.inOut",
            force3D: true,
          },
          0
        )
          .call(triggerPush, undefined, 0.48)
          .to(
            glow,
            {
              opacity: 1,
              duration: 0.4,
              ease: "power2.out",
            },
            0.16
          )
          .to(
            content,
            {
              y: 0,
              opacity: 1,
              duration: 0.34,
              ease: "power3.out",
              force3D: true,
            },
            0.16
          )
          .to(
            title,
            {
              yPercent: 0,
              duration: 0.38,
              ease: "power4.out",
              force3D: true,
            },
            0.18
          )
          .to(
            line,
            {
              scaleX: 0.65,
              duration: 0.36,
              ease: "power2.inOut",
            },
            0.2
          );
      });
    },
    [clearPendingTimers, maybeStartExitWipe, router, runExitWipe]
  );

  return (
    <TransitionContext.Provider value={{ navigate, prefetch }}>
      {children}

      {/* Cinematic GSAP Shutter Curtain Transition */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[110] flex items-center justify-center overflow-hidden bg-[#0a0a09] will-change-transform"
        style={{ visibility: "hidden", transform: "translate3d(0, 100%, 0)" }}
      >
        {/* Subtle matte texture */}
        <div className="texture-noise absolute inset-0 opacity-[0.26] mix-blend-overlay" />

        {/* Unclipped soft radial arena bloom (fades cleanly in/out so curtain edges never slice it) */}
        <div
          ref={glowRef}
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{
            background: `radial-gradient(closest-side at 50% 50%, ${destMeta.accent}22 0%, ${destMeta.accent}0c 42%, transparent 82%)`,
          }}
        />

        {/* Center Editorial Lockup */}
        <div
          ref={contentRef}
          className="relative z-10 flex flex-col items-center px-6 text-center"
        >
          <img
            src="/images/brand/crest.png"
            alt=""
            className="h-[62px] w-[62px] object-contain"
          />

          <p className="meta mt-5 text-[10px] tracking-[0.22em] text-[#efaa1f]">
            {destMeta.subtitle}
          </p>

          <div className="mt-2 overflow-hidden">
            <span
              ref={titleRef}
              className="font-display-caps block text-4xl text-[#f2ece0] sm:text-6xl"
            >
              {destMeta.title}
            </span>
          </div>

          <div className="mt-6 h-[2px] w-44 overflow-hidden rounded-full bg-white/12">
            <div
              ref={lineRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#efaa1f] via-[#ffe082] to-[#d62828]"
            />
          </div>
        </div>
      </div>
    </TransitionContext.Provider>
  );
}

export const TransitionLink = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
>(function TransitionLink(
  { href, children, className, onClick, onMouseEnter, ...rest },
  ref
) {
  const { navigate, prefetch } = usePageTransition();

  return (
    <a
      ref={ref}
      href={href}
      className={className}
      onMouseEnter={(e) => {
        prefetch(href);
        onMouseEnter?.(e);
      }}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (href.startsWith("http") || href.startsWith("mailto:")) return;
        e.preventDefault();
        sound.playClick();
        onClick?.(e);
        navigate(href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
});

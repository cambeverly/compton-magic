"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function SitePreloader() {
  const [mounted, setMounted] = useState(true);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Stage 1: Drawn Inner Gold Ring + Star Badge (exact 41.62% inner ring ratio)
  const starGroupRef = useRef<HTMLDivElement | null>(null);
  const starRingRef = useRef<SVGCircleElement | null>(null);
  const starRingSvgRef = useRef<SVGSVGElement | null>(null);
  const starImgRef = useRef<HTMLImageElement | null>(null);

  // Stage 2: Radial Crest Unfurl (SVG mask circle + leading gold sweep ring from 41.62% -> 100%)
  const crestRevealCircleRef = useRef<SVGCircleElement | null>(null);
  const crestSweepRingRef = useRef<SVGCircleElement | null>(null);
  const crestSvgWrapRef = useRef<SVGSVGElement | null>(null);

  // Exit: Pure-GPU Golden Iris Portal + Pre-blurred Overlay Dissolve (zero per-frame SVG mask / blur repaints)
  const irisBackdropRef = useRef<SVGSVGElement | null>(null);
  const irisPathRef = useRef<SVGPathElement | null>(null);
  const innerDiskRef = useRef<HTMLDivElement | null>(null);
  const irisRingRef = useRef<SVGCircleElement | null>(null);
  const overlayDissolveRef = useRef<HTMLImageElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const dismissNow = () => {
    if (!rootRef.current) return;
    tlRef.current?.kill();
    gsap.to(rootRef.current, {
      opacity: 0,
      duration: 0.32,
      ease: "power2.inOut",
      onComplete: () => setMounted(false),
    });
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMounted(false);
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    let cancelled = false;

    if (starRingRef.current) {
      const len = starRingRef.current.getTotalLength();
      gsap.set(starRingRef.current, {
        strokeDasharray: len,
        strokeDashoffset: len,
        opacity: 1,
      });
    }

    gsap.set(starGroupRef.current, { opacity: 1 });
    gsap.set(starRingSvgRef.current, { opacity: 1 });
    gsap.set(starImgRef.current, { opacity: 0 });
    gsap.set(crestSvgWrapRef.current, { opacity: 1 });
    gsap.set(crestSweepRingRef.current, { opacity: 0 });
    gsap.set(overlayDissolveRef.current, { opacity: 0, scale: 1, force3D: true });

    // Radial crest unmask proxy in 0..200 viewBox space:
    // Inner gold ring of gold-crest-full.png is at r = 39.55 (out of 100); outer edge is r = 100.
    const unfurlProxy = { r: 39.55 };
    const syncUnfurl = () => {
      const rStr = unfurlProxy.r.toFixed(2);
      crestRevealCircleRef.current?.setAttribute("r", rStr);
      crestSweepRingRef.current?.setAttribute("r", rStr);
    };
    syncUnfurl();
    // Hide the crest completely until the radial unfurl begins
    crestRevealCircleRef.current?.setAttribute("r", "0");

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxRadius = Math.hypot(vw / 2, vh / 2) * 1.08;
    const startRadius = Math.min(vw * 0.48, 210) * 0.4902;

    // Configure static GPU-composited iris backdrop once (even-odd hole at startRadius).
    // Scaling this static layer via transform: scale() avoids re-rasterizing a full-screen SVG <mask> every frame.
    const backdropSize = Math.ceil(maxRadius * 2.1);
    const half = backdropSize / 2;
    if (irisBackdropRef.current && irisPathRef.current) {
      irisBackdropRef.current.setAttribute(
        "viewBox",
        `0 0 ${backdropSize} ${backdropSize}`
      );
      irisBackdropRef.current.style.width = `${backdropSize}px`;
      irisBackdropRef.current.style.height = `${backdropSize}px`;
      irisBackdropRef.current.style.transform =
        "translate3d(-50%, -50%, 0) scale(1)";

      const r = startRadius;
      irisPathRef.current.setAttribute(
        "d",
        `M 0 0 H ${backdropSize} V ${backdropSize} H 0 Z M ${half} ${
          half - r
        } A ${r} ${r} 0 1 0 ${half} ${half + r} A ${r} ${r} 0 1 0 ${half} ${
          half - r
        } Z`
      );
    }

    if (innerDiskRef.current) {
      const diskSize = Math.ceil(startRadius * 2 + 4);
      innerDiskRef.current.style.width = `${diskSize}px`;
      innerDiskRef.current.style.height = `${diskSize}px`;
      gsap.set(innerDiskRef.current, { opacity: 1 });
    }

    const endScale = maxRadius / startRadius;
    const irisProxy = { p: 0 };
    const syncIris = () => {
      const s = 1 + irisProxy.p * (endScale - 1);
      if (irisBackdropRef.current) {
        irisBackdropRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${s.toFixed(
          4
        )})`;
      }
      irisRingRef.current?.setAttribute("r", (startRadius * s).toFixed(1));
    };
    syncIris();
    gsap.set(irisRingRef.current, { opacity: 0 });

    const preload = (src: string) =>
      new Promise<void>((resolve) => {
        const im = new Image();
        im.src = src;
        if (im.decode) {
          im.decode().then(() => resolve()).catch(() => resolve());
        } else {
          im.onload = () => resolve();
          im.onerror = () => resolve();
        }
      });

    Promise.all([
      preload("/images/brand/preloader/gold-star.png"),
      preload("/images/brand/preloader/gold-crest-full.png"),
      new Promise<void>((r) => window.setTimeout(r, 100)),
    ]).then(() => {
      if (cancelled) return;

      const tl = gsap.timeline({
        onComplete: () => setMounted(false),
      });
      tlRef.current = tl;

      // =========================================================
      // 0.00s -> 0.72s: INNER GOLD RING DRAWS 360° -> STAR APPEARS
      // =========================================================
      tl.to(
        starRingRef.current,
        {
          strokeDashoffset: 0,
          duration: 0.5,
          ease: "power2.inOut",
        },
        0.04
      )
        .to(
          starImgRef.current,
          {
            opacity: 1,
            duration: 0.44,
            ease: "sine.inOut",
          },
          0.32
        )
        .to(
          starRingSvgRef.current,
          {
            opacity: 0,
            duration: 0.24,
            ease: "sine.inOut",
          },
          0.52
        );

      // =========================================================
      // 0.78s -> 1.40s: RADIAL UNFURL MERGE (INNER RING SWEEPS OUT TO FULL CREST)
      // =========================================================
      // Start radial mask right at the 41.62% gold ring (r=39.55 in 200x200 viewBox)
      tl.set(unfurlProxy, { r: 39.55, onComplete: syncUnfurl }, 0.78)
        .to(
          crestSweepRingRef.current,
          { opacity: 1, duration: 0.1, ease: "none" },
          0.78
        )
        // Leading gold ring sweeps smoothly outward from the Star ring (39.55 -> 100),
        // physically unveiling COMPTON MAGIC & EQUALITY/PEACE/JUSTICE/CHANGE from behind it
        .to(
          unfurlProxy,
          {
            r: 100,
            duration: 0.62,
            ease: "power3.inOut",
            onUpdate: syncUnfurl,
          },
          0.78
        )
        // As the outer crest unfurls, the Star core smoothly blends into the basketball + star center
        .to(
          starGroupRef.current,
          {
            opacity: 0,
            duration: 0.36,
            ease: "power2.inOut",
          },
          0.88
        )
        .to(
          crestSweepRingRef.current,
          { opacity: 0, duration: 0.14, ease: "power2.out" },
          1.3
        );

      // =========================================================
      // EXIT (1.38s -> 2.76s): PURE-GPU GOLDEN IRIS PORTAL + OVERLAY BLUR DISSOLVE
      // =========================================================
      const exitStart = 1.38;

      tl.to(
        irisRingRef.current,
        { opacity: 1, duration: 0.14, ease: "power2.out" },
        exitStart
      )
        // Smoothly dissolve the inner black backing behind the crest (zero 1-frame flash)
        .to(
          innerDiskRef.current,
          { opacity: 0, duration: 0.28, ease: "power2.out" },
          exitStart + 0.02
        )
        // Sharp crest scales smoothly and hands off into the pre-blurred overlay layer
        .to(
          stageRef.current,
          {
            scale: 1.58,
            opacity: 0,
            duration: 0.52,
            ease: "power2.inOut",
            force3D: true,
          },
          exitStart + 0.02
        )
        // Pre-blurred overlay double-exposure layer (static blur cached on GPU -> zero per-frame blur repaints)
        .to(
          overlayDissolveRef.current,
          {
            scale: 1.58,
            duration: 0.92,
            ease: "power2.inOut",
            force3D: true,
          },
          exitStart + 0.02
        )
        .to(
          overlayDissolveRef.current,
          {
            opacity: 0.9,
            duration: 0.24,
            ease: "power2.out",
          },
          exitStart + 0.02
        )
        .to(
          overlayDissolveRef.current,
          {
            opacity: 0,
            duration: 0.68,
            ease: "power2.inOut",
          },
          exitStart + 0.26
        )
        // Frame-locked GPU scale of the black iris hole + crisp vector gold ring
        .to(
          irisProxy,
          {
            p: 1,
            duration: 1.38,
            ease: "power3.inOut",
            onUpdate: syncIris,
          },
          exitStart + 0.02
        )
        .to(
          irisRingRef.current,
          {
            opacity: 0,
            duration: 0.55,
            ease: "power2.out",
          },
          exitStart + 0.88
        );
    });

    return () => {
      cancelled = true;
      tlRef.current?.kill();
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading Compton Magic"
      onClick={dismissNow}
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden select-none"
    >
      {/* PURE-GPU BLACK IRIS BACKDROP (static even-odd hole scaled via transform: scale) */}
      <svg
        ref={irisBackdropRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 will-change-transform"
        style={{
          width: "2400px",
          height: "2400px",
          transform: "translate3d(-50%, -50%, 0) scale(1)",
        }}
      >
        <path ref={irisPathRef} fill="#0c0c0b" fillRule="evenodd" d="M 0 0 H 2400 V 2400 H 0 Z" />
      </svg>

      {/* INNER BLACK BACKING BEHIND CREST (seals the center hole until exitStart) */}
      <div
        ref={innerDiskRef}
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full bg-[#0c0c0b] will-change-[opacity]"
        style={{
          width: "min(48vw, 210px)",
          height: "min(48vw, 210px)",
        }}
      />

      {/* CRISP VECTOR GOLD PORTAL RING (no SVG mask — pure lightweight stroke) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
      >
        <circle
          ref={irisRingRef}
          cx="50%"
          cy="50%"
          r="0"
          fill="none"
          stroke="#e5a324"
          strokeWidth="2"
          style={{ opacity: 0 }}
        />
      </svg>

      {/* PRE-BLURRED OVERLAY DISSOLVE LAYER (static GPU-cached blur, blends directly with live hero) */}
      <img
        ref={overlayDissolveRef}
        src="/images/brand/preloader/gold-crest-full.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute z-[9] object-contain will-change-transform"
        style={{
          width: "min(48vw, 210px)",
          height: "min(48vw, 210px)",
          opacity: 0,
          mixBlendMode: "overlay",
          filter: "blur(14px)",
        }}
      />

      {/* CENTER STAGE */}
      <div
        ref={stageRef}
        className="relative z-10 flex items-center justify-center will-change-transform"
        style={{
          width: "min(48vw, 210px)",
          height: "min(48vw, 210px)",
        }}
      >
        {/* STAGE 2 (UNDERNEATH): FULL CREST RADIALLY UNMASKED FROM THE 41.62% RING OUTWARD */}
        <svg
          ref={crestSvgWrapRef}
          viewBox="0 0 200 200"
          aria-label="Compton Magic"
          className="absolute inset-0 h-full w-full overflow-visible"
          style={{ opacity: 0 }}
        >
          <defs>
            <mask id="cm-crest-unfurl-mask">
              <circle
                ref={crestRevealCircleRef}
                cx="100"
                cy="100"
                r="0"
                fill="white"
              />
            </mask>
          </defs>

          <image
            href="/images/brand/preloader/gold-crest-full.png"
            x="0"
            y="0"
            width="200"
            height="200"
            preserveAspectRatio="xMidYMid meet"
            mask="url(#cm-crest-unfurl-mask)"
          />

          {/* Leading gold sweep ring riding the exact unmasking edge (39.55 -> 100) */}
          <circle
            ref={crestSweepRingRef}
            cx="100"
            cy="100"
            r="39.55"
            fill="none"
            stroke="#e5a324"
            strokeWidth="2.4"
            style={{ opacity: 0 }}
          />
        </svg>

        {/* STAGE 1 (ON TOP): DRAWN INNER GOLD RING + STAR AT EXACT 41.62% RATIO */}
        <div
          ref={starGroupRef}
          className="absolute flex items-center justify-center will-change-transform"
          style={{ width: "41.62%", height: "41.62%", opacity: 0 }}
        >
          <svg
            ref={starRingSvgRef}
            viewBox="0 0 200 200"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            style={{ opacity: 0 }}
          >
            <circle
              ref={starRingRef}
              cx="100"
              cy="100"
              r="95"
              fill="none"
              stroke="#e5a324"
              strokeWidth="6.1"
              strokeLinecap="round"
              transform="rotate(-90 100 100)"
            />
          </svg>

          <img
            ref={starImgRef}
            src="/images/brand/preloader/gold-star.png"
            alt=""
            className="relative h-full w-full object-contain"
            style={{ opacity: 0 }}
          />
        </div>
      </div>
    </div>
  );
}

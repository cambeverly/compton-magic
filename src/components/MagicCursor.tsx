"use client";

import React, { useEffect, useRef } from "react";

/**
 * Custom Compton Magic Gold-Star Ring Cursor.
 * - Crisp 5-point gold star locked 1:1 to the pointer (zero input lag)
 * - Gold-rimmed obsidian circle that trails with silky exponential damping
 * - Expands and rotates subtly on interactive elements; auto-disabled on touch
 */
export function MagicCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const starRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const isFine =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFine) return;

    const ring = ringRef.current;
    const star = starRef.current;
    if (!ring || !star) return;

    document.documentElement.classList.add("cm-custom-cursor");

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let hovering = false;
    let pressing = false;
    let overInput = false;
    let prevTime = performance.now();
    let rafId = 0;

    const updateStates = () => {
      const show = visible && !overInput;
      ring.style.opacity = show ? "1" : "0";
      star.style.opacity = show ? "1" : "0";
      ring.dataset.hover = hovering ? "true" : "false";
      ring.dataset.press = pressing ? "true" : "false";
      star.dataset.hover = hovering ? "true" : "false";
      star.dataset.press = pressing ? "true" : "false";
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        visible = true;
      }

      const el = e.target as HTMLElement | null;
      overInput = Boolean(el?.closest("input, textarea, select, [contenteditable]"));
      hovering = Boolean(
        el?.closest(
          'a, button, [role="button"], [role="img"], [data-cursor="interactive"]'
        )
      );
      star.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      updateStates();
    };

    const onDown = () => {
      pressing = true;
      updateStates();
    };

    const onUp = () => {
      pressing = false;
      updateStates();
    };

    const onLeave = () => {
      visible = false;
      pressing = false;
      updateStates();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - prevTime) / 1000));
      prevTime = now;

      const k = 1 - Math.exp(-18 * dt);
      ringX += (targetX - ringX) * k;
      ringY += (targetY - ringY) * k;

      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("cm-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      {/* Trailing gold-rimmed obsidian badge circle */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="cm-cursor-ring pointer-events-none fixed top-0 left-0 z-[9998] opacity-0"
      />
      {/* Instant 1:1 5-point Compton Magic gold star */}
      <div
        ref={starRef}
        aria-hidden="true"
        className="cm-cursor-star pointer-events-none fixed top-0 left-0 z-[9999] opacity-0"
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="cm-cursor-star-svg block"
        >
          <path d="M12 1.8l3.09 6.62 7.26.92-5.34 5.03 1.38 7.2L12 18.02l-6.39 3.55 1.38-7.2-5.34-5.03 7.26-.92L12 1.8z" />
        </svg>
      </div>
    </>
  );
}

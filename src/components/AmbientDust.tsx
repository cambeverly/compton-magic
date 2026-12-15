"use client";

import React, { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  gold: boolean;
}

export function AmbientDust() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const count = Math.min(54, Math.floor((w * h) / 28000));
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.08 - Math.random() * 0.22,
      r: 2.4 + Math.random() * 2.2, // Soft dust, >= 2.4px
      alpha: 0.08 + Math.random() * 0.16,
      gold: Math.random() > 0.55,
    }));

    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, lastX: 0, lastY: 0 };

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e: MouseEvent) => {
      mouse.vx = e.clientX - mouse.lastX;
      mouse.vy = e.clientY - mouse.lastY;
      mouse.lastX = e.clientX;
      mouse.lastY = e.clientY;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove, { passive: true });

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, w, h);

      const speed = Math.min(28, Math.hypot(mouse.vx, mouse.vy));
      mouse.vx *= 0.88;
      mouse.vy *= 0.88;

      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 160 && dist > 1) {
          const force = ((160 - dist) / 160) * (0.25 + speed * 0.045);
          p.vx += (dx / dist) * force * 0.14;
          p.vy += (dy / dist) * force * 0.14;
        }

        // Gentle drag back to drift
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 - 0.003;

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 1.8);
        if (p.gold) {
          grad.addColorStop(0, `rgba(255, 224, 130, ${p.alpha})`);
          grad.addColorStop(1, "rgba(239, 170, 31, 0)");
        } else {
          grad.addColorStop(0, `rgba(237, 232, 221, ${p.alpha * 0.75})`);
          grad.addColorStop(1, "rgba(237, 232, 221, 0)");
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] opacity-90"
    />
  );
}

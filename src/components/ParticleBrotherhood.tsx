"use client";

import React, { useEffect, useRef, useState } from "react";
import { sound } from "@/lib/sound";

/**
 * Interactive WebGL 3D Particle Foil Brotherhood Logo.
 * Combines bev.studio's LOOSE particle tear/throw/crawl-home GPU physics
 * with dramatic full-section 3D tilt, deep burnished gritty gold grains,
 * and a live diagonal metallic foil specular sweep in the shader.
 */

const FEEL = {
  friction: 0.86,
  radius: 0.13,
  crawl: 0.075,
  rip: 0.085,
  toss: 0.18,
  flow: 0.88,
};

const REST_SCALE = 0.92;
const DISP_REVEAL = 8;

const VERT = `
precision highp float;
attribute vec2 aPos;
attribute float aZ;
attribute float aSize;
attribute vec3 aColor;
attribute float aDisp;

uniform vec2 uRes;
uniform float uDpr;
uniform vec2 uCenter;
uniform vec2 uLogoSize;
uniform float uFocal;
uniform float uRotX;
uniform float uRotY;
uniform float uZPop;
uniform float uReach;
uniform float uSpot;
uniform float uStrength;

varying vec3 vColor;
varying float vLight;
varying float vSheen;
varying float vDisp;

void main() {
  vec2 c = aPos - uCenter;
  float w = 1.0 - smoothstep(uReach, uReach * 2.2, length(c));

  float cy = cos(uRotY * w);
  float sy = sin(uRotY * w);
  float cx = cos(uRotX * w);
  float sx = sin(uRotX * w);

  float x1 = c.x * cy + aZ * sy;
  float z1 = -c.x * sy + aZ * cy;
  float y1 = c.y * cx - z1 * sx;
  float z2 = c.y * sx + z1 * cx - uZPop * w;

  float persp = uFocal / max(uFocal + z2, uFocal * 0.32);
  vec2 p = uCenter + vec2(x1, y1) * persp;
  vec2 clip = (p / uRes) * 2.0 - 1.0;

  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = max(aSize * persp * uDpr, 1.0);

  // Diagonal 114deg metallic foil specular sweep across the lettering
  vec2 norm = c / max(uLogoSize, vec2(1.0));
  float diag = dot(norm, vec2(0.9135, 0.4067)) + 0.5;
  float ridge = exp(-pow((diag - uSpot) / 0.14, 2.0));

  vColor = aColor;
  vLight = clamp(1.0 + (persp - 1.0) * 4.2, 0.78, 1.24);
  vSheen = ridge * (0.14 + 0.86 * uStrength);
  vDisp = aDisp;
}`;

const FRAG = `
precision mediump float;
varying vec3 vColor;
varying float vLight;
varying float vSheen;
varying float vDisp;

void main() {
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  float alpha = 1.0 - smoothstep(0.34, 0.5, d);
  if (alpha < 0.01) discard;

  // Deep burnished gold base + hot champagne-gold specular foil ridge + tumble glint
  vec3 base = vColor * vLight;
  vec3 champagne = vec3(1.0, 0.91, 0.64);
  vec3 foil = mix(base, champagne, clamp(vSheen * 0.68 + vDisp * 0.22, 0.0, 0.82));
  vec3 color = clamp(foil * (1.0 + vSheen * 0.32), 0.0, 1.0);

  gl_FragColor = vec4(color * alpha, alpha);
}`;

const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface ParticleBrotherhoodProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  src?: string;
  alt?: string;
  className?: string;
  bleed?: number;
}

export function ParticleBrotherhood({
  sectionRef,
  src = "/images/brand/brotherhood-lettering.png",
  alt = "A Brotherhood That Lasts Forever — Compton Magic",
  className = "",
  bleed = 1.4,
}: ParticleBrotherhoodProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFallback(true);
      return;
    }

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const gl = canvas.getContext("webgl", {
      antialias: false,
      premultipliedAlpha: true,
    });
    if (!gl) {
      setFallback(true);
      return;
    }

    const compile = (type: number, source: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      return sh;
    };
    const vertSh = compile(gl.VERTEX_SHADER, VERT);
    const fragSh = compile(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vertSh);
    gl.attachShader(prog, fragSh);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }
    gl.useProgram(prog);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const locPos = gl.getAttribLocation(prog, "aPos");
    const locZ = gl.getAttribLocation(prog, "aZ");
    const locSize = gl.getAttribLocation(prog, "aSize");
    const locColor = gl.getAttribLocation(prog, "aColor");
    const locDisp = gl.getAttribLocation(prog, "aDisp");

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uDpr = gl.getUniformLocation(prog, "uDpr");
    const uCenter = gl.getUniformLocation(prog, "uCenter");
    const uLogoSize = gl.getUniformLocation(prog, "uLogoSize");
    const uFocal = gl.getUniformLocation(prog, "uFocal");
    const uRotX = gl.getUniformLocation(prog, "uRotX");
    const uRotY = gl.getUniformLocation(prog, "uRotY");
    const uZPop = gl.getUniformLocation(prog, "uZPop");
    const uReach = gl.getUniformLocation(prog, "uReach");
    const uSpot = gl.getUniformLocation(prog, "uSpot");
    const uStrength = gl.getUniformLocation(prog, "uStrength");

    const bufPos = gl.createBuffer();
    const bufSize = gl.createBuffer();
    const bufColor = gl.createBuffer();
    const bufZ = gl.createBuffer();
    const bufDisp = gl.createBuffer();

    let raf = 0;
    let started = false;
    let visible = true;
    let disposed = false;
    let W = 0;
    let H = 0;
    let MW = 0;
    let MH = 0;
    let offX = 0;
    let offY = 0;
    let dpr = 1;
    let count = 0;
    let repelR = 72;
    let img: HTMLImageElement | null = null;

    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let hx = new Float32Array(0);
    let hy = new Float32Array(0);
    let baseSize = new Float32Array(0);
    let gpuPos = new Float32Array(0);
    let gpuSize = new Float32Array(0);
    let gpuDisp = new Float32Array(0);

    const mouse = { x: -1e5, y: -1e5, clientX: 0, clientY: 0, active: false, canInteract: false };
    const cursor = { mx: 0, my: 0, vx: 0, vy: 0 };

    let smoothX = 0;
    let smoothY = 0;
    let strength = 0;
    let sway = Math.random() * 100;
    let prevTime = performance.now();

    const sample = () => {
      if (!img) return;
      const rect = wrap.getBoundingClientRect();
      MW = Math.max(1, Math.round(rect.width));
      MH = Math.max(1, Math.round(rect.height));

      const padX = Math.round(MW * bleed);
      const padY = Math.round(MH * bleed);
      W = MW + padX * 2;
      H = MH + padY * 2;
      offX = padX;
      offY = padY;

      Object.assign(canvas.style, {
        left: `${-offX}px`,
        top: `${-offY}px`,
        width: `${W}px`,
        height: `${H}px`,
      });

      const rawDpr = Math.min(window.devicePixelRatio || 1, 2);
      const maxDim = 4096;
      dpr = Math.min(rawDpr, maxDim / Math.max(W, H, 1));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, W, H);
      gl.uniform1f(uDpr, dpr);
      gl.uniform2f(uCenter, offX + MW / 2, offY + MH / 2);
      gl.uniform2f(uLogoSize, MW, MH);
      gl.uniform1f(uFocal, MW * 1.05);
      gl.uniform1f(uReach, MW * 0.95);

      const sampleScale = Math.min(rawDpr, 2);
      const offW = Math.max(1, Math.round(MW * sampleScale));
      const offH = Math.max(1, Math.round(MH * sampleScale));
      const off = document.createElement("canvas");
      off.width = offW;
      off.height = offH;
      const octx = off.getContext("2d", { willReadFrequently: true })!;
      octx.clearRect(0, 0, offW, offH);
      octx.drawImage(img, 0, 0, offW, offH);
      const data = octx.getImageData(0, 0, offW, offH).data;
      const solid = (x: number, y: number) => data[(y * offW + x) * 4 + 3] > 140;

      const budget = MW < 520 ? 75000 : 120000;
      let step = 1;
      const countFor = (st: number) => {
        let n = 0;
        for (let y = 0; y < offH; y += st) {
          for (let x = 0; x < offW; x += st) {
            if (solid(x, y)) n++;
          }
        }
        return n;
      };
      while (countFor(step) > budget && step < 12) step++;

      count = countFor(step);
      px = new Float32Array(count);
      py = new Float32Array(count);
      vx = new Float32Array(count);
      vy = new Float32Array(count);
      hx = new Float32Array(count);
      hy = new Float32Array(count);
      baseSize = new Float32Array(count);
      gpuPos = new Float32Array(count * 2);
      gpuSize = new Float32Array(count);
      gpuDisp = new Float32Array(count);
      const colorArr = new Float32Array(count * 3);
      const zArr = new Float32Array(count);

      const stepCss = step / sampleScale;
      let i = 0;
      for (let y = 0; y < offH; y += step) {
        for (let x = 0; x < offW; x += step) {
          if (!solid(x, y) || i >= count) continue;
          const jitter = stepCss * 0.22;
          const gx = offX + x / sampleScale + (Math.random() - 0.5) * jitter;
          const gy = offY + y / sampleScale + (Math.random() - 0.5) * jitter;
          hx[i] = gx;
          hy[i] = gy;
          baseSize[i] =
            Math.max(stepCss * 1.18, 0.85) * (0.9 + Math.random() * 0.2);

          // Organic gritty asphalt / distressed print grain baked into deep burnished gold
          const n1 = Math.sin(x * 0.19 + y * 0.13) * Math.cos(x * 0.07 - y * 0.21);
          const n2 = Math.sin(x * 0.43 - y * 0.37);
          const gritCluster = 0.8 + n1 * 0.16 + n2 * 0.08;
          const micro = 0.82 + Math.random() * 0.32;
          const shade = clamp(gritCluster * micro, 0.46, 1.15);

          // Deep 24K burnished championship gold (#d68912 base)
          const r = 0.85 * shade;
          const g = 0.54 * shade * (0.94 + Math.random() * 0.1);
          const b = 0.075 * shade;

          colorArr[i * 3] = clamp(r, 0, 1);
          colorArr[i * 3 + 1] = clamp(g, 0, 1);
          colorArr[i * 3 + 2] = clamp(b, 0, 1);

          // Crisp 3D brushstroke thickness without blurring letter counters
          zArr[i] = (Math.random() - 0.5) * 10 + n1 * 2.5;
          i++;
        }
      }
      count = i;
      repelR = Math.max(36, MW * FEEL.radius);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufColor);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        colorArr.subarray(0, count * 3),
        gl.STATIC_DRAW
      );
      gl.bindBuffer(gl.ARRAY_BUFFER, bufZ);
      gl.bufferData(gl.ARRAY_BUFFER, zArr.subarray(0, count), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufPos);
      gl.bufferData(gl.ARRAY_BUFFER, count * 2 * 4, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufSize);
      gl.bufferData(gl.ARRAY_BUFFER, count * 4, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufDisp);
      gl.bufferData(gl.ARRAY_BUFFER, count * 4, gl.DYNAMIC_DRAW);
    };

    const scatter = (cx?: number, cy?: number) => {
      for (let i = 0; i < count; i++) {
        if (cx === undefined || cy === undefined) {
          px[i] = hx[i] + (Math.random() - 0.5) * MW * 0.22;
          py[i] = hy[i] + (Math.random() - 0.5) * MH * 0.22;
          vx[i] = (Math.random() - 0.5) * 1.6;
          vy[i] = (Math.random() - 0.5) * 1.6;
        } else {
          const dx = px[i] - cx;
          const dy = py[i] - cy;
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          const kick =
            (Math.random() * 4.2 + 1.8) * Math.max(0.15, 1 - d / (MW * 0.45));
          vx[i] += (dx / d) * kick + (Math.random() - 0.5) * 0.8;
          vy[i] += (dy / d) * kick + (Math.random() - 0.5) * 0.8;
        }
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.004, (now - prevTime) / 1000));
      prevTime = now;

      const r2 = repelR * repelR;
      cursor.vx = cursor.vx * 0.54 + cursor.mx * 0.46;
      cursor.vy = cursor.vy * 0.54 + cursor.my * 0.46;
      cursor.mx = cursor.my = 0;
      const speed = Math.hypot(cursor.vx, cursor.vy);

      sway += dt;

      // Full-section continuous proximity tracking (stronger the closer you get to the logo)
      let targetX = Math.sin(sway * 0.55) * 0.14;
      let targetY = Math.cos(sway * 0.42) * 0.1;
      let targetStrength = 0;

      const sectionEl = sectionRef.current;
      if (mouse.active && mouse.canInteract && sectionEl) {
        const sRect = sectionEl.getBoundingClientRect();
        const wRect = wrap.getBoundingClientRect();
        const inSection =
          mouse.clientX >= sRect.left &&
          mouse.clientX <= sRect.right &&
          mouse.clientY >= sRect.top &&
          mouse.clientY <= sRect.bottom;

        if (inSection && wRect.width > 0 && wRect.height > 0) {
          const cx = wRect.left + wRect.width / 2;
          const cy = wRect.top + wRect.height / 2;

          targetX = Math.tanh(((mouse.clientX - cx) / (wRect.width * 0.68)) * 1.15);
          targetY = Math.tanh(((mouse.clientY - cy) / (wRect.height * 0.68)) * 1.15);

          const dist = Math.hypot(
            (mouse.clientX - cx) / (sRect.width * 0.52),
            (mouse.clientY - cy) / (sRect.height * 0.52)
          );
          const rawProx = clamp(1 - Math.max(0, dist - 0.16) / 0.96, 0, 1);
          const smoothProx = rawProx * rawProx * (3 - 2 * rawProx);
          targetStrength = lerp(0.24, 1, smoothProx);
        }
      }

      const kTilt = 1 - Math.exp(-8 * dt);
      smoothX += (targetX - smoothX) * kTilt;
      smoothY += (targetY - smoothY) * kTilt;

      const kStr = 1 - Math.exp(-8.5 * dt);
      strength = lerp(strength, targetStrength, kStr);

      // Dramatic 3D Foil Tilt angles + Z-pop closer toward viewer
      const rotY = smoothX * lerp(-0.16, -0.44, strength);
      const rotX = smoothY * lerp(0.12, 0.34, strength);
      const zPop = MW * 0.15 * strength;
      const spot = 0.5 + 0.36 * smoothX + 0.06 * smoothY;

      const softLimit = Math.max(16, MW * 0.055);

      for (let i = 0; i < count; i++) {
        const tx = hx[i];
        const ty = hy[i];

        const dx = px[i] - mouse.x;
        const dy = py[i] - mouse.y;
        const d2 = dx * dx + dy * dy;
        let fx = 0;
        let fy = 0;

        if (d2 < r2 && speed > 0.35) {
          const d = Math.sqrt(d2) || 1;
          const falloff = (1 - d / repelR) ** 2;
          const f = falloff * Math.min(speed, 22) * FEEL.rip;
          const spread = (Math.random() - 0.5) * 0.85;
          const ux = dx / d;
          const uy = dy / d;
          fx = (ux - uy * spread) * f + (cursor.vx / speed) * f * FEEL.toss;
          fy = (uy + ux * spread) * f + (cursor.vy / speed) * f * FEEL.toss;
        }

        // Smooth nonlinear elastic tether — no hard bounding box or circle wall
        const ox = px[i] - tx;
        const oy = py[i] - ty;
        const od = Math.hypot(ox, oy);
        const stretch = od / softLimit;
        const pull = Math.min(0.45, FEEL.crawl * (1 + stretch * stretch * 1.8));

        vx[i] = (vx[i] + fx) * FEEL.friction;
        vy[i] = (vy[i] + fy) * FEEL.friction;
        px[i] += vx[i] + (tx - px[i]) * pull;
        py[i] += vy[i] + (ty - py[i]) * pull;

        gpuPos[i * 2] = px[i];
        gpuPos[i * 2 + 1] = py[i];

        const disp =
          Math.abs(px[i] - hx[i]) +
          Math.abs(py[i] - hy[i]) +
          Math.abs(vx[i]) +
          Math.abs(vy[i]);
        const t = disp > DISP_REVEAL ? 1 : disp / DISP_REVEAL;
        gpuDisp[i] = t;
        gpuSize[i] = baseSize[i] * (REST_SCALE + (FEEL.flow - REST_SCALE) * t);
      }

      gl.uniform1f(uRotX, rotX);
      gl.uniform1f(uRotY, rotY);
      gl.uniform1f(uZPop, zPop);
      gl.uniform1f(uSpot, spot);
      gl.uniform1f(uStrength, strength);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufPos);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, gpuPos.subarray(0, count * 2));
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufSize);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, gpuSize.subarray(0, count));
      gl.enableVertexAttribArray(locSize);
      gl.vertexAttribPointer(locSize, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufDisp);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, gpuDisp.subarray(0, count));
      gl.enableVertexAttribArray(locDisp);
      gl.vertexAttribPointer(locDisp, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufColor);
      gl.enableVertexAttribArray(locColor);
      gl.vertexAttribPointer(locColor, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bufZ);
      gl.enableVertexAttribArray(locZ);
      gl.vertexAttribPointer(locZ, 1, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.POINTS, 0, count);
    };

    const run = () => {
      cancelAnimationFrame(raf);
      if (started && visible && !disposed) {
        prevTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (started || disposed || !img) return;
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) {
        raf = requestAnimationFrame(start);
        return;
      }
      started = true;
      sample();
      scatter();
      run();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      setFallback(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (disposed) return;
      img = image;
      start();
    };
    image.onerror = () => {
      if (!disposed) setFallback(true);
    };
    image.src = src;

    const onMove = (e: PointerEvent) => {
      const targetEl = e.target as HTMLElement | null;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (mouse.x > -1e4) {
        cursor.mx += x - mouse.x;
        cursor.my += y - mouse.y;
      }
      mouse.x = x;
      mouse.y = y;
      mouse.clientX = e.clientX;
      mouse.clientY = e.clientY;
      mouse.active = true;
      mouse.canInteract =
        e.pointerType !== "touch" &&
        !targetEl?.closest("header, nav, a, button");
    };

    const onLeave = () => {
      mouse.x = -1e5;
      mouse.y = -1e5;
      mouse.active = false;
      mouse.canInteract = false;
    };

    const onDown = (e: PointerEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest("header, nav, a, button")) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const wRect = wrap.getBoundingClientRect();
      // Trigger dramatic radial burst when clicking near or on the logo
      if (
        e.clientX >= wRect.left - 80 &&
        e.clientX <= wRect.right + 80 &&
        e.clientY >= wRect.top - 80 &&
        e.clientY <= wRect.bottom + 80
      ) {
        sound.playClick();
        scatter(x, y);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    io.observe(wrap);

    let firstRO = true;
    const ro = new ResizeObserver(() => {
      if (firstRO) {
        firstRO = false;
        return;
      }
      if (!started) {
        start();
        return;
      }
      sample();
      for (let i = 0; i < count; i++) {
        px[i] = hx[i] + (Math.random() - 0.5) * 14;
        py[i] = hy[i] + (Math.random() - 0.5) * 14;
      }
    });
    ro.observe(wrap);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      io.disconnect();
      ro.disconnect();
      gl.deleteBuffer(bufPos);
      gl.deleteBuffer(bufSize);
      gl.deleteBuffer(bufDisp);
      gl.deleteBuffer(bufColor);
      gl.deleteBuffer(bufZ);
      gl.deleteProgram(prog);
      gl.deleteShader(vertSh);
      gl.deleteShader(fragSh);
    };
  }, [sectionRef, src, bleed]);

  return (
    <div
      ref={wrapRef}
      className={`relative aspect-[2400/1417] select-none ${className}`}
      role="img"
      aria-label={alt}
    >
      {fallback && (
        <img
          src={src}
          alt={alt}
          className="absolute inset-0 h-full w-full object-contain brightness-[0.80] saturate-[1.36] contrast-[1.2] hue-rotate-[-8deg]"
        />
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute"
      />
    </div>
  );
}

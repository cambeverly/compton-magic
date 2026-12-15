"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Interactive 3D spinning particle crest for Compton Magic.
 * Physics, shaders, and LOOSE feel lifted directly from bev.studio's
 * About-page ParticleMark so the tear, throw, and crawl-home response
 * match identically.
 */

export type MarkFeel = {
  spring: number;
  friction: number;
  repel: number;
  radius: number;
  wake: number;
  crawl?: number;
  rip?: number;
  toss?: number;
  flow?: number;
};

// Exact LOOSE settings from bev.studio /about
export const LOOSE: MarkFeel = {
  spring: 0,
  friction: 0.963,
  repel: 0,
  radius: 0.15,
  wake: 0,
  crawl: 0.026,
  rip: 0.18,
  toss: 0.45,
  flow: 0.85,
};

const RESTLESS = 0.055;
const REST_SCALE = 0.95;
const FLOW_SCALE = 0.42;
const DISP_REVEAL = 9;

const VERT = `
precision highp float;
attribute vec2 aPos;
attribute float aZ;
attribute float aSize;
attribute vec3 aColor;
uniform vec2 uRes;
uniform float uDpr;
uniform vec2 uCenter;
uniform float uFocal;
uniform float uRotX;
uniform float uRotY;
uniform float uReach;
uniform float uSpin;
varying vec3 vColor;
varying float vLight;
void main() {
  vec2 c = aPos - uCenter;
  float w = uSpin > 0.5 ? 1.0 : 1.0 - smoothstep(uReach, uReach * 2.0, length(c));
  float cy = cos(uRotY * w); float sy = sin(uRotY * w);
  float cx = cos(uRotX * w); float sx = sin(uRotX * w);
  float x1 = c.x * cy + aZ * sy;
  float z1 = -c.x * sy + aZ * cy;
  float y1 = c.y * cx - z1 * sx;
  float z2 = c.y * sx + z1 * cx;
  float persp = uFocal / max(uFocal + z2, uFocal * 0.35);
  vec2 p = uCenter + vec2(x1, y1) * persp;
  vec2 clip = (p / uRes) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = max(aSize * persp * uDpr, 1.0);
  vColor = aColor;
  vLight = clamp(1.0 + (persp - 1.0) * 5.0, 0.82, 1.15);
}`;

const FRAG = `
precision mediump float;
varying vec3 vColor;
varying float vLight;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  float alpha = 1.0 - smoothstep(0.38, 0.5, d);
  if (alpha < 0.01) discard;
  vec3 color = clamp(vColor * vLight, 0.0, 1.0);
  gl_FragColor = vec4(color * alpha, alpha);
}`;

type Props = {
  src?: string;
  alt?: string;
  className?: string;
  feel?: MarkFeel;
  /** Extra canvas room around the logo for thrown grains, as a multiple of width */
  bleed?: number;
  /** Continuous 360° 3D Y-axis spin duration in seconds (0 = tilt only) */
  spin?: number;
};

export function ParticleCrest({
  src = "/images/brand/crest.png",
  alt = "Compton Magic Crest",
  className = "",
  feel = LOOSE,
  bleed = 2.6,
  spin = 14,
}: Props) {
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
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uDpr = gl.getUniformLocation(prog, "uDpr");
    const uCenter = gl.getUniformLocation(prog, "uCenter");
    const uFocal = gl.getUniformLocation(prog, "uFocal");
    const uRotX = gl.getUniformLocation(prog, "uRotX");
    const uRotY = gl.getUniformLocation(prog, "uRotY");
    const uReach = gl.getUniformLocation(prog, "uReach");
    const uSpin = gl.getUniformLocation(prog, "uSpin");

    const bufPos = gl.createBuffer();
    const bufSize = gl.createBuffer();
    const bufColor = gl.createBuffer();
    const bufZ = gl.createBuffer();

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
    let repelR = 18;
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

    const mouse = { x: -1e5, y: -1e5 };
    const cursor = { mx: 0, my: 0, vx: 0, vy: 0 };

    let tiltX = 0;
    let tiltY = 0;
    let sway = Math.random() * 100;
    const clamp = (v: number, lo: number, hi: number) =>
      v < lo ? lo : v > hi ? hi : v;

    const sample = () => {
      if (!img) return;
      const rect = wrap.getBoundingClientRect();
      MW = Math.max(1, Math.round(rect.width));
      MH = Math.max(1, Math.round(rect.height));
      const pad = Math.round(MW * bleed);
      W = MW + pad * 2;
      H = MH + pad * 2;
      offX = pad;
      offY = pad;
      Object.assign(canvas.style, {
        left: `${-offX}px`,
        top: `${-offY}px`,
        width: `${W}px`,
        height: `${H}px`,
      });
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, W, H);
      gl.uniform1f(uDpr, dpr);
      gl.uniform2f(uCenter, offX + MW / 2, offY + MH / 2);
      gl.uniform1f(uFocal, spin > 0 ? MW * 2.5 : MW * 1.15);
      gl.uniform1f(uReach, MW * 0.75);
      gl.uniform1f(uSpin, spin > 0 ? 1 : 0);

      // Sample at HiDPI resolution so fine crest details read crisply at nav size
      const sampleScale = dpr;
      const offW = Math.max(1, Math.round(MW * sampleScale));
      const offH = Math.max(1, Math.round(MH * sampleScale));
      const off = document.createElement("canvas");
      off.width = offW;
      off.height = offH;
      const octx = off.getContext("2d", { willReadFrequently: true })!;
      octx.clearRect(0, 0, offW, offH);
      octx.drawImage(img, 0, 0, offW, offH);
      const data = octx.getImageData(0, 0, offW, offH).data;
      const solid = (x: number, y: number) => data[(y * offW + x) * 4 + 3] > 96;

      const budget = MW < 700 ? 16000 : 60000;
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
      const colorArr = new Float32Array(count * 3);
      const zArr = new Float32Array(count);

      const stepCss = step / sampleScale;
      const halfW = offW / 2;
      const halfH = offH / 2;
      const radiusPx = Math.min(halfW, halfH);

      let i = 0;
      for (let y = 0; y < offH; y += step) {
        for (let x = 0; x < offW; x += step) {
          if (!solid(x, y) || i >= count) continue;
          const idx = (y * offW + x) * 4;
          const jitter = stepCss * 0.55;
          hx[i] = offX + x / sampleScale + (Math.random() - 0.5) * jitter;
          hy[i] = offY + y / sampleScale + (Math.random() - 0.5) * jitter;
          baseSize[i] =
            Math.max(stepCss * 1.6, 0.85) * (0.9 + Math.random() * 0.2);

          let r = data[idx] / 255;
          let g = data[idx + 1] / 255;
          let b = data[idx + 2] / 255;
          // Subtle organic grain variation
          const grain = 0.94 + Math.random() * 0.12;

          if (spin > 0) {
            // 3D extruded particle medallion: crisp front/back faces + interior volume grains
            const slab = Math.max(8, MW * 0.14);
            const layer = Math.random();
            if (layer < 0.36) {
              zArr[i] = slab * 0.5 + (Math.random() - 0.5) * 1.4;
            } else if (layer < 0.72) {
              zArr[i] = -slab * 0.5 + (Math.random() - 0.5) * 1.4;
            } else {
              zArr[i] = (Math.random() - 0.5) * slab;
              // Outer rim interior grains catch warm championship gold light when edge-on
              const distNorm = Math.hypot(x - halfW, y - halfH) / radiusPx;
              if (distNorm > 0.86) {
                r = 0.937;
                g = 0.667;
                b = 0.122;
              }
            }
          } else {
            zArr[i] = (Math.random() - 0.5) * 7;
          }

          colorArr[i * 3] = Math.min(1, r * grain);
          colorArr[i * 3 + 1] = Math.min(1, g * grain);
          colorArr[i * 3 + 2] = Math.min(1, b * grain);
          i++;
        }
      }
      count = i;
      repelR = Math.max(feel.crawl ? 18 : 40, MW * feel.radius);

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
    };

    const scatter = (cx?: number, cy?: number) => {
      for (let i = 0; i < count; i++) {
        if (cx === undefined || cy === undefined) {
          px[i] = hx[i] + (Math.random() - 0.5) * MW * 1.4;
          py[i] = hy[i] + (Math.random() - 0.5) * MH * 1.4;
          vx[i] = (Math.random() - 0.5) * 4;
          vy[i] = (Math.random() - 0.5) * 4;
        } else {
          const dx = px[i] - cx;
          const dy = py[i] - cy;
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          const kick =
            (Math.random() * 10 + 4) * Math.max(0.25, 1 - d / (MW * 0.55));
          vx[i] += (dx / d) * kick;
          vy[i] += (dy / d) * kick;
        }
      }
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const r2 = repelR * repelR;
      cursor.vx = cursor.vx * 0.55 + cursor.mx * 0.45;
      cursor.vy = cursor.vy * 0.55 + cursor.my * 0.45;
      cursor.mx = cursor.my = 0;
      const speed = Math.hypot(cursor.vx, cursor.vy);
      const time = performance.now() / 1000;

      sway += 1 / 60;
      const nx = (mouse.x - offX) / MW;
      const ny = (mouse.y - offY) / MH;
      const cursorNear = nx > -0.25 && nx < 1.25 && ny > -0.25 && ny < 1.25;
      if (spin > 0) {
        tiltY = (time * Math.PI * 2) / spin;
        const targetX =
          -0.12 +
          (cursorNear
            ? clamp(ny - 0.5, -0.55, 0.55) * -0.18
            : Math.cos(sway * 0.31) * 0.045);
        tiltX += (targetX - tiltX) * 0.055;
      } else {
        const targetY = cursorNear
          ? clamp(nx - 0.5, -0.55, 0.55) * 0.26
          : Math.sin(sway * 0.4) * 0.06;
        const targetX = cursorNear
          ? clamp(ny - 0.5, -0.55, 0.55) * -0.2
          : Math.cos(sway * 0.31) * 0.045;
        tiltY += (targetY - tiltY) * 0.055;
        tiltX += (targetX - tiltX) * 0.055;
      }

      const centerX = offX + MW / 2;
      const spinCosY = spin > 0 ? Math.cos(tiltY) : 1;

      for (let i = 0; i < count; i++) {
        const tx = hx[i];
        const ty = hy[i];

        if (feel.crawl) {
          const visX =
            spin > 0 ? centerX + (px[i] - centerX) * spinCosY : px[i];
          const dx = visX - mouse.x;
          const dy = py[i] - mouse.y;
          const d2 = dx * dx + dy * dy;
          let fx = 0;
          let fy = 0;
          if (d2 < r2 && speed > 0.4) {
            const d = Math.sqrt(d2) || 1;
            const f = (1 - d / repelR) ** 2 * Math.min(speed, 40) * feel.rip!;
            const toss = feel.toss ?? 0.2;
            const spread = (Math.random() - 0.5) * 1.2;
            const ux = dx / d;
            const uy = dy / d;
            const xDir = spin > 0 && spinCosY < 0 ? -1 : 1;
            fx = ((ux - uy * spread) * f + (cursor.vx / speed) * f * toss) * xDir;
            fy = (uy + ux * spread) * f + (cursor.vy / speed) * f * toss;
          }
          vx[i] = (vx[i] + fx) * feel.friction;
          vy[i] = (vy[i] + fy) * feel.friction;
          px[i] += vx[i] + (tx - px[i]) * feel.crawl;
          py[i] += vy[i] + (ty - py[i]) * feel.crawl;
        } else {
          let fx = (tx - px[i]) * feel.spring + (Math.random() - 0.5) * RESTLESS;
          let fy = (ty - py[i]) * feel.spring + (Math.random() - 0.5) * RESTLESS;
          const dx = px[i] - mouse.x;
          const dy = py[i] - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            const d = Math.sqrt(d2) || 1;
            const f = (repelR - d) / repelR;
            fx += (dx / d) * f * f * feel.repel * 2.4;
            fy += (dy / d) * f * f * feel.repel * 2.4;
            fx += cursor.vx * feel.wake * f;
            fy += cursor.vy * feel.wake * f;
          }
          vx[i] = (vx[i] + fx) * feel.friction;
          vy[i] = (vy[i] + fy) * feel.friction;
          px[i] += vx[i];
          py[i] += vy[i];
        }

        gpuPos[i * 2] = px[i];
        gpuPos[i * 2 + 1] = py[i];

        const disp =
          Math.abs(px[i] - hx[i]) +
          Math.abs(py[i] - hy[i]) +
          Math.abs(vx[i]) +
          Math.abs(vy[i]);
        const t = disp > DISP_REVEAL ? 1 : disp / DISP_REVEAL;
        gpuSize[i] =
          baseSize[i] *
          (REST_SCALE + ((feel.flow ?? FLOW_SCALE) - REST_SCALE) * t);
      }

      gl.uniform1f(uRotX, tiltX);
      gl.uniform1f(uRotY, tiltY);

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
      if (started && visible && !disposed) raf = requestAnimationFrame(tick);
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
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (mouse.x > -1e4) {
        cursor.mx += x - mouse.x;
        cursor.my += y - mouse.y;
      }
      mouse.x = x;
      mouse.y = y;
    };
    const onLeave = () => {
      mouse.x = -1e5;
      mouse.y = -1e5;
    };
    const onDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      scatter(e.clientX - rect.left, e.clientY - rect.top);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("pointerdown", onDown);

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
        px[i] = hx[i] + (Math.random() - 0.5) * 18;
        py[i] = hy[i] + (Math.random() - 0.5) * 18;
      }
    });
    ro.observe(wrap);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      io.disconnect();
      ro.disconnect();
      gl.deleteBuffer(bufPos);
      gl.deleteBuffer(bufSize);
      gl.deleteBuffer(bufColor);
      gl.deleteBuffer(bufZ);
      gl.deleteProgram(prog);
      gl.deleteShader(vertSh);
      gl.deleteShader(fragSh);
    };
  }, [src, feel, bleed, spin]);

  return (
    <div
      ref={wrapRef}
      className={`relative aspect-square ${className}`}
      aria-label={alt}
    >
      {fallback && (
        <img
          src={src}
          alt={alt}
          className="absolute inset-0 h-full w-full object-contain"
        />
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}

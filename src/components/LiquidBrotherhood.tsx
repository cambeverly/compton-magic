"use client";

import React, { useEffect, useRef, useState } from "react";
import { sound } from "@/lib/sound";

/**
 * Interactive WebGL Liquid Ripple + Chromatic Dispersion Brotherhood Logo
 * with dramatic full-section 3D Foil Tilt.
 *
 * At rest: razor-sharp deep burnished gritty gold lettering.
 * On hover/swipe: real-time liquid wave distortion, RGB chromatic dispersion,
 * and iridescent color-shifting ripples strictly inside the letterforms
 * (inspired by Unseen Studio's interactive hero typography), paired with
 * continuous full-section 3D tilt.
 */

const MAX_RIPPLES = 28;
const PAD = 0.16; // Extra UV padding around texture so ripples never clip

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uTex;
uniform float uTime;
uniform float uAspect;
uniform vec2 uTilt;
uniform float uStrength;
// Each ripple: xy = uv center, z = birth time, w = strength
uniform vec4 uRipples[${MAX_RIPPLES}];
// Each ripple velocity: xy = velocity dir
uniform vec2 uRippleVel[${MAX_RIPPLES}];

float sampleAlpha(vec2 uv) {
  // Map padded quad UV [0..1] into inner texture UV [0..1]
  vec2 tuv = (uv - ${PAD.toFixed(3)}) / ${(1.0 - PAD * 2.0).toFixed(3)};
  if (tuv.x < 0.0 || tuv.x > 1.0 || tuv.y < 0.0 || tuv.y > 1.0) return 0.0;
  return texture2D(uTex, vec2(tuv.x, 1.0 - tuv.y)).a;
}

void main() {
  vec2 disp = vec2(0.0);
  float waveEnergy = 0.0;
  float crest = 0.0;
  float trough = 0.0;

  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 rp = uRipples[i];
    if (rp.w <= 0.001) continue;

    float age = uTime - rp.z;
    if (age < 0.0 || age > 0.95) continue;

    vec2 delta = vUv - rp.xy;
    vec2 scaled = vec2(delta.x * uAspect, delta.y);
    float dist = length(scaled);

    // Subtle, localized expanding silk-water ring
    float speed = 0.28;
    float radius = age * speed;
    float ringDist = dist - radius;
    float ringEnv = exp(-ringDist * ringDist * 140.0);
    float timeEnv = exp(-age * 3.4) * smoothstep(0.0, 0.05, age);
    float radialEnv = exp(-dist * 5.2);

    float osc = sin(ringDist * 34.0 - age * 4.5);
    float ringWave = osc * ringEnv * timeEnv * radialEnv * rp.w;

    // Gentle local fluid wake right under cursor
    float wakeEnv = exp(-dist * dist * 135.0) * exp(-age * 4.6) * rp.w;

    vec2 dir = dist > 0.0005 ? normalize(delta) : vec2(0.0);
    vec2 vel = uRippleVel[i];

    // Refined liquid displacement — letters gently ripple without distorting heavily
    disp += dir * ringWave * 0.0065 + vel * wakeEnv * 0.0075;

    float localEnergy = (abs(ringWave) * 1.15 + wakeEnv * 0.95);
    waveEnergy += localEnergy;
    float waveDeriv = cos(ringDist * 34.0 - age * 4.5) * ringEnv * timeEnv * radialEnv * rp.w;
    crest += max(0.0, waveDeriv);
    trough += max(0.0, -waveDeriv);
  }

  // Subtle max warp so typography stays crisp and legible
  float dispLen = length(disp);
  if (dispLen > 0.014) {
    disp = disp * (0.014 / dispLen);
  }

  vec2 wUv = vUv - disp;
  float alpha = sampleAlpha(wUv);
  if (alpha < 0.02) discard;

  // Clean flat matte championship gold (zero bevel, zero plastic shine, zero noise)
  vec3 flatGold = vec3(0.86, 0.57, 0.11);

  // Stronger luminous warm gold glow strictly inside the liquid ripple on hover
  float energy = clamp(waveEnergy * 1.4, 0.0, 1.0);
  vec3 rippleBright = vec3(1.0, 0.89, 0.54);
  vec3 rippleShadow = vec3(0.58, 0.36, 0.06);

  vec3 rippled = mix(flatGold, rippleBright, smoothstep(0.03, 0.72, energy) * 0.72);
  rippled = mix(rippled, rippleShadow, clamp(trough * 0.38, 0.0, 0.2));

  float crestLift = clamp(crest * 0.9, 0.0, 1.0);
  vec3 finalColor = mix(rippled, vec3(1.0, 0.96, 0.76), crestLift * 0.56);

  // Subtle warm luminosity lift as cursor approaches the logo
  finalColor = mix(finalColor, vec3(1.0, 0.86, 0.46), uStrength * 0.14);

  gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0) * alpha, alpha);
} `;

const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface LiquidBrotherhoodProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  src?: string;
  alt?: string;
  className?: string;
}

export function LiquidBrotherhood({
  sectionRef,
  src = "/images/brand/brotherhood-lettering.png",
  alt = "A Brotherhood That Lasts Forever — Compton Magic",
  className = "",
}: LiquidBrotherhoodProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFallback(true);
      return;
    }

    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !stage || !canvas) return;

    const gl = canvas.getContext("webgl", {
      antialias: true,
      alpha: true,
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

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const locPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const uTex = gl.getUniformLocation(prog, "uTex");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uAspect = gl.getUniformLocation(prog, "uAspect");
    const uTilt = gl.getUniformLocation(prog, "uTilt");
    const uStrength = gl.getUniformLocation(prog, "uStrength");
    const uRipples = gl.getUniformLocation(prog, "uRipples[0]");
    const uRippleVel = gl.getUniformLocation(prog, "uRippleVel[0]");

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let texReady = false;
    let disposed = false;
    let visible = true;
    let raf = 0;

    const rippleData = new Float32Array(MAX_RIPPLES * 4);
    const rippleVelData = new Float32Array(MAX_RIPPLES * 2);
    let rippleIdx = 0;
    let lastSpawnX = -10;
    let lastSpawnY = -10;
    let lastSpawnTime = 0;
    const startTime = performance.now();

    const pushRipple = (
      uvX: number,
      uvY: number,
      vx: number,
      vy: number,
      str: number
    ) => {
      const nowSec = (performance.now() - startTime) / 1000;
      const i4 = rippleIdx * 4;
      const i2 = rippleIdx * 2;
      rippleData[i4] = uvX;
      rippleData[i4 + 1] = uvY;
      rippleData[i4 + 2] = nowSec;
      rippleData[i4 + 3] = str;
      rippleVelData[i2] = clamp(vx, -1.8, 1.8);
      rippleVelData[i2 + 1] = clamp(vy, -1.8, 1.8);
      rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
    };

    const pointer = {
      clientX: 0,
      clientY: 0,
      prevUvX: -10,
      prevUvY: -10,
      active: false,
      canInteract: false,
    };

    let smoothX = 0;
    let smoothY = 0;
    let strength = 0;
    let sway = Math.random() * 100;
    let prevTime = performance.now();

    const drawFrame = (now: number) => {
      if (!texReady) return;
      const nowSec = (now - startTime) / 1000;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform1i(uTex, 0);
      gl.uniform1f(uTime, nowSec);
      gl.uniform2f(uTilt, smoothX, smoothY);
      gl.uniform1f(uStrength, strength);
      gl.uniform4fv(uRipples, rippleData);
      gl.uniform2fv(uRippleVel, rippleVelData);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.round(rect.width * dpr);
      const nextH = Math.round(rect.height * dpr);
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uAspect, rect.width / rect.height);
      // Redraw immediately so resizing the WebGL buffer never flashes blank
      drawFrame(performance.now());
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!texReady) return;

      const dt = Math.min(0.05, Math.max(0.004, (now - prevTime) / 1000));
      prevTime = now;
      sway += dt;

      let targetX = Math.sin(sway * 0.5) * 0.1;
      let targetY = Math.cos(sway * 0.38) * 0.08;
      let targetStrength = 0;

      const sectionEl = sectionRef.current;
      if (pointer.active && pointer.canInteract && sectionEl) {
        const sRect = sectionEl.getBoundingClientRect();
        const wRect = wrap.getBoundingClientRect();
        const inSection =
          pointer.clientX >= sRect.left &&
          pointer.clientX <= sRect.right &&
          pointer.clientY >= sRect.top &&
          pointer.clientY <= sRect.bottom;

        if (inSection && wRect.width > 0 && wRect.height > 0) {
          const cx = wRect.left + wRect.width / 2;
          const cy = wRect.top + wRect.height / 2;

          targetX = Math.tanh(((pointer.clientX - cx) / (wRect.width * 0.68)) * 1.15);
          targetY = Math.tanh(((pointer.clientY - cy) / (wRect.height * 0.68)) * 1.15);

          const dist = Math.hypot(
            (pointer.clientX - cx) / (sRect.width * 0.52),
            (pointer.clientY - cy) / (sRect.height * 0.52)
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

      // Dramatic full-section 3D Tilt + silhouette-hugging warm gold glow on hover
      const depthScale = strength * (window.innerWidth < 768 ? 0.62 : 1);
      const rotY = smoothX * lerp(-9, -22, strength);
      const rotX = smoothY * lerp(7, 17, strength);
      const shiftX = smoothX * lerp(3, 8, strength);
      const shiftY = smoothY * lerp(2.5, 6, strength);
      const zPop = 52 * depthScale;

      stage.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, ${zPop.toFixed(2)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      const glowAlpha = (strength * 0.42).toFixed(3);
      const glowBlur = (10 + strength * 16).toFixed(1);
      stage.style.filter = `drop-shadow(0 18px 34px rgba(0, 0, 0, 0.8)) drop-shadow(0 0 ${glowBlur}px rgba(239, 170, 31, ${glowAlpha}))`;

      // Render WebGL liquid ripple shader
      drawFrame(now);
    };

    const run = () => {
      cancelAnimationFrame(raf);
      if (texReady && visible && !disposed) {
        prevTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (disposed) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      texReady = true;
      resize();
      run();
    };
    img.onerror = () => {
      if (!disposed) setFallback(true);
    };
    img.src = src;

    const onMove = (e: PointerEvent) => {
      const targetEl = e.target as HTMLElement | null;
      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;
      pointer.active = true;
      pointer.canInteract =
        e.pointerType !== "touch" &&
        !targetEl?.closest("header, nav, a, button");

      if (!pointer.canInteract) return;

      const wRect = wrap.getBoundingClientRect();
      const cRect = canvas.getBoundingClientRect();
      if (wRect.width <= 0 || wRect.height <= 0 || cRect.width <= 0 || cRect.height <= 0) return;

      const uvX = (e.clientX - cRect.left) / cRect.width;
      const uvY = 1.0 - (e.clientY - cRect.top) / cRect.height;

      // Only trigger liquid ripple once the cursor actually hits the logo bounds
      const overLogo =
        e.clientX >= wRect.left &&
        e.clientX <= wRect.right &&
        e.clientY >= wRect.top &&
        e.clientY <= wRect.bottom;

      if (overLogo) {
        const now = performance.now();
        const moved = Math.hypot(uvX - lastSpawnX, uvY - lastSpawnY);
        if (moved > 0.016 || now - lastSpawnTime > 55) {
          const vx =
            pointer.prevUvX > -5 ? (uvX - pointer.prevUvX) * 10 : 0;
          const vy =
            pointer.prevUvY > -5 ? (uvY - pointer.prevUvY) * 10 : 0;
          const speedBoost = clamp(Math.hypot(vx, vy) * 0.35 + 0.45, 0.45, 1.0);
          pushRipple(uvX, uvY, vx, vy, speedBoost);
          lastSpawnX = uvX;
          lastSpawnY = uvY;
          lastSpawnTime = now;
        }
      }
      pointer.prevUvX = uvX;
      pointer.prevUvY = uvY;
    };

    const onLeave = () => {
      pointer.active = false;
      pointer.canInteract = false;
      pointer.prevUvX = -10;
      pointer.prevUvY = -10;
    };

    const onDown = (e: PointerEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest("header, nav, a, button")) return;
      const wRect = wrap.getBoundingClientRect();
      const cRect = canvas.getBoundingClientRect();
      if (wRect.width <= 0 || wRect.height <= 0 || cRect.width <= 0 || cRect.height <= 0) return;
      const overLogo =
        e.clientX >= wRect.left &&
        e.clientX <= wRect.right &&
        e.clientY >= wRect.top &&
        e.clientY <= wRect.bottom;
      if (overLogo) {
        const uvX = (e.clientX - cRect.left) / cRect.width;
        const uvY = 1.0 - (e.clientY - cRect.top) / cRect.height;
        sound.playClick();
        pushRipple(uvX, uvY, 0, 0, 1.25);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      setFallback(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    io.observe(wrap);

    const ro = new ResizeObserver(() => resize());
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
      gl.deleteBuffer(quadBuf);
      gl.deleteTexture(tex);
      gl.deleteProgram(prog);
      gl.deleteShader(vertSh);
      gl.deleteShader(fragSh);
    };
  }, [sectionRef, src]);

  const padPct = (PAD / (1 - PAD * 2)) * 100; // ~23.5% on each side so inner content matches wrap exactly

  return (
    <div
      ref={wrapRef}
      className={`relative aspect-[2400/1417] select-none ${className}`}
      style={{ perspective: "900px" }}
      role="img"
      aria-label={alt}
    >
      <div
        ref={stageRef}
        className="relative h-full w-full will-change-transform"
        style={{
          transformStyle: "preserve-3d",
          filter: "drop-shadow(0 18px 34px rgba(0, 0, 0, 0.8))",
        }}
      >
        {fallback ? (
          <img
            src={src}
            alt={alt}
            className="h-full w-full object-contain brightness-[0.80] saturate-[1.36] contrast-[1.2] hue-rotate-[-8deg]"
          />
        ) : (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              left: `${-padPct}%`,
              top: `${-padPct}%`,
              width: `${100 + padPct * 2}%`,
              height: `${100 + padPct * 2}%`,
            }}
          />
        )}
      </div>
    </div>
  );
}

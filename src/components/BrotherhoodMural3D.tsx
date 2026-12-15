"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  BROTHERHOOD_MURAL_PLAYERS,
  type MuralPlayer,
} from "@/data/brotherhoodMural";
import { sound } from "@/lib/sound";

interface BrotherhoodMural3DProps {
  onActivePlayerChange?: (player: MuralPlayer | null) => void;
}

const IMAGE_ASPECT = 2000 / 800; // 2.5
const WALL_HEIGHT = 4.6;
const WALL_WIDTH = WALL_HEIGHT * IMAGE_ASPECT; // 11.5
const CURVE_DEPTH = 1.15;

const VERTEX_SHADER = /* glsl */ `
  uniform vec2 uSpotUv;
  uniform float uSpotActive;
  uniform float uSpotRadius;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle 3D relief pop forward around the spotlighted player
    vec2 diff = (uv - uSpotUv) * vec2(2.5, 1.0);
    float dist = length(diff);
    float lift = exp(-pow(dist / max(uSpotRadius * 1.15, 0.08), 2.0)) * 0.28 * uSpotActive;
    pos.z += lift;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uSpotUv;
  uniform float uSpotActive;
  uniform float uSpotRadius;
  uniform vec2 uMouseUv;
  uniform float uMouseIn;
  uniform float uTime;

  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    vec3 base = tex.rgb;

    // Subtle filmic contrast boost on the B&W portrait wall
    base = pow(max(base, 0.0), vec3(1.06));

    // Aspect-corrected distance to spotlight center (true circle on 2.5:1 wall)
    vec2 spotDiff = (vUv - uSpotUv) * vec2(2.5, 1.0);
    float spotDist = length(spotDiff);

    // Full theater spotlight cone + bright inner core so the whole person is cleanly illuminated
    float spotCone = smoothstep(uSpotRadius * 2.15, uSpotRadius * 0.68, spotDist);
    float spotCore = smoothstep(uSpotRadius * 1.25, 0.0, spotDist);

    // Delicate champagne-gold rim glow along the spotlight perimeter
    float rimRing = exp(-pow((spotDist - uSpotRadius * 1.02) / 0.036, 2.0)) * uSpotActive;

    // Idle ambient flashlight following cursor when no player is locked
    vec2 mouseDiff = (vUv - uMouseUv) * vec2(2.5, 1.0);
    float mouseDist = length(mouseDiff);
    float idleLight = smoothstep(0.45, 0.04, mouseDist) * uMouseIn * (1.0 - uSpotActive);

    // Lift shadows slightly inside the spotlight so the player's face & details pop clearly
    vec3 liftedBase = mix(base, pow(max(base, 0.0), vec3(0.84)), spotCone * uSpotActive * 0.75);

    // Brightness curve:
    // - Idle: 0.72 atmospheric base + soft cursor shimmer
    // - Spotlight active: background drops to 0.11 theater obsidian, player illuminates brightly to 1.65+
    float idleExposure = 0.72 + idleLight * 0.34;
    float activeExposure = mix(0.11, 1.58, spotCone) + spotCore * 0.24;
    float exposure = mix(idleExposure, activeExposure, uSpotActive);

    vec3 color = liftedBase * exposure;

    // Warm champagne studio keylight inside the spotlight cone
    vec3 champagneTint = vec3(1.10, 1.02, 0.90);
    color = mix(color, color * champagneTint, spotCone * uSpotActive * 0.72);

    // Golden rim ring + volumetric arena spotlight bloom
    color += vec3(0.96, 0.78, 0.44) * rimRing * 0.26;
    color += vec3(1.0, 0.90, 0.68) * spotCore * uSpotActive * 0.10;

    // Cinema top & bottom obsidian vignette (fully lifted off the spotlighted player)
    float bottomFade = smoothstep(0.0, 0.14, vUv.y);
    float topFade = smoothstep(1.0, 0.88, vUv.y);
    float edgeFade = smoothstep(0.0, 0.04, vUv.x) * smoothstep(1.0, 0.96, vUv.x);
    float vignette = mix(0.45, 1.0, bottomFade) * mix(0.65, 1.0, topFade) * mix(0.55, 1.0, edgeFade);
    vignette = mix(vignette, 1.0, spotCone * uSpotActive);

    vec3 obsidian = vec3(0.047, 0.047, 0.043);
    color = mix(obsidian, color, vignette);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function playerLocalPos(player: MuralPlayer): THREE.Vector3 {
  const lx = (player.x - 0.5) * WALL_WIDTH;
  const ly = (0.5 - player.y) * WALL_HEIGHT;
  const xNorm = (player.x - 0.5) * 2;
  const lz = xNorm * xNorm * CURVE_DEPTH;
  return new THREE.Vector3(lx, ly, lz);
}

export function BrotherhoodMural3D({
  onActivePlayerChange,
}: BrotherhoodMural3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);

  const [activePlayer, setActivePlayer] = useState<MuralPlayer | null>(null);
  const activePlayerRef = useRef<MuralPlayer | null>(null);
  const lockedPlayerRef = useRef<MuralPlayer | null>(null);
  const onChangeRef = useRef(onActivePlayerChange);

  useEffect(() => {
    onChangeRef.current = onActivePlayerChange;
  }, [onActivePlayerChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0c0b);

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);

    const computeBaseCameraZ = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      // Fit wall cleanly with slight panoramic crop so edges never expose empty space
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const fitHeightZ = (WALL_HEIGHT * 0.5) / Math.tan(vFovRad / 2);
      const fitWidthZ = (WALL_WIDTH * 0.44) / (Math.tan(vFovRad / 2) * aspect);
      return Math.min(fitHeightZ, Math.max(fitWidthZ, 5.2)) + 0.65;
    };

    let baseCamZ = computeBaseCameraZ(width, height);
    camera.position.set(0, 0.1, baseCamZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Build concave curved panoramic 3D mural geometry
    const geo = new THREE.PlaneGeometry(WALL_WIDTH, WALL_HEIGHT, 72, 28);
    const posAttr = geo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const xNorm = x / (WALL_WIDTH * 0.5); // -1 .. 1
      const z = xNorm * xNorm * CURVE_DEPTH;
      posAttr.setZ(i, z);
    }
    geo.computeVertexNormals();

    const texLoader = new THREE.TextureLoader();
    const texture = texLoader.load("/images/banners/history-hero.jpg");
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;

    const uniforms = {
      uTexture: { value: texture },
      uSpotUv: { value: new THREE.Vector2(0.5, 0.5) },
      uSpotActive: { value: 0.0 },
      uSpotRadius: { value: 0.14 },
      uMouseUv: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseIn: { value: 0.0 },
      uTime: { value: 0.0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
    });

    const muralMesh = new THREE.Mesh(geo, material);
    // Centered cleanly above the bottom stat ledger
    muralMesh.position.y = 0.08;
    scene.add(muralMesh);

    // Subtle floating golden arena dust in front of the 3D mural
    const dustCount = 120;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * WALL_WIDTH * 1.1;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * WALL_HEIGHT * 1.15;
      dustPositions[i * 3 + 2] = 0.5 + Math.random() * 3.2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xf3dca3,
      size: 0.028,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Raycaster & smooth state targets
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);

    let mouseNormX = 0;
    let mouseNormY = 0;
    let targetMouseIn = 0;

    const targetSpotUv = new THREE.Vector2(0.5, 0.5);
    let targetSpotActive = 0;
    let targetSpotRadius = 0.14;

    const setHoverPlayer = (next: MuralPlayer | null) => {
      if (activePlayerRef.current?.id !== next?.id) {
        activePlayerRef.current = next;
        setActivePlayer(next);
        onChangeRef.current?.(next);
        if (next) {
          sound.playHover();
        }
      }
    };

    const findNearestPlayer = (uv: THREE.Vector2): MuralPlayer | null => {
      let best: MuralPlayer | null = null;
      let bestDist = Infinity;
      const imgY = 1.0 - uv.y;

      for (const p of BROTHERHOOD_MURAL_PLAYERS) {
        const dx = (uv.x - p.x) * IMAGE_ASPECT;
        const dy = imgY - p.y;
        const dist = Math.hypot(dx, dy);
        const hitThreshold = (p.radius ?? 0.056) * 1.75;
        if (dist < hitThreshold && dist < bestDist) {
          bestDist = dist;
          best = p;
        }
      }
      return best;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;

      mouseNormX = (relX - 0.5) * 2;
      mouseNormY = (relY - 0.5) * 2;
      targetMouseIn = 1;

      pointerNdc.set(relX * 2 - 1, -(relY * 2 - 1));
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(muralMesh, false);

      if (hits.length > 0 && hits[0].uv) {
        const uv = hits[0].uv;
        uniforms.uMouseUv.value.lerp(uv, 0.35);

        if (!lockedPlayerRef.current) {
          const matched = findNearestPlayer(uv);
          if (matched) {
            targetSpotUv.set(matched.x, 1.0 - matched.y);
            targetSpotRadius = (matched.radius ?? 0.056) * 2.15;
            targetSpotActive = 1;
            setHoverPlayer(matched);
          } else {
            targetSpotActive = 0;
            setHoverPlayer(null);
          }
        }
      } else if (!lockedPlayerRef.current) {
        targetSpotActive = 0;
        setHoverPlayer(null);
      }
    };

    const handlePointerLeave = () => {
      targetMouseIn = 0;
      mouseNormX = 0;
      mouseNormY = 0;
      if (!lockedPlayerRef.current) {
        targetSpotActive = 0;
        setHoverPlayer(null);
      }
    };

    const handleClick = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;
      pointerNdc.set(relX * 2 - 1, -(relY * 2 - 1));
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(muralMesh, false);

      if (hits.length > 0 && hits[0].uv) {
        const matched = findNearestPlayer(hits[0].uv);
        if (matched) {
          if (lockedPlayerRef.current?.id === matched.id) {
            lockedPlayerRef.current = null;
            targetSpotActive = 0;
            setHoverPlayer(null);
          } else {
            lockedPlayerRef.current = matched;
            targetSpotUv.set(matched.x, 1.0 - matched.y);
            targetSpotRadius = (matched.radius ?? 0.056) * 2.15;
            targetSpotActive = 1;
            setHoverPlayer(matched);
            sound.playClick();
          }
          return;
        }
      }
      if (lockedPlayerRef.current) {
        lockedPlayerRef.current = null;
        targetSpotActive = 0;
        setHoverPlayer(null);
      }
    };

    container.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave);
    container.addEventListener("click", handleClick);

    const handleResize = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      baseCamZ = computeBaseCameraZ(width, height);
      renderer.setSize(width, height);
    };
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    const lookTarget = new THREE.Vector3(0, 0.2, 0);
    const desiredLook = new THREE.Vector3(0, 0.2, 0);
    const projected = new THREE.Vector3();

    let rafId = 0;

    const animate = () => {
      const t = clock.getElapsedTime();
      uniforms.uTime.value = t;

      // Smooth spotlight shader transitions
      uniforms.uSpotUv.value.lerp(targetSpotUv, 0.14);
      uniforms.uSpotActive.value +=
        (targetSpotActive - uniforms.uSpotActive.value) * 0.1;
      uniforms.uSpotRadius.value +=
        (targetSpotRadius - uniforms.uSpotRadius.value) * 0.14;
      uniforms.uMouseIn.value +=
        (targetMouseIn - uniforms.uMouseIn.value) * 0.08;

      const current = activePlayerRef.current;

      if (!reducedMotion) {
        // 3D spatial camera glide: follows cursor and subtly leans into spotlighted player
        let targetCamX = mouseNormX * 1.15;
        let targetCamY = 0.2 - mouseNormY * 0.42;
        let targetCamZ = baseCamZ;

        if (current) {
          const pPos = playerLocalPos(current);
          pPos.y += muralMesh.position.y;
          targetCamX = pPos.x * 0.32 + mouseNormX * 0.35;
          targetCamY = pPos.y * 0.28 + 0.15;
          targetCamZ = baseCamZ - 0.55;
          desiredLook.set(pPos.x * 0.22, pPos.y * 0.22 + 0.15, 0);
        } else {
          desiredLook.set(mouseNormX * 0.25, 0.18 - mouseNormY * 0.12, 0);
        }

        camera.position.x += (targetCamX - camera.position.x) * 0.055;
        camera.position.y += (targetCamY - camera.position.y) * 0.055;
        camera.position.z += (targetCamZ - camera.position.z) * 0.055;
        lookTarget.lerp(desiredLook, 0.06);
        camera.lookAt(lookTarget);

        dustPoints.rotation.y = Math.sin(t * 0.08) * 0.06;
        dustPoints.position.y = Math.sin(t * 0.25) * 0.08;
      } else {
        camera.position.set(0, 0.2, baseCamZ);
        camera.lookAt(0, 0.2, 0);
      }

      // Project active player's 3D world position to screen for reticle + floating glass dossier card
      if (current && cardRef.current && reticleRef.current) {
        const worldPos = playerLocalPos(current);
        worldPos.y += muralMesh.position.y;
        worldPos.z += 0.28; // matches vertex relief pop
        projected.copy(worldPos).project(camera);

        const sx = (projected.x * 0.5 + 0.5) * width;
        const sy = (-projected.y * 0.5 + 0.5) * height;

        reticleRef.current.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;

        // Smart flip so card never clips off right/left/bottom edges
        const cardW = 290;
        const cardH = 148;
        const preferRight = sx < width * 0.62;
        let cardX = preferRight ? sx + 54 : sx - cardW - 54;
        cardX = Math.max(20, Math.min(width - cardW - 20, cardX));
        let cardY = sy - cardH * 0.45;
        cardY = Math.max(88, Math.min(height - cardH - 108, cardY));

        cardRef.current.style.transform = `translate3d(${cardX}px, ${cardY}px, 0)`;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      container.removeEventListener("click", handleClick);
      window.removeEventListener("resize", handleResize);
      geo.dispose();
      material.dispose();
      texture.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-0 cursor-crosshair overflow-hidden"
      aria-label="Interactive 3D Brotherhood Portrait Wall"
    >
      {/* Subtle 3D-projected spotlight reticle ring */}
      <div
        ref={reticleRef}
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 z-20 h-20 w-20 rounded-full border border-[#f0d58c]/55 shadow-[0_0_28px_rgba(240,213,140,0.35)] transition-opacity duration-300 ${
          activePlayer ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* 3D-Projected Floating Luxury Glass Bio Card */}
      <div
        ref={cardRef}
        className={`pointer-events-none absolute top-0 left-0 z-30 w-[290px] rounded-2xl p-5 smoked-glass transition-opacity duration-250 ${
          activePlayer ? "opacity-100" : "opacity-0"
        }`}
        style={{
          borderColor: "rgba(232, 213, 168, 0.32)",
          boxShadow:
            "0 24px 60px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 244, 214, 0.25)",
        }}
      >
        {activePlayer && (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="meta text-[9px] tracking-[0.2em] text-[#e8d5a8]">
                {activePlayer.tag}
              </span>
              <span className="meta text-[9px] tracking-[0.18em] text-[#ede8dd]/40">
                #{activePlayer.id}
              </span>
            </div>

            <h3 className="font-display-caps text-champagne-foil mt-2 text-2xl leading-[0.95]">
              {activePlayer.name}
            </h3>

            <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e6c67a]" />
              <span className="meta text-[9.5px] tracking-[0.18em] text-[#f2ece0]/85">
                COMPTON MAGIC · {activePlayer.magicYears}
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#ede8dd]/72">
              {activePlayer.afterMagic}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

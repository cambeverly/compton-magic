"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface AcademySkills3DProps {
  activeSkillIndex: number;
  onSelectSkill: (idx: number) => void;
}

function createSkillsStudioEnv(
  renderer: THREE.WebGLRenderer
): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x060608);

  const topPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 4),
    new THREE.MeshBasicMaterial({ color: 0xfff8ea, side: THREE.DoubleSide })
  );
  topPanel.position.set(0, 8, 2);
  topPanel.rotation.x = Math.PI / 2;
  envScene.add(topPanel);

  const warmSide = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 10),
    new THREE.MeshBasicMaterial({ color: 0xe6c47e, side: THREE.DoubleSide })
  );
  warmSide.position.set(-9, 1, 4);
  warmSide.rotation.y = Math.PI / 2.5;
  envScene.add(warmSide);

  const coolSide = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 10),
    new THREE.MeshBasicMaterial({ color: 0xaec4e0, side: THREE.DoubleSide })
  );
  coolSide.position.set(9, 1, 4);
  coolSide.rotation.y = -Math.PI / 2.5;
  envScene.add(coolSide);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt;
}

/**
 * Builds 4 distinct luxury architectural 3D sculptures representing the
 * 4 "Beyond The Court" pillars, arranged on an interactive rotating turntable.
 */
function buildSkillSculptures(
  brassMat: THREE.MeshStandardMaterial,
  obsidianMat: THREE.MeshPhysicalMaterial,
  glassMat: THREE.MeshPhysicalMaterial
): THREE.Group[] {
  const sculptures: THREE.Group[] = [];

  // 0: BUILDING AN AUDIENCE — Concentric broadcast signal gyro rings + crystal core
  {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), brassMat);
    g.add(core);
    const outerShell = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.68, 0),
      glassMat
    );
    g.add(outerShell);

    const r1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.022, 16, 96),
      brassMat
    );
    r1.rotation.set(Math.PI * 0.35, 0.2, 0);
    g.add(r1);

    const r2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.015, 14, 96),
      obsidianMat
    );
    r2.rotation.set(-Math.PI * 0.28, -0.35, 0.4);
    g.add(r2);

    const r3 = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.01, 12, 96),
      brassMat
    );
    r3.rotation.set(Math.PI * 0.5, 0.1, 0);
    g.add(r3);
    sculptures.push(g);
  }

  // 1: PUBLIC SPEAKING — Architectural acoustic wave totem (precision stacked discs)
  {
    const g = new THREE.Group();
    const radii = [0.32, 0.62, 0.92, 1.12, 0.92, 0.62, 0.32];
    radii.forEach((rad, i) => {
      const y = (i - 3) * 0.26;
      const isGold = i % 2 === 1;
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(rad, rad, 0.085, 64),
        isGold ? brassMat : obsidianMat
      );
      disc.position.y = y;
      g.add(disc);
    });
    const spine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 2.2, 24),
      brassMat
    );
    g.add(spine);
    sculptures.push(g);
  }

  // 2: FINANCIAL LITERACY — Interlocking obsidian & champagne-gold monolith vault cubes
  {
    const g = new THREE.Group();
    const offsets: [number, number, number, number, boolean][] = [
      [0, 0, 0, 0.82, false],
      [0.48, 0.48, 0.22, 0.52, true],
      [-0.48, -0.42, 0.26, 0.48, true],
      [-0.44, 0.44, -0.32, 0.42, false],
      [0.44, -0.44, -0.28, 0.44, false],
    ];
    offsets.forEach(([x, y, z, sz, isBrass]) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(sz, sz, sz),
        isBrass ? brassMat : obsidianMat
      );
      box.position.set(x, y, z);
      g.add(box);
    });
    const frame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.78, 1.78, 1.78)),
      new THREE.LineBasicMaterial({
        color: 0xd8b268,
        transparent: true,
        opacity: 0.45,
      })
    );
    g.add(frame);
    sculptures.push(g);
  }

  // 3: SPORTS PSYCHOLOGY — Precision geodesic clarity sphere + suspended brass core
  {
    const g = new THREE.Group();
    const innerCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 40, 40),
      brassMat
    );
    g.add(innerCore);

    const glassIco = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.96, 1),
      glassMat
    );
    g.add(glassIco);

    const wireIco = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.12, 1)),
      new THREE.LineBasicMaterial({
        color: 0xe5c37a,
        transparent: true,
        opacity: 0.52,
      })
    );
    g.add(wireIco);
    sculptures.push(g);
  }

  return sculptures;
}

export function AcademySkills3D({
  activeSkillIndex,
  onSelectSkill,
}: AcademySkills3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const activeIdxRef = useRef(activeSkillIndex);
  activeIdxRef.current = activeSkillIndex;
  const onSelectRef = useRef(onSelectSkill);
  onSelectRef.current = onSelectSkill;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0.35, 5.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const envRT = createSkillsStudioEnv(renderer);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.05;

    const ambient = new THREE.AmbientLight(0xf2ede4, 0.35);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xfff0d4, 2.0);
    key.position.set(4, 6, 6);
    scene.add(key);

    const rim = new THREE.PointLight(0xd8b268, 10, 16);
    rim.position.set(-4, -2, 3);
    scene.add(rim);

    // Shared luxury materials
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xdcb972,
      metalness: 0.96,
      roughness: 0.17,
    });
    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x101014,
      metalness: 0.65,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8eb,
      transparent: true,
      opacity: 0.22,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
      reflectivity: 0.95,
    });

    const pivot = new THREE.Group();
    scene.add(pivot);

    const sculptures = buildSkillSculptures(brassMat, obsidianMat, glassMat);
    sculptures.forEach((s, idx) => {
      s.scale.setScalar(idx === activeIdxRef.current ? 1 : 0.001);
      s.visible = idx === activeIdxRef.current;
      pivot.add(s);
    });

    // Subtle floating pedestal ring beneath sculpture
    const baseRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.008, 12, 96),
      new THREE.MeshStandardMaterial({
        color: 0xd8b268,
        metalness: 0.95,
        roughness: 0.2,
        transparent: true,
        opacity: 0.4,
      })
    );
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -1.62;
    scene.add(baseRing);

    // Drag to inspect sculpture in full 3D
    let pointerDown = false;
    let lastX = 0;
    let lastY = 0;
    let totalDrag = 0;
    let userRotX = 0.18;
    let userRotY = 0;
    let velX = 0;
    let velY = 0;

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      lastX = e.clientX;
      lastY = e.clientY;
      totalDrag = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDown) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      totalDrag += Math.abs(dx) + Math.abs(dy);
      if (totalDrag > 4) setIsDragging(true);
      velY = dx * 0.011;
      velX = dy * 0.009;
      userRotY += velY;
      userRotX = Math.max(-0.9, Math.min(0.9, userRotX + velX));
    };

    const onPointerUp = () => {
      if (!pointerDown) return;
      pointerDown = false;
      setIsDragging(false);
      // Tap/click cycles to the next skill pillar
      if (totalDrag < 7) {
        const next = (activeIdxRef.current + 1) % 4;
        onSelectRef.current(next);
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      const nw = container.clientWidth || 440;
      const nh = container.clientHeight || 400;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      const t = clock.getElapsedTime();

      if (!pointerDown && !reducedMotion) {
        velX *= 0.94;
        velY *= 0.94;
        userRotY += velY + 0.0055;
        userRotX += velX;
      }

      pivot.rotation.y += (userRotY - pivot.rotation.y) * 0.09;
      pivot.rotation.x += (userRotX - pivot.rotation.x) * 0.09;
      pivot.position.y = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.08;

      // Smooth morph-scale transition between the 4 sculptures
      const active = activeIdxRef.current;
      sculptures.forEach((s, idx) => {
        const target = idx === active ? 1 : 0.001;
        const next = s.scale.x + (target - s.scale.x) * 0.11;
        s.scale.setScalar(next);
        s.visible = next > 0.015;
        if (idx === active && !reducedMotion) {
          s.rotation.z = Math.sin(t * 0.7) * 0.08;
        }
      });

      baseRing.rotation.z = reducedMotion ? 0 : t * 0.15;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      brassMat.dispose();
      obsidianMat.dispose();
      glassMat.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative flex h-[340px] w-full items-center justify-center sm:h-[400px]">
      <div
        ref={containerRef}
        className={`h-full w-full touch-pan-y ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        aria-label="Interactive 3D Beyond The Court skill sculpture"
      />
      <span className="meta pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] tracking-[0.18em] text-[#ede8dd]/42">
        DRAG TO SPIN 3D SCULPTURE · CLICK TO CYCLE
      </span>
    </div>
  );
}

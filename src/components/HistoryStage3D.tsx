"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface HistoryStage3DProps {
  progressRef: React.MutableRefObject<number>;
  activeChapter: number;
}

export function HistoryStage3D({
  progressRef,
  activeChapter,
}: HistoryStage3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chapterRef = useRef(activeChapter);

  useEffect(() => {
    chapterRef.current = activeChapter;
  }, [activeChapter]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0c0c0b, 0.065);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 0, 9.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Dramatic arena lights
    const ambient = new THREE.AmbientLight(0xede8dd, 0.45);
    scene.add(ambient);

    const goldKey = new THREE.PointLight(0xffe082, 10, 26);
    goldKey.position.set(5, 4, 6);
    scene.add(goldKey);

    const deepGold = new THREE.PointLight(0xefaa1f, 8, 22);
    deepGold.position.set(-6, -3, 4);
    scene.add(deepGold);

    // Master kinetic sculpture
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // Inner dark obsidian core with golden wireframe basketball-inspired seams
    const coreGeo = new THREE.IcosahedronGeometry(2.15, 2);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x151513,
      metalness: 0.85,
      roughness: 0.35,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculpture.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(2.2, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xefaa1f,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    sculpture.add(wireMesh);

    // Three monumental golden era rings
    const rings: THREE.Mesh[] = [];
    const ringSpecs = [
      { r: 3.0, tube: 0.025, color: 0xffe082, opacity: 0.65, tiltX: 0.5, tiltY: 0.2 },
      { r: 3.75, tube: 0.016, color: 0xefaa1f, opacity: 0.42, tiltX: -0.7, tiltY: 0.5 },
      { r: 4.5, tube: 0.01, color: 0xede8dd, opacity: 0.18, tiltX: 1.1, tiltY: -0.4 },
    ];

    for (const spec of ringSpecs) {
      const geo = new THREE.TorusGeometry(spec.r, spec.tube, 20, 140);
      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        metalness: 0.9,
        roughness: 0.2,
        transparent: true,
        opacity: spec.opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(spec.tiltX, spec.tiltY, 0);
      sculpture.add(mesh);
      rings.push(mesh);
    }

    // 450-particle golden arena constellation
    const pCount = 450;
    const pPositions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const radius = 3.2 + Math.random() * 7.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xffe082,
      size: 0.045,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Subtle pointer parallax
    let mouseX = 0;
    let mouseY = 0;
    const onMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const onResize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    let smoothProgress = 0;

    const animate = () => {
      const t = clock.getElapsedTime();
      const targetP = progressRef.current;
      smoothProgress += (targetP - smoothProgress) * 0.06;

      if (!reducedMotion) {
        // Evolve sculpture position, scale & orbit with scroll progress
        const angle = smoothProgress * Math.PI * 2.4;
        sculpture.rotation.y = angle + t * 0.08 + mouseX * 0.22;
        sculpture.rotation.x = Math.sin(smoothProgress * Math.PI * 2) * 0.35 + mouseY * 0.15;

        // Shift laterally across chapters so text always has clean breathing room
        const targetX = Math.sin(smoothProgress * Math.PI * 3) * 1.85;
        sculpture.position.x += (targetX - sculpture.position.x) * 0.05;
        sculpture.position.y = Math.cos(t * 0.55) * 0.18;

        // Dynamic camera push-in through eras
        const targetZ = 9.5 - Math.sin(smoothProgress * Math.PI) * 1.8;
        camera.position.z += (targetZ - camera.position.z) * 0.05;
        camera.position.x += (mouseX * 0.35 - camera.position.x) * 0.04;
        camera.position.y += (-mouseY * 0.25 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);

        rings[0].rotation.z = t * 0.14 + smoothProgress * 2.2;
        rings[1].rotation.x = -0.7 + smoothProgress * 1.8;
        rings[1].rotation.z = -t * 0.11;
        rings[2].rotation.y = -0.4 + smoothProgress * 2.6 + t * 0.06;

        particles.rotation.y = t * 0.025 + smoothProgress * 0.9;
        particles.rotation.x = smoothProgress * 0.4;

        // Shift key light warmth subtly per chapter
        goldKey.position.x = Math.cos(t * 0.4 + chapterRef.current) * 6;
        goldKey.position.y = Math.sin(t * 0.3 + chapterRef.current) * 4;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onResize);
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      rings.forEach((r) => {
        r.geometry.dispose();
        (r.material as THREE.Material).dispose();
      });
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
    />
  );
}

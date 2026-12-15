"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export function HeroCrest3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 600;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Arena studio lighting — Magic Gold 3-stop spectrum
    const ambient = new THREE.AmbientLight(0xede8dd, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffe082, 2.8);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xefaa1f, 6.5, 18);
    rimLight.position.set(-4.5, -2.5, 4);
    scene.add(rimLight);

    const backLight = new THREE.PointLight(0x9e6508, 4.0, 14);
    backLight.position.set(0, 4, -5);
    scene.add(backLight);

    // Root pivot group
    const group = new THREE.Group();
    scene.add(group);

    // Load real Compton Magic crest texture
    const loader = new THREE.TextureLoader();
    const crestTex = loader.load("/images/brand/crest.png");
    crestTex.colorSpace = THREE.SRGBColorSpace;
    crestTex.anisotropy = 8;

    // Sculpted 3D Metallic Medallion
    const coinGeo = new THREE.CylinderGeometry(1.92, 1.92, 0.24, 96, 1);
    coinGeo.rotateX(Math.PI / 2);

    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xefaa1f,
      metalness: 0.92,
      roughness: 0.22,
    });

    const faceMat = new THREE.MeshStandardMaterial({
      map: crestTex,
      color: 0xffffff,
      metalness: 0.35,
      roughness: 0.28,
      transparent: true,
    });

    const medallion = new THREE.Mesh(coinGeo, [rimMat, faceMat, faceMat]);
    group.add(medallion);

    // Subtle beveled outer gold bezel ring
    const bezelGeo = new THREE.TorusGeometry(1.96, 0.065, 32, 120);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0xffe082,
      metalness: 0.95,
      roughness: 0.16,
    });
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    group.add(bezel);

    // Two delicate orbiting championship rings
    const ring1Geo = new THREE.TorusGeometry(2.55, 0.012, 16, 140);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xefaa1f,
      metalness: 0.85,
      roughness: 0.25,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
    scene.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(3.05, 0.008, 16, 140);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xede8dd,
      metalness: 0.7,
      roughness: 0.3,
      transparent: true,
      opacity: 0.22,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-Math.PI * 0.28, -Math.PI * 0.22, 0.4);
    scene.add(ring2);

    // 3D floating gold stardust around the medallion
    const starCount = 120;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 2.6 + Math.random() * 2.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffe082,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Pointer drag & hover parallax
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0;
    let velY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let mouseNormX = 0;
    let mouseNormY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      mouseNormX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseNormY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        velY = dx * 0.009;
        velX = dy * 0.009;
        targetRotY += velY;
        targetRotX += velX;
        prevX = e.clientX;
        prevY = e.clientY;
      }
    };

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      const t = clock.getElapsedTime();

      if (!reducedMotion) {
        if (!isDragging) {
          velX *= 0.94;
          velY *= 0.94;
          targetRotX += velX;
          targetRotY += velY + 0.0035;
        }

        const desiredY = targetRotY + mouseNormX * 0.25;
        const desiredX = Math.max(
          -0.6,
          Math.min(0.6, targetRotX + mouseNormY * 0.2)
        );

        group.rotation.y += (desiredY - group.rotation.y) * 0.08;
        group.rotation.x += (desiredX - group.rotation.x) * 0.08;
        group.position.y = Math.sin(t * 0.9) * 0.1;

        ring1.rotation.z = t * 0.12;
        ring2.rotation.z = -t * 0.08;
        stars.rotation.y = t * 0.04;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      coinGeo.dispose();
      rimMat.dispose();
      faceMat.dispose();
      bezelGeo.dispose();
      bezelMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      starGeo.dispose();
      starMat.dispose();
      crestTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D Compton Magic Crest — drag to rotate"
      className="relative h-[420px] w-full cursor-grab active:cursor-grabbing sm:h-[520px] lg:h-[620px]"
    >
      {/* Subtle gold radial backglow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(239,170,31,0.22) 0%, rgba(158,101,8,0.08) 42%, transparent 70%)",
        }}
      />
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full px-3.5 py-1 apple-glass">
        <span className="meta text-[9.5px] text-[#ede8dd]/65">
          DRAG TO SPIN 3D CREST
        </span>
      </div>
    </div>
  );
}

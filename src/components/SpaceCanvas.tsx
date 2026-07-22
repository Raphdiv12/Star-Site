"use client";

import { useEffect, useRef, Suspense, useState, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Module-level cursor store — avoids React re-renders on every mouse move
export const cursorStore = { x: 0, y: 0 };

// ─── StarField ─────────────────────────────────────────────────────────────
function StarField() {
  const microRef = useRef<THREE.Points>(null!);
  const brightRef = useRef<THREE.Points>(null!);
  const accentRef = useRef<THREE.Points>(null!);

  // Build geometries once — stable reference
  const geos = useMemo(() => {
    // Micro stars — 1400, barely visible, wide distribution
    const mPos = new Float32Array(1400 * 3);
    for (let i = 0; i < 1400; i++) {
      mPos[i * 3]     = (Math.random() - 0.5) * 90;
      mPos[i * 3 + 1] = (Math.random() - 0.5) * 60;
      mPos[i * 3 + 2] = (Math.random() - 0.5) * 30 - 8;
    }
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute("position", new THREE.BufferAttribute(mPos, 3));

    // Bright stars — 420, more visible, deeper z-plane
    const bPos = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i++) {
      bPos[i * 3]     = (Math.random() - 0.5) * 110;
      bPos[i * 3 + 1] = (Math.random() - 0.5) * 75;
      bPos[i * 3 + 2] = (Math.random() - 0.5) * 22 - 18;
    }
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute("position", new THREE.BufferAttribute(bPos, 3));

    // Accent near-stars — 120, slightly bluish, sparse foreground
    const aPos = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i++) {
      aPos[i * 3]     = (Math.random() - 0.5) * 44;
      aPos[i * 3 + 1] = (Math.random() - 0.5) * 32;
      aPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    const aGeo = new THREE.BufferGeometry();
    aGeo.setAttribute("position", new THREE.BufferAttribute(aPos, 3));

    return { mGeo, bGeo, aGeo };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    if (typeof window === "undefined") return;

    const cx = (cursorStore.x / (window.innerWidth  || 1) - 0.5) * 2;
    const cy = (cursorStore.y / (window.innerHeight || 1) - 0.5) * 2;

    if (microRef.current) {
      microRef.current.rotation.y = t * 0.00011 + cx * 0.0035;
      microRef.current.rotation.x = cy * 0.0035 + t * 0.00005;
      // Subtle twinkle via opacity oscillation
      const mat = microRef.current.material as THREE.PointsMaterial;
      mat.opacity = 0.14 + Math.sin(t * 0.4) * 0.03;
    }
    if (brightRef.current) {
      brightRef.current.rotation.y = t * 0.00006 + cx * 0.006;
      brightRef.current.rotation.x = cy * 0.006;
    }
    if (accentRef.current) {
      accentRef.current.rotation.y = cx * 0.011;
      accentRef.current.rotation.x = cy * 0.011;
    }
  });

  return (
    <>
      {/* Micro stars */}
      <points ref={microRef} geometry={geos.mGeo}>
        <pointsMaterial
          color="#c8d5e2"
          size={0.028}
          sizeAttenuation
          transparent
          opacity={0.15}
          depthWrite={false}
        />
      </points>

      {/* Bright distant stars */}
      <points ref={brightRef} geometry={geos.bGeo}>
        <pointsMaterial
          color="#e8f0f8"
          size={0.055}
          sizeAttenuation
          transparent
          opacity={0.32}
          depthWrite={false}
        />
      </points>

      {/* Accent near-stars — muted cyan tint */}
      <points ref={accentRef} geometry={geos.aGeo}>
        <pointsMaterial
          color="#a0cce8"
          size={0.038}
          sizeAttenuation
          transparent
          opacity={0.2}
          depthWrite={false}
        />
      </points>
    </>
  );
}

// ─── Nebula Layer — ambient depth glow ─────────────────────────────────────
function NebulaLayer() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.elapsedTime;
    // Very slow drift
    meshRef.current.rotation.z = t * 0.0004;
    // Subtle opacity pulse
    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.12 + Math.sin(t * 0.15) * 0.04;
  });

  const texture = useMemo(() => {
    // Build a soft radial gradient texture
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(
      size / 2, size / 2, 0,
      size / 2, size / 2, size / 2
    );
    gradient.addColorStop(0,   "rgba(40, 100, 180, 0.9)");
    gradient.addColorStop(0.35,"rgba(30, 70, 140, 0.5)");
    gradient.addColorStop(0.7, "rgba(20, 30, 80, 0.15)");
    gradient.addColorStop(1,   "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, []);

  return (
    <mesh ref={meshRef} position={[3, -2, -22]} rotation={[0.2, 0.1, 0]}>
      <planeGeometry args={[38, 30]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={0.14}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

// ─── Deep background plane ──────────────────────────────────────────────────
function VoidPlane() {
  return (
    <mesh position={[0, 0, -30]}>
      <planeGeometry args={[220, 155]} />
      <meshBasicMaterial color="#020207" transparent opacity={0.96} depthWrite={false} />
    </mesh>
  );
}

// ─── SpaceCanvas ────────────────────────────────────────────────────────────
export function SpaceCanvas() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const onMove = (e: MouseEvent) => {
      cursorStore.x = e.clientX;
      cursorStore.y = e.clientY;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  if (!mounted) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--z-bg)" as unknown as number,
        pointerEvents: "none",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 14], fov: 48, near: 0.1, far: 130 }}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: "high-performance",
        }}
        dpr={[1, 1.5]}
        frameloop="always"
        style={{ background: "transparent" }}
      >
        <Suspense fallback={null}>
          <VoidPlane />
          <NebulaLayer />
          <StarField />
        </Suspense>
      </Canvas>
    </div>
  );
}

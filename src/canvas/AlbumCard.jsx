// ─── AlbumCard.jsx ────────────────────────────────────────────────────────
// A single card on the Fibonacci sphere.
// Uses a custom ShaderMaterial with the holographic GLSL shaders.

import { useRef, useMemo, useState } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import holographicVert from "../shaders/holographic.vert?raw";
import holographicFrag from "../shaders/holographic.frag?raw";

/**
 * Generate a canvas-based fallback texture when no image URL is available.
 */
function makeFallbackTexture(title) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const hue = ((title.charCodeAt(0) || 0) * 37 + title.length * 71) % 360;
  const grd = ctx.createLinearGradient(0, 0, 256, 256);
  grd.addColorStop(0, `hsl(${hue}, 60%, 18%)`);
  grd.addColorStop(1, `hsl(${(hue + 40) % 360}, 50%, 10%)`);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = "bold 20px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const words = title.split(" ");
  words.forEach((w, i) => ctx.fillText(w, 128, 110 + i * 28));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function AlbumCard({
  track,
  position,
  rotation,
  cardWidth,
  cardHeight,
  isHovered,
  isLocked,
  onPointerOver,
  onPointerOut,
  onClick,
}) {
  const matRef = useRef();
  const meshRef = useRef();

  // Load texture or generate fallback
  const texture = useMemo(() => {
    if (!track.imageUrl) return makeFallbackTexture(track.title);
    const loader = new THREE.TextureLoader();
    loader.crossOrigin = "anonymous";
    const tex = loader.load(
      track.imageUrl,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.minFilter = THREE.LinearFilter;
        t.magFilter = THREE.LinearFilter;
      },
      undefined,
      () => {
        // fallback on error
        if (matRef.current) {
          matRef.current.uniforms.uTexture.value = makeFallbackTexture(track.title);
        }
      }
    );
    return tex;
  }, [track.imageUrl, track.title]);

  // Uniforms
  const uniforms = useMemo(
    () => ({
      uTexture: { value: texture },
      uTime: { value: 0 },
      uFocus: { value: 0 },
      uHover: { value: 0 },
      uDissolve: { value: 0 },
      uLocked: { value: isLocked ? 1.0 : 0.0 },
      uResolution: {
        value: new THREE.Vector2(window.innerWidth, window.innerHeight),
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Per-frame updates
  useFrame(({ clock, camera }) => {
    if (!matRef.current || !meshRef.current) return;

    const elapsed = clock.getElapsedTime();
    matRef.current.uniforms.uTime.value = elapsed;

    // Compute focus from camera distance
    const worldPos = new THREE.Vector3();
    meshRef.current.getWorldPosition(worldPos);
    const camPos = new THREE.Vector3();
    camera.getWorldPosition(camPos);
    const dist = worldPos.distanceTo(camPos);
    const maxDist = 15;
    const focus = THREE.MathUtils.clamp(1 - (dist - 6) / maxDist, 0, 1);

    // Lerp focus
    matRef.current.uniforms.uFocus.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uFocus.value,
      focus,
      0.08
    );

    // Lerp hover
    const hoverTarget = isHovered ? 1.0 : 0.0;
    matRef.current.uniforms.uHover.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uHover.value,
      hoverTarget,
      0.12
    );

    // Scale based on focus
    const scale = THREE.MathUtils.lerp(0.7, 1.3, focus);
    meshRef.current.scale.setScalar(
      THREE.MathUtils.lerp(meshRef.current.scale.x, scale, 0.08)
    );
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={rotation}
      userData={{ track }}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onClick={onClick}
    >
      <planeGeometry args={[cardWidth, cardHeight]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={holographicVert}
        fragmentShader={holographicFrag}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

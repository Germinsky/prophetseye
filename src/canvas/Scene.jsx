// ─── Scene.jsx ────────────────────────────────────────────────────────────
// The master R3F Canvas: sets up the 3D scene with lighting, fog,
// FibonacciSphere, DigitalDust, CameraRig, and post-processing.

import { useRef, useState, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";
import { FibonacciSphere } from "./FibonacciSphere";
import { DigitalDust } from "./DigitalDust";
import { CameraRig } from "./CameraRig";
import { ProphetMode } from "./ProphetMode";
import {
  CAMERA_FOV,
  ZOOM_START,
  BG_COLOR,
  FOG_DENSITY,
} from "../lib/constants";

export function Scene({
  tracks,
  searchQuery,
  prophetMode,
  tokenGatePass,
  onTrackHover,
  onTrackUnhover,
  onTrackClick,
}) {
  const sphereRef = useRef();
  const [hoveredIdx, setHoveredIdx] = useState(-1);

  const handleHover = useCallback(
    (idx) => {
      setHoveredIdx(idx);
      onTrackHover?.(idx, tracks[idx]);
    },
    [onTrackHover, tracks]
  );

  const handleUnhover = useCallback(() => {
    setHoveredIdx(-1);
    onTrackUnhover?.();
  }, [onTrackUnhover]);

  const handleClick = useCallback(
    (idx, track) => {
      onTrackClick?.(idx, track);
    },
    [onTrackClick]
  );

  return (
    <Canvas
      camera={{
        fov: CAMERA_FOV,
        near: 0.1,
        far: 200,
        position: [0, 0, ZOOM_START],
      }}
      gl={{
        antialias: true,
        alpha: false,
        outputColorSpace: THREE.SRGBColorSpace,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(BG_COLOR);
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      {/* Fog */}
      <fogExp2 attach="fog" args={[BG_COLOR, FOG_DENSITY]} />

      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <pointLight
        color={0x1db954}
        intensity={2}
        distance={40}
        position={[5, 8, 10]}
      />
      <pointLight
        color={0x7c3aed}
        intensity={1.5}
        distance={40}
        position={[-6, -4, 12]}
      />

      {/* Camera controls */}
      <CameraRig sphereRef={sphereRef} />

      {/* Digital Dust particle field */}
      <DigitalDust />

      {/* The Orb */}
      {tracks.length > 0 && (
        <FibonacciSphere
          ref={sphereRef}
          tracks={tracks}
          hoveredIdx={hoveredIdx}
          onHover={handleHover}
          onUnhover={handleUnhover}
          onCardClick={handleClick}
          searchQuery={searchQuery}
          tokenGatePass={tokenGatePass}
        />
      )}

      {/* Post-processing */}
      <EffectComposer enabled={prophetMode}>
        <ProphetMode active={prophetMode} />
      </EffectComposer>
    </Canvas>
  );
}

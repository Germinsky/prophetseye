// ─── FibonacciSphere.jsx ──────────────────────────────────────────────────
// The Orb — places N AlbumCard planes on a Fibonacci sphere.
// Handles auto-rotation, momentum drag, and dissolve filtering.

import { useRef, useMemo, useCallback, forwardRef, useImperativeHandle } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AlbumCard } from "./AlbumCard";
import { fibonacciSpherePoints, lookAwayRotation } from "../lib/fibonacci";
import {
  ORB_RADIUS,
  CARD_WIDTH,
  CARD_HEIGHT,
  AUTO_SPIN_SPEED,
  MOMENTUM_DAMPING,
  LOCKED_CATEGORY_SLUG,
} from "../lib/constants";

export const FibonacciSphere = forwardRef(function FibonacciSphere(
  {
    tracks,
    hoveredIdx,
    onHover,
    onUnhover,
    onCardClick,
    searchQuery,
    tokenGatePass,
  },
  ref
) {
  const groupRef = useRef();
  const momentum = useRef({ x: 0, y: 0 });
  const autoSpeed = useRef(AUTO_SPIN_SPEED);

  // Compute positions once
  const points = useMemo(
    () => fibonacciSpherePoints(tracks.length, ORB_RADIUS),
    [tracks.length]
  );

  // Search filter — which cards are dissolved
  const dissolveMap = useMemo(() => {
    const q = (searchQuery || "").toLowerCase().trim();
    if (!q) return {};
    const map = {};
    tracks.forEach((t, i) => {
      const match =
        t.title.toLowerCase().includes(q) ||
        t.excerpt.toLowerCase().includes(q);
      if (!match) map[i] = true;
    });
    return map;
  }, [searchQuery, tracks]);

  // Per-frame rotation + momentum
  useFrame(() => {
    if (!groupRef.current) return;

    groupRef.current.rotation.y += autoSpeed.current + momentum.current.x;
    groupRef.current.rotation.x += momentum.current.y;

    momentum.current.x *= MOMENTUM_DAMPING;
    momentum.current.y *= MOMENTUM_DAMPING;

    // Clamp vertical rotation
    groupRef.current.rotation.x = THREE.MathUtils.clamp(
      groupRef.current.rotation.x,
      -Math.PI * 0.35,
      Math.PI * 0.35
    );
  });

  // Exposed for CameraRig drag handler
  const applyMomentum = useCallback((dx, dy) => {
    momentum.current.x = dx;
    momentum.current.y = dy;
  }, []);

  const pauseSpin = useCallback(() => {
    autoSpeed.current = 0;
  }, []);

  const resumeSpin = useCallback(() => {
    autoSpeed.current = AUTO_SPIN_SPEED;
  }, []);

  // Expose imperative methods to the parent via ref
  useImperativeHandle(ref, () => ({
    __applyMomentum: applyMomentum,
    __pauseSpin: pauseSpin,
    __resumeSpin: resumeSpin,
    get current() { return groupRef.current; },
  }), [applyMomentum, pauseSpin, resumeSpin]);

  return (
    <group ref={groupRef}>
      {tracks.map((track, i) => {
        const p = points[i];
        if (!p) return null;
        const rot = lookAwayRotation(p.x, p.y, p.z);

        // Is this a locked post (token-gated)?
        const hasLockedCat =
          track.categories?.some(
            (c) => c.slug === LOCKED_CATEGORY_SLUG
          ) ?? false;
        const isLocked = hasLockedCat && !tokenGatePass;

        return (
          <AlbumCard
            key={track.id}
            track={track}
            position={[p.x, p.y, p.z]}
            rotation={[rot.x, rot.y, rot.z]}
            cardWidth={CARD_WIDTH}
            cardHeight={CARD_HEIGHT}
            isHovered={hoveredIdx === i}
            isLocked={isLocked}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHover(i);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              onUnhover();
            }}
            onClick={(e) => {
              e.stopPropagation();
              onCardClick(i, track);
            }}
          />
        );
      })}
    </group>
  );
});

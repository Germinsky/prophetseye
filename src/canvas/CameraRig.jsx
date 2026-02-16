// ─── CameraRig.jsx ────────────────────────────────────────────────────────
// Handles momentum-based drag-to-spin + scroll-to-zoom.
// Reads pointer events from the Canvas and drives the FibonacciSphere group.

import { useRef, useCallback, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ZOOM_MIN,
  ZOOM_MAX,
  ZOOM_START,
  ZOOM_SPEED,
  DRAG_SENSITIVITY,
} from "../lib/constants";

export function CameraRig({ sphereRef }) {
  const { camera, gl } = useThree();
  const zoomTarget = useRef(ZOOM_START);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Smooth zoom lerp every frame
  useFrame(() => {
    camera.position.z += (zoomTarget.current - camera.position.z) * 0.08;
  });

  // ── Pointer events ──────────────────────────────────────────────────
  const onPointerDown = useCallback(
    (e) => {
      isDragging.current = true;
      dragStart.current = { x: e.clientX, y: e.clientY };
      gl.domElement.style.cursor = "grabbing";
      sphereRef.current?.__pauseSpin?.();
    },
    [gl, sphereRef]
  );

  const onPointerMove = useCallback(
    (e) => {
      if (!isDragging.current) return;
      const dx = (e.clientX - dragStart.current.x) * DRAG_SENSITIVITY;
      const dy = (e.clientY - dragStart.current.y) * DRAG_SENSITIVITY * 0.66;
      sphereRef.current?.__applyMomentum?.(dx, dy);
      dragStart.current = { x: e.clientX, y: e.clientY };
    },
    [sphereRef]
  );

  const onPointerUp = useCallback(() => {
    isDragging.current = false;
    gl.domElement.style.cursor = "grab";
    sphereRef.current?.__resumeSpin?.();
  }, [gl, sphereRef]);

  // ── Wheel → Zoom ───────────────────────────────────────────────────
  const onWheel = useCallback((e) => {
    e.preventDefault();
    zoomTarget.current = THREE.MathUtils.clamp(
      zoomTarget.current + e.deltaY * ZOOM_SPEED,
      ZOOM_MIN,
      ZOOM_MAX
    );
  }, []);

  // Attach / detach DOM events
  useEffect(() => {
    const dom = gl.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointerleave", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: false });
    dom.style.cursor = "grab";

    return () => {
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointerleave", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
    };
  }, [gl, onPointerDown, onPointerMove, onPointerUp, onWheel]);

  return null; // No visual output — purely imperative
}

// ─── Fibonacci Sphere — Equidistant Point Distribution ────────────────────
//
// Given N points, distribute them (approximately) evenly across a unit sphere
// using the Fibonacci / golden-spiral method.
//
// Math:
//   φ  = (1 + √5) / 2                     (golden ratio)
//   θᵢ = 2π·i / φ                          (azimuthal angle, golden angle step)
//   φᵢ = acos(1 − 2(i + 0.5) / n)         (polar angle, uniform area band)
//
//   x  = sin(φᵢ)·cos(θᵢ)·r
//   y  = cos(φᵢ)·r
//   z  = sin(φᵢ)·sin(θᵢ)·r

const PHI = (1 + Math.sqrt(5)) / 2;

/**
 * Generate N points on a Fibonacci sphere of given radius.
 *
 * @param {number} n      Number of points
 * @param {number} radius Sphere radius (default 6)
 * @returns {{ x: number, y: number, z: number }[]}
 */
export function fibonacciSpherePoints(n, radius = 6) {
  const points = [];
  for (let i = 0; i < n; i++) {
    const theta = (2 * Math.PI * i) / PHI;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / n);

    points.push({
      x: Math.sin(phi) * Math.cos(theta) * radius,
      y: Math.cos(phi) * radius,
      z: Math.sin(phi) * Math.sin(theta) * radius,
    });
  }
  return points;
}

/**
 * Compute the outward-facing Euler rotation for a point on the sphere.
 * The card should face away from the centre (look outward).
 */
export function lookAwayRotation(x, y, z) {
  const len = Math.sqrt(x * x + y * y + z * z);
  if (len === 0) return { x: 0, y: 0, z: 0 };

  // Spherical → Euler
  const rotY = Math.atan2(x, z);
  const rotX = -Math.asin(y / len);

  return { x: rotX, y: rotY, z: 0 };
}

// ─── Digital Dust — Vertex Shader ─────────────────────────────────────────
// Each particle drifts lazily through 3D space.

uniform float uTime;

attribute float aSize;
attribute float aSpeed;
attribute float aPhase;

varying float vAlpha;

void main() {
  vec3 pos = position;

  // Gentle drift
  pos.x += sin(uTime * aSpeed * 0.3 + aPhase)       * 2.0;
  pos.y += cos(uTime * aSpeed * 0.2 + aPhase * 1.3)  * 1.5;
  pos.z += sin(uTime * aSpeed * 0.15 + aPhase * 0.7) * 2.5;

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);

  // Fade with distance
  float dist = -mvPos.z;
  vAlpha = smoothstep(60.0, 5.0, dist) * 0.6;

  // Size attenuation
  gl_PointSize = aSize * (200.0 / dist);
  gl_Position = projectionMatrix * mvPos;
}

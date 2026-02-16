// ─── Holographic Album Cover — Vertex Shader ─────────────────────────────
// Passes UVs, world position, and a subtle breathing wobble for focused cards.

uniform float uTime;
uniform float uFocus;    // 0 → background card, 1 → front-and-centre
uniform float uDissolve; // 0 → fully visible, 1 → dissolved

varying vec2  vUv;
varying float vFocus;
varying float vDissolve;
varying vec3  vWorldPos;

void main() {
  vUv       = uv;
  vFocus    = uFocus;
  vDissolve = uDissolve;

  // Breathing wobble when focused
  vec3 pos = position;
  float breathe = sin(uTime * 2.0) * 0.02 * uFocus;
  pos += normal * breathe;

  vec4 worldPos = modelMatrix * vec4(pos, 1.0);
  vWorldPos = worldPos.xyz;

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}

// ─── Holographic Album Cover — Fragment Shader ───────────────────────────
// Chromatic aberration, scanlines, edge glow, hover rim, noise dissolve.

precision highp float;

uniform sampler2D uTexture;
uniform float     uTime;
uniform float     uFocus;
uniform float     uHover;
uniform float     uDissolve;
uniform float     uLocked;   // 1.0 = token-gated, texture hidden
uniform vec2      uResolution;

varying vec2  vUv;
varying float vFocus;
varying float vDissolve;
varying vec3  vWorldPos;

/* ── Noise ─────────────────────────────────────────────────────────────── */
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  vec2 uv = vUv;

  // ── Chromatic Aberration ─────────────────────────────────────────
  float aberration = (0.003 + uFocus * 0.006 + uHover * 0.004);
  float r = texture2D(uTexture, uv + vec2( aberration, 0.0)).r;
  float g = texture2D(uTexture, uv).g;
  float b = texture2D(uTexture, uv + vec2(-aberration, aberration * 0.5)).b;
  vec3 color = vec3(r, g, b);

  // ── Locked overlay (token-gated) ─────────────────────────────────
  // When locked, replace texture with glitchy noise pattern
  if (uLocked > 0.5) {
    float n = noise(uv * 12.0 + uTime * 0.5);
    float scanLock = sin(uv.y * 80.0 + uTime * 4.0) * 0.5 + 0.5;
    color = mix(
      vec3(0.06, 0.04, 0.12),              // deep purple base
      vec3(0.48, 0.23, 0.93) * scanLock,    // purple scanline
      n * 0.6
    );
    // "LOCKED" vignette glow
    float lockEdge = 1.0 - smoothstep(0.3, 0.5, length(uv - 0.5));
    color += vec3(0.48, 0.23, 0.93) * lockEdge * 0.3;
  }

  // ── Scanlines ────────────────────────────────────────────────────
  float scanline = sin(uv.y * 300.0 + uTime * 2.0) * 0.04;
  color -= scanline;

  // ── Edge Glow (brand green) ──────────────────────────────────────
  float edge = 1.0 - smoothstep(0.0, 0.08, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
  vec3 brandGreen = vec3(0.114, 0.725, 0.329); // #1DB954
  color += brandGreen * edge * (0.4 + uFocus * 0.6);

  // ── Hover Rim ────────────────────────────────────────────────────
  vec3 purple = vec3(0.486, 0.227, 0.929); // #7C3AED
  color += purple * edge * uHover * 0.8;

  // ── Brightness by focus ──────────────────────────────────────────
  color *= (0.5 + uFocus * 0.5);

  // ── Dissolve (search filter) ─────────────────────────────────────
  float dissolveNoise = noise(uv * 8.0 + uTime * 0.3);
  float dissolveEdge = smoothstep(vDissolve - 0.05, vDissolve + 0.05, dissolveNoise);
  float alpha = dissolveEdge;

  // Dissolve edge glow
  float glowBand = smoothstep(vDissolve - 0.12, vDissolve, dissolveNoise)
                 - smoothstep(vDissolve, vDissolve + 0.12, dissolveNoise);
  color += brandGreen * glowBand * 2.0;

  // ── Vignette ─────────────────────────────────────────────────────
  float vignette = 1.0 - smoothstep(0.4, 0.71, length(uv - 0.5));
  color *= vignette;

  // ── Holographic shimmer ──────────────────────────────────────────
  float shimmer = sin(uv.x * 40.0 + uv.y * 40.0 + uTime * 3.0) * 0.03 * uFocus;
  color += shimmer;

  gl_FragColor = vec4(color, alpha);
}

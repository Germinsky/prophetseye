// ─── Digital Dust — Fragment Shader ───────────────────────────────────────
// Soft circle particles with a cool-blue tint.

precision highp float;

varying float vAlpha;

void main() {
  // Soft circle
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float alpha = smoothstep(0.5, 0.1, d) * vAlpha;

  // Cool blue-white tint
  vec3 color = mix(vec3(0.4, 0.6, 1.0), vec3(0.9, 0.95, 1.0), d);

  gl_FragColor = vec4(color, alpha);
}

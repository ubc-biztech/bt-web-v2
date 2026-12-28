const helpers = `
precision highp float;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash(cell), hash(cell + vec2(1, 0)), u.x),
    mix(hash(cell + vec2(0, 1)), hash(cell + vec2(1, 1)), u.x),
    u.y
  );
}
`;

export const daylightShader = `${helpers}
void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 p = gl_FragCoord.xy / max(uResolution.x, uResolution.y) * 1.8;
  float t = uTime * 0.03;
  p += vec2(noise(p + t), noise(p + 40.0 - t)) * 0.7 + uPointer * 0.03;

  float top = smoothstep(0.35, 1.1, uv.y);
  float glow = smoothstep(0.3, 0.85, noise(p + vec2(t, -t))) * (0.25 + 0.75 * top);
  float wave = smoothstep(0.45, 0.9, noise(p * 1.6 + vec2(9.0 - t * 2.0, t)));

  vec3 color = mix(vec3(0.976, 0.982, 0.996), vec3(0.80, 0.875, 1.0), glow * 0.75);
  float dots = 1.0 - smoothstep(0.06, 0.12, length(fract(gl_FragCoord.xy / 20.0) - 0.5));
  color = mix(color, vec3(0.08, 0.28, 0.90), dots * wave * 0.2);
  color += (hash(gl_FragCoord.xy) - 0.5) * 0.012;
  gl_FragColor = vec4(color, 1.0);
}
`;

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

const createNightShader = (zoom: string) => `${helpers}
#define ZOOM ${zoom}
float stars(vec2 p, float scale, float threshold) {
  vec2 cell = floor(p * scale);
  float seed = hash(cell);
  vec2 center = 0.25 + 0.5 * vec2(hash(cell + 7.0), hash(cell + 19.0));
  float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + seed * 2.0) + seed * 40.0);
  float size = mix(0.05, 0.13, hash(cell + 31.0));
  return step(threshold, seed) * twinkle *
    (1.0 - smoothstep(0.0, size, length(fract(p * scale) - center)));
}

vec3 stream(vec2 p, float offset, float density) {
  float bend = 0.2 * sin(p.x * 1.5 + offset + uTime * 0.16) +
    0.07 * sin(p.x * 3.7 - uTime * 0.23 + offset);
  float distance = p.y - bend;
  vec2 grid = vec2(p.x * density - uTime * 0.9, distance * density);
  vec2 cell = floor(grid);
  float falloff = exp(-distance * distance * 75.0);
  float dot = 1.0 - smoothstep(0.1, 0.42, length(fract(grid) - 0.5));
  float shimmer = 0.35 + 0.65 * noise(cell * 0.35 + uTime * 0.5);
  vec3 tint = mix(vec3(0.16, 0.32, 1.0), vec3(0.82, 0.88, 1.0), falloff);
  return tint * (dot * shimmer * falloff + falloff * 0.13);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y * ZOOM;
  vec2 drift = uPointer * 0.04;
  float haze = noise(p * 1.7 + uTime * 0.05) * noise(p * 2.6 - uTime * 0.04);

  vec3 color = vec3(0.012, 0.016, 0.045);
  color += vec3(0.10, 0.13, 0.42) * haze * 0.9;
  color += vec3(0.8, 0.86, 1.0) * stars(p + drift * 0.5, 9.0, 0.6);
  color += vec3(0.45, 0.58, 1.0) * stars(p + drift + 3.0, 17.0, 0.72) * 0.8;

  vec2 q = mat2(0.86, 0.5, -0.5, 0.86) * (p + drift * 1.8 - vec2(uResolution.x / uResolution.y * 0.3, 0.12));
  float fade = mix(0.2, 1.0, smoothstep(0.4, 0.85, gl_FragCoord.x / uResolution.x));
  color += stream(q, 0.0, 46.0) * fade;
  color += stream(q + vec2(0.3, 0.36), 2.4, 60.0) * 0.45 * fade;
  color += (hash(gl_FragCoord.xy) - 0.5) * 0.02;
  gl_FragColor = vec4(color, 1.0);
}
`;

export const nightShader = createNightShader("1.0");

export const fullscreenNightShader = createNightShader("2.2");

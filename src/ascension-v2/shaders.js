export const STARFIELD_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uWarp;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;
    // Subtle orbital drift + warp-speed Z-flow
    pos.z = mod(pos.z + uTime * (1.2 + uWarp * 28.0) + 70.0, 120.0) - 90.0;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(1.0, -mvPosition.z);
    float twinkle = 0.65 + 0.35 * sin(uTime * 1.8 + aSeed * 18.0);
    vAlpha = twinkle * smoothstep(95.0, 15.0, dist);
    gl_PointSize = aSize * uPixelRatio * (180.0 / dist) * (1.0 + uWarp * 1.6);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const STARFIELD_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, core * core * vAlpha);
  }
`;

export const NEBULA_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const NEBULA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float radial = smoothstep(0.52, 0.05, length(centered));
    float n1 = fbm(vUv * 3.2 + vec2(uTime * 0.02, -uTime * 0.015));
    float n2 = fbm(vUv * 5.0 - vec2(uTime * 0.015, uTime * 0.02));
    vec3 col = mix(uSecondary, uPrimary, smoothstep(0.25, 0.78, n1));
    float alpha = radial * smoothstep(0.22, 0.85, n1 * 0.65 + n2 * 0.35) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

// Fragment shader for the site background. Uniform contract: see composables/useShaderCanvas.ts.
import { TERRAIN } from '~/utils/terrain'

const glf = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n))

const HEADER = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_dpr;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_mouseActive;
uniform float u_scroll;
uniform float u_intro;
uniform vec3 u_bg;
uniform vec3 u_ink;
uniform vec3 u_accent;
uniform sampler2D u_dem;
uniform float u_demReady;
out vec4 outColor;

// 2D simplex noise — Ashima Arts / Stefan Gustavson (MIT).
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
`

/**
 * Site background — "living blueprint".
 * A topographic survey of the real relief of Liège (see utils/terrain.ts): one contour
 * every TERRAIN.interval metres, an index contour every 5th line, as on survey maps. A sub-texel
 * drift keeps the map alive without misrepresenting it. The cursor is a scanner: it raises
 * the terrain and lights the contours around it in the accent.
 * Intro: a survey wave expands from the centre and draws the map.
 */
export const topoFrag = HEADER + /* glsl */ `
const float ZOOM = ${glf(TERRAIN.zoom)};
const float PAN = ${glf(TERRAIN.scrollPan)};
const float ELEV_MIN = ${glf(TERRAIN.minElevation)};
const float ELEV_MAX = ${glf(TERRAIN.maxElevation)};
const float INTERVAL = ${glf(TERRAIN.interval)};

float lineMask(float f, float halfWidthPx) {
  float fw = max(fwidth(f), 1e-4);
  float d = abs(fract(f + 0.5) - 0.5) / fw;
  return 1.0 - smoothstep(halfWidthPx - 0.6, halfWidthPx + 0.6, d);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - 0.5 * u_res) / u_res.y;
  vec2 m = (u_mouse * u_res - 0.5 * u_res) / u_res.y;

  // "Cover" mapping of the square heightmap — mirrored by screenToUv() in utils/terrain.ts.
  float s = ZOOM / max(u_res.x / u_res.y, 1.0);
  vec2 uv = 0.5 + p * s + vec2(0.0, u_scroll * PAN);
  float t = u_time * 0.05;
  uv += 0.0016 * vec2(snoise(uv * 7.0 + vec2(t, 0.0)), snoise(uv * 7.0 + vec2(3.1, -t)));

  float elev = mix(ELEV_MIN, ELEV_MAX, texture(u_dem, vec2(uv.x, 1.0 - uv.y)).r);
  float d = length(p - m);
  elev += exp(-d * d * 10.0) * 30.0 * u_mouseActive;

  float f = elev / INTERVAL;
  float minor = lineMask(f, 0.5 * u_dpr);
  float isIndex = 1.0 - step(0.5, mod(floor(f + 0.5), 5.0));
  float major = lineMask(f, 0.95 * u_dpr) * isIndex;

  // Survey wave reveal.
  float r = length(p);
  float front = u_intro * 1.5;
  float reveal = smoothstep(front, front - 0.2, r) * u_demReady;
  float wave = exp(-pow((r - front) * 16.0, 2.0)) * (1.0 - u_intro) * step(0.001, u_intro) * u_demReady;

  // Cursor scanner. Kept as a lens, not a spotlight: smaller radius, and it weakens once the
  // hero is scrolled away so it never draws saturated lines under body copy.
  float scan = smoothstep(0.2, 0.0, d) * u_mouseActive * mix(1.0, 0.45, clamp(u_scroll, 0.0, 1.0));

  // Blueprint paper: 1px dots on a 32px grid (CSS px).
  vec2 gp = mod(frag / u_dpr, 32.0);
  float dotGrid = step(gp.x, 1.0) * step(gp.y, 1.0);

  float fade = 1.0 - clamp(u_scroll * 0.45, 0.0, 0.6);
  float lines = (minor * 0.1 + major * 0.22) * reveal * fade;

  vec3 col = u_bg;
  col = mix(col, u_ink, dotGrid * 0.07 * u_intro);
  col = mix(col, u_ink, lines * (1.0 - scan));
  col = mix(col, u_accent, (minor * 0.35 + major * 0.55) * scan * reveal);
  col = mix(col, u_accent, (minor + major) * wave);
  col += (hash(frag + fract(u_time)) - 0.5) * (2.0 / 255.0);
  outColor = vec4(col, 1.0);
}
`

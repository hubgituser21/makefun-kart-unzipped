// The shaders: felt with fuzz at its edges, denim, ribbed ribbon, satin, chrome, and the quilted ground.

export const CLOTH_VERTEX = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNormal; layout(location=2) in vec4 aColor; layout(location=3) in vec2 aUv;
layout(location=4) in vec4 iPlace; layout(location=5) in vec4 iTurn; layout(location=6) in vec4 iColor;
uniform mat4 uModel, uView, uProj, uSunView; uniform float uInstanced;
out vec3 vPos, vNormal, vColor, vSunPos; out vec2 vUv; flat out int vMat;
vec3 spin(vec3 v, vec4 q) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vec3 p = aPos, n = aNormal; vec3 color = aColor.rgb; int material = int(aColor.a * 255.0 + 0.5);
  if (uInstanced > 0.5) {
    p = spin(p * vec3(1.0, iColor.a > 0.5 ? iColor.a : 1.0, 1.0) * iPlace.w, iTurn) + iPlace.xyz; n = spin(n, iTurn); color = iColor.rgb;
  } else { p = (uModel * vec4(p, 1.0)).xyz; n = mat3(uModel) * n; }
  vPos = p; vNormal = n; vColor = pow(color, vec3(2.2)); vUv = aUv; vMat = material;
  vec4 s = uSunView * vec4(p + normalize(n) * 0.06, 1.0); vSunPos = s.xyz * 0.5 + 0.5;
  gl_Position = uProj * uView * vec4(p, 1.0);
}`;

export const SHADOW_VERTEX = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=2) in vec4 aColor; layout(location=4) in vec4 iPlace; layout(location=5) in vec4 iTurn; layout(location=6) in vec4 iColor;
uniform mat4 uModel, uSunView; uniform float uInstanced;
vec3 spin(vec3 v, vec4 q) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vec3 p = uInstanced > 0.5 ? spin(aPos * vec3(1.0, iColor.a > 0.5 ? iColor.a : 1.0, 1.0) * iPlace.w, iTurn) + iPlace.xyz : (uModel * vec4(aPos, 1.0)).xyz;
  gl_Position = uSunView * vec4(p, 1.0);
}`;
export const SHADOW_FRAGMENT = `#version 300 es
precision mediump float; void main() {}`;

export const CLOTH_FRAGMENT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;
in vec3 vPos, vNormal, vColor, vSunPos; in vec2 vUv; flat in int vMat;
uniform sampler2DArray uFabric; uniform sampler2DShadow uShadow;
uniform vec3 uEye, uSun, uSunColor, uSkyTop, uSkyLow, uBounce, uPatch[4]; uniform vec4 uTint; uniform vec2 uFog;
out vec4 outColor;

const float LAYER[11] = float[](0.0, 1.0, 2.0, 3.0, 4.0, 3.0, 5.0, 0.0, 0.0, 0.0, 0.0);
const float SCALE[11] = float[](0.42, 0.085, 0.32, 0.2, 0.3, 0.2, 0.5, 0.16, 0.12, 0.2, 0.5);
const float BUMP[11]  = float[](0.75, 0.8, 0.75, 0.25, 0.18, 0.0, 1.1, 0.7, 0.35, 0.0, 0.5);
const float TONE[11]  = float[](0.55, 0.62, 0.5, 0.1, 0.1, 0.0, 0.75, 0.5, 0.25, 0.0, 0.5);

vec3 slope(vec3 N, vec3 p, vec2 uv, vec2 n) {
  vec3 dp1 = dFdx(p), dp2 = dFdy(p); vec2 d1 = dFdx(uv), d2 = dFdy(uv);
  vec3 a = cross(dp2, N), b = cross(N, dp1);
  vec3 T = a * d1.x + b * d2.x, B = a * d1.y + b * d2.y;
  float k = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12));
  return normalize(N - (T * n.x + B * n.y) * k);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }

float sunlight() {
  vec3 c = vSunPos; vec2 edge = abs(c.xy - 0.5);
  float fade = smoothstep(0.42, 0.5, max(edge.x, edge.y));
  if (fade >= 1.0 || c.z > 1.0) return 1.0;
  float sum = 0.0; const float R = 1.0 / 4096.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) sum += texture(uShadow, vec3(c.xy + vec2(x, y) * R * 1.35, c.z - 0.0006));
  return mix(sum / 25.0, 1.0, fade);
}

// A photographer's studio for the metal to mirror: sky, floor and three soft windows.
vec3 studio(vec3 d) {
  vec3 c = mix(uBounce * 0.55, uSkyLow, smoothstep(-0.25, 0.1, d.y));
  c = mix(c, uSkyTop * 1.05, smoothstep(0.1, 0.9, d.y));
  float a = atan(d.z, d.x);
  float window = smoothstep(0.75, 0.95, cos(a * 3.0 + 0.8)) * smoothstep(0.12, 0.22, d.y) * smoothstep(0.85, 0.7, d.y);
  c *= 1.0 - 0.55 * smoothstep(0.02, -0.12, d.y) * smoothstep(-0.6, -0.1, d.y);
  return c * 0.82 + vec3(1.25, 1.2, 1.1) * window;
}

void main() {
  int m = vMat; vec3 base = vColor; vec2 uv = vUv;
  vec3 V = normalize(uEye - vPos), facing = normalize(cross(dFdx(vPos), dFdy(vPos)));
  if (dot(facing, V) < 0.0) facing = -facing;
  vec3 N = normalize(vNormal); if (dot(N, facing) < 0.0) N = -N;
  float far = length(uEye - vPos), detail = 1.0 / (1.0 + far * far * 0.0009);
  float quilt = 1.0;

  if (m == 7) {
    // Quilted ground: patches of the garment's cloth, puffed between seams, some with a dashed running stitch.
    vec2 g = vPos.xz / 15.0; g += 0.12 * sin(g.yx * 1.7); vec2 cell = floor(g), f = fract(g);
    float h = hash(cell); vec2 e = min(f, 1.0 - f); float d = min(e.x, e.y);
    if (h < 0.42) base = pow(uPatch[int(h * 9.5)], vec3(2.2));
    float along = e.x < e.y ? f.y : f.x;
    vec2 lean = (e.x < e.y) ? vec2(f.x < 0.5 ? -1.0 : 1.0, 0.0) : vec2(0.0, f.y < 0.5 ? -1.0 : 1.0);
    float puff = smoothstep(0.13, 0.0, d);
    N = normalize(N + vec3(lean.x, 0.0, lean.y) * puff * 0.55);
    quilt = 1.0 - 0.45 * smoothstep(0.02, 0.0, d);
    float dash = step(0.35, fract(along * 11.0)) * smoothstep(0.006, 0.012, abs(d - 0.055) * -1.0 + 0.02);
    base = mix(base, vec3(0.95, 0.86, 0.7), dash * 0.9);
  } else if (m == 8) {
    // Cutting mat: ruled lines, heavier every fifth.
    vec2 g = vPos.xz / 3.2, w = fwidth(g) * 0.9 + 0.012, l = smoothstep(w * 1.5, w * 0.5, abs(fract(g - 0.5) - 0.5));
    vec2 G = vPos.xz / 16.0, W = fwidth(G) + 0.012, L = smoothstep(W * 1.4, W * 0.6, abs(fract(G - 0.5) - 0.5));
    base = mix(base, vec3(1.0, 0.95, 0.84), max(max(l.x, l.y) * 0.22, max(L.x, L.y) * 0.7) * (1.0 - smoothstep(120.0, 320.0, far)));
  }

  vec4 weave = texture(uFabric, vec3(uv * SCALE[m], LAYER[m]));
  float tone = (weave.r - 0.5) * TONE[m];
  vec4 broad = texture(uFabric, vec3(uv * SCALE[m] * 0.19, 0.0));
  base *= 1.0 + tone * mix(0.35, 1.0, detail) + (broad.r - 0.5) * (m == 4 || m == 5 || m == 9 ? 0.0 : 0.35);
  if (m != 5 && m != 9) N = slope(N, vPos, uv, (weave.gb * 2.0 - 1.0) * BUMP[m] * mix(0.25, 1.0, detail));
  if (m == 10 && weave.r < 0.36) discard;

  float ndl = dot(N, uSun), sun = sunlight(), ndv = max(dot(N, V), 0.0);
  vec3 H = normalize(uSun + V); float ndh = max(dot(N, H), 0.0);
  bool hard = m == 4 || m == 5;
  float wrap = hard || m == 3 ? 0.0 : 0.22;
  float lit = max((ndl + wrap) / (1.0 + wrap), 0.0) * mix(sun, 1.0, 0.0);
  vec3 sky = mix(uBounce, mix(uSkyTop, vec3(0.8), 0.45), N.y * 0.5 + 0.5);
  vec3 color;
  if (m == 9) color = base;
  else if (m == 4) {
    vec3 R = reflect(-V, N); vec3 tint = mix(base, vec3(1.0), 0.12 + 0.6 * pow(1.0 - ndv, 4.0));
    color = tint * studio(R) * 0.8 + base * (uSunColor * lit * 0.55 + sky * 0.2) + uSunColor * sun * tint * pow(ndh, 90.0) * 2.6;
  } else {
    color = base * (uSunColor * lit + sky * 0.54);
    if (m == 5) color += studio(reflect(-V, N)) * (0.05 + 0.5 * pow(1.0 - ndv, 4.0)) + uSunColor * sun * pow(ndh, 140.0) * 1.3;
    else if (m == 3) { float shine = pow(1.0 - abs(dot(normalize(vec3(uSun.x, 0.0, uSun.z)), H)) * 0.35, 9.0); color += mix(base, vec3(1.0), 0.35) * (pow(ndh, 14.0) * 0.45 * sun + shine * 0.03); }
    else { float fuzz = pow(1.0 - ndv, 3.0) * (m == 2 ? 0.12 : 0.42); color += mix(base, vec3(1.0, 0.95, 0.88), 0.35) * fuzz * (0.35 + 0.65 * sun) * sky; }
  }
  color *= quilt;
  color = mix(color, uTint.rgb, uTint.a);
  float mist = (1.0 - exp(-max(0.0, far - uFog.x) * uFog.y));
  color = mix(color, uSkyLow, mist * 0.85);
  outColor = vec4(color, 1.0);
}`;

export const SCREEN_VERTEX = `#version 300 es
out vec2 vAt; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vAt = p; gl_Position = vec4(p * 2.0 - 1.0, 0.99999, 1.0); }`;

// The sky is a sheet of felt too, lighter towards the horizon.
export const SKY_FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 vAt; uniform mat4 uUnproject; uniform vec3 uEye, uSkyTop, uSkyLow, uSun; uniform sampler2DArray uFabric; out vec4 outColor;
void main() {
  vec4 p = uUnproject * vec4(vAt * 2.0 - 1.0, 1.0, 1.0); vec3 d = normalize(p.xyz / p.w - uEye);
  float a = atan(d.z, d.x); vec2 uv = vec2(a * 3.0, d.y * 3.4) * 1.273240;
  float weave = texture(uFabric, vec3(uv, 0.0)).r - 0.5 + 0.6 * (texture(uFabric, vec3(uv * 0.25, 0.0)).r - 0.5) * 0.4;
  vec3 c = mix(uSkyLow, uSkyTop, smoothstep(-0.02, 0.5, d.y));
  outColor = vec4(c * (1.0 + weave * 0.3), 1.0);
}`;

// Soft contact shade where cloth meets cloth, from depth alone.
export const NOOK_FRAGMENT = `#version 300 es
precision highp float; in vec2 vAt; uniform highp sampler2D uDepth; uniform mat4 uProj, uUnprojectView; out vec4 outColor;
vec3 place(vec2 at) { vec4 p = uUnprojectView * vec4(vec3(at, texture(uDepth, at).r) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
void main() {
  vec3 p = place(vAt); if (-p.z > 220.0) { outColor = vec4(1.0); return; }
  vec3 n = normalize(cross(dFdx(p), dFdy(p)));
  float seed = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853, dark = 0.0;
  float reach = 1.5 + min(-p.z * 0.02, 2.0);
  for (int i = 0; i < 14; i++) {
    float r = (float(i) + 0.5) / 14.0, a = seed + float(i) * 2.399963; vec2 o = vec2(cos(a), sin(a)) * r * reach * vec2(uProj[0][0], uProj[1][1]) * 0.5 / -p.z;
    vec3 q = place(vAt + o) - p; float l = length(q);
    dark += max(0.0, dot(n, q) / (l + 1e-4) - 0.12) * smoothstep(reach * 1.6, 0.0, l);
  }
  outColor = vec4(vec3(clamp(1.0 - dark / 14.0 * 2.1, 0.0, 1.0)), 1.0);
}`;

export const FINISH_FRAGMENT = `#version 300 es
precision highp float; in vec2 vAt; uniform sampler2D uColor, uNook; uniform highp sampler2D uDepth; uniform vec2 uPixel; uniform vec3 uLens; uniform float uRush, uFade; out vec4 outColor;
float distance_(vec2 at) { float z = texture(uDepth, at).r * 2.0 - 1.0; return 2.0 * 0.3 * 900.0 / (900.3 - z * 899.7); }
void main() {
  vec2 mid = vAt - 0.5; float d = distance_(vAt);
  float blur = clamp((d - uLens.x) / uLens.y, 0.0, 1.0) * uLens.z; vec3 c = vec3(0.0); float w = 0.0;
  float rush = uRush * dot(mid, mid) * 0.12;
  for (int i = 0; i < 12; i++) {
    float r = sqrt((float(i) + 0.5) / 12.0), a = float(i) * 2.399963; vec2 o = vec2(cos(a), sin(a)) * r * blur * uPixel - mid * rush * float(i) / 12.0;
    float k = i == 0 ? 1.0 : step(d * 0.7, distance_(vAt + o)); c += texture(uColor, vAt + o).rgb * k; w += k;
  }
  c /= max(w, 1.0);
  float nook = 0.0; for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) nook += texture(uNook, vAt + (vec2(x, y) - 0.5) * uPixel * 2.0).r;
  c *= mix(vec3(0.24, 0.17, 0.3), vec3(1.0), nook / 16.0);
  vec3 glow = max(textureLod(uColor, vAt, 4.0).rgb - 0.9, 0.0) + max(textureLod(uColor, vAt, 5.0).rgb - 0.85, 0.0); c += glow * 0.22;
  c *= 1.0 - dot(mid, mid) * 0.34;
  float grey = dot(c, vec3(0.3, 0.59, 0.11)); c = max(mix(vec3(grey), c, 1.14), 0.0);
  c = mix(c, 1.0 - exp(-(c - 0.62) * 1.0 / 0.38) * 0.38, step(0.62, c));
  outColor = vec4(pow(c * (1.0 - uFade), vec3(1.0 / 2.2)), 1.0);
}`;

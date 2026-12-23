// Cuts and sews geometry: balls, turned shapes, tubes, puffed felt cut-outs, buttons and rows of stitches.
import { identity, multiply, transform, unit, sub, cross, add } from './matrices.js';

export const FELT = 0, DENIM = 1, RIBBON = 2, SATIN = 3, METAL = 4, ENAMEL = 5, THREAD = 6, QUILT = 7, MAT = 8, GLOW = 9, CHALK = 10;
const TAU = Math.PI * 2;
export const STRIDE = 28;

export function parseColor(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export class MeshMaker {
  constructor() {
    this.pos = []; this.nor = []; this.col = []; this.uv = []; this.idx = [];
    this.matrix = identity();
    this.rgb = [255, 255, 255];
    this.material = FELT;
    this.uvScale = 1;
  }

  paint(hex, material = FELT) { this.rgb = Array.isArray(hex) ? hex : parseColor(hex); this.material = material; return this; }

  /** Draw inside a moved, turned or scaled frame. */
  within(matrix, draw) {
    const outer = this.matrix;
    this.matrix = multiply(outer, matrix);
    draw(this);
    this.matrix = outer;
    return this;
  }

  /** Add one vertex. Without a uv, cloth is laid flat along whichever axis the surface faces. */
  vertex(p, n, uv) {
    const m = this.matrix;
    const w = transform(m, p);
    const c0 = [m[0], m[1], m[2]], c1 = [m[4], m[5], m[6]], c2 = [m[8], m[9], m[10]];
    const a = cross(c1, c2), b = cross(c2, c0), c = cross(c0, c1);
    const q = unit([a[0] * n[0] + b[0] * n[1] + c[0] * n[2], a[1] * n[0] + b[1] * n[1] + c[1] * n[2], a[2] * n[0] + b[2] * n[1] + c[2] * n[2]]);
    this.pos.push(w[0], w[1], w[2]);
    this.nor.push(q[0], q[1], q[2]);
    this.col.push(this.rgb[0], this.rgb[1], this.rgb[2], this.material);
    if (uv) this.uv.push(uv[0], uv[1]);
    else {
      const ax = Math.abs(q[0]), ay = Math.abs(q[1]), az = Math.abs(q[2]), k = this.uvScale;
      if (ay >= ax && ay >= az) this.uv.push(w[0] * k, w[2] * k);
      else if (ax >= az) this.uv.push(w[2] * k, w[1] * k);
      else this.uv.push(w[0] * k, w[1] * k);
    }
    return this.pos.length / 3 - 1;
  }

  triangle(a, b, c) { this.idx.push(a, b, c); }

  /** Any surface given as a function of (u, v) in 0..1, with smooth normals. */
  surface(nu, nv, at, { uv = null, out = null } = {}) {
    const first = this.pos.length / 3, e = 1e-3;
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const u = i / nu, v = j / nv, p = at(u, v);
        const u0 = Math.max(0, u - e), u1 = Math.min(1, u + e), vc = Math.max(e * 4, Math.min(1 - e * 4, v));
        const du = sub(at(u1, vc), at(u0, vc)), dv = sub(at(u, Math.min(1, vc + e)), at(u, Math.max(0, vc - e)));
        let n = unit(cross(du, dv));
        if (out && n[0] * (p[0] - out[0]) + n[1] * (p[1] - out[1]) + n[2] * (p[2] - out[2]) < 0) n = [-n[0], -n[1], -n[2]];
        this.vertex(p, n, uv ? uv(u, v) : null);
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = first + j * (nu + 1) + i, b = a + nu + 1;
        this.triangle(a, b, a + 1);
        this.triangle(a + 1, b, b + 1);
      }
    }
    return this;
  }

  ball(rx, ry = rx, rz = rx, nu = 20, nv = 12) {
    const first = this.pos.length / 3;
    for (let j = 0; j <= nv; j++) {
      const a = (j / nv) * Math.PI, y = Math.cos(a), r = Math.sin(a);
      for (let i = 0; i <= nu; i++) {
        const b = (i / nu) * TAU, x = Math.cos(b) * r, z = Math.sin(b) * r;
        this.vertex([x * rx, y * ry, z * rz], unit([x / rx, y / ry, z / rz]));
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = first + j * (nu + 1) + i, b = a + nu + 1; this.triangle(a, b, a + 1); this.triangle(a + 1, b, b + 1); }
    return this;
  }

  /** Turn a profile of [radius, height] points round the y axis. Corners stay crisp unless soft. */
  turn(profile, seg = 24, soft = false) {
    const normals = profile.slice(1).map((p, i) => { const dr = p[0] - profile[i][0], dy = p[1] - profile[i][1], d = Math.hypot(dr, dy) || 1; return [dy / d, -dr / d]; });
    let along = 0;
    for (let k = 0; k < normals.length; k++) {
      const [a, b] = [profile[k], profile[k + 1]], first = this.pos.length / 3, span = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const blend = (m, n) => { const v = [m[0] + n[0], m[1] + n[1]], d = Math.hypot(v[0], v[1]) || 1; return [v[0] / d, v[1] / d]; };
      const na = soft && k > 0 ? blend(normals[k - 1], normals[k]) : normals[k], nb = soft && k < normals.length - 1 ? blend(normals[k], normals[k + 1]) : normals[k];
      for (let i = 0; i <= seg; i++) {
        const t = (i / seg) * TAU, c = Math.cos(t), s = Math.sin(t), round = Math.max(a[0], b[0]) * t * this.uvScale;
        const flat = Math.abs(normals[k][1]) > 0.8;
        this.vertex([a[0] * c, a[1], a[0] * s], [na[0] * c, na[1], na[0] * s], flat ? null : [round, along * this.uvScale]);
        this.vertex([b[0] * c, b[1], b[0] * s], [nb[0] * c, nb[1], nb[0] * s], flat ? null : [round, (along + span) * this.uvScale]);
      }
      for (let i = 0; i < seg; i++) { const q = first + i * 2; this.triangle(q, q + 1, q + 2); this.triangle(q + 2, q + 1, q + 3); }
      along += span;
    }
    return this;
  }

  /** A tube along a path. The radius may be a function of 0..1. */
  tube(path, radius, seg = 8, { closed = false, caps = true } = {}) {
    const n = path.length, first = this.pos.length / 3, r = typeof radius === 'function' ? radius : () => radius;
    let side = null, along = 0;
    for (let i = 0; i < n; i++) {
      const a = path[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const dir = unit(sub(b, a));
      if (!side) side = unit(cross(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
      side = unit(sub(side, dir.map((v) => v * (side[0] * dir[0] + side[1] * dir[1] + side[2] * dir[2]))));
      const up = cross(side, dir);
      if (i) along += Math.hypot(...sub(path[i], path[i - 1]));
      const rr = r(i / (n - 1));
      for (let k = 0; k <= seg; k++) {
        const t = (k / seg) * TAU, nrm = add(side.map((v) => v * Math.cos(t)), up, Math.sin(t));
        this.vertex(add(path[i], nrm, rr), nrm, [(k / seg) * TAU * rr * this.uvScale, along * this.uvScale]);
      }
      if (caps && !closed && (i === 0 || i === n - 1)) {
        const mid = this.pos.length / 3, out = i ? dir : dir.map((v) => -v);
        this.vertex(add(path[i], out, rr * 0.6), out);
        for (let k = 0; k <= seg; k++) { const t = (k / seg) * TAU; this.vertex(add(path[i], add(side.map((v) => v * Math.cos(t)), up, Math.sin(t)), rr), unit(add(out, add(side.map((v) => v * Math.cos(t)), up, Math.sin(t)), 0.9))); }
        for (let k = 0; k < seg; k++) this.triangle(mid, mid + 1 + k, mid + 2 + k);
        if (i === 0) this.capSkip = seg + 2;
      }
    }
    const ring = (i) => first + i * (seg + 1) + (i > 0 && caps && !closed ? seg + 2 : 0);
    const spans = closed ? n : n - 1;
    for (let i = 0; i < spans; i++) {
      const a = ring(i), b = ring((i + 1) % n);
      for (let k = 0; k < seg; k++) { this.triangle(a + k, b + k, a + k + 1); this.triangle(a + k + 1, b + k, b + k + 1); }
    }
    return this;
  }

  rod(a, b, radius, seg = 8) { return this.tube([a, b], radius, seg); }

  /** A felt cut-out: a flat outline in x, y puffed up to the given depth, facing +z and -z. */
  cutout(outline, depth = 0.2, bevel = 0.08) {
    const area = outline.reduce((sum, p, i) => { const q = outline[(i + 1) % outline.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0);
    const ring = area < 0 ? [...outline].reverse() : outline, n = ring.length;
    const normals = ring.map((p, i) => { const a = ring[(i - 1 + n) % n], b = ring[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dy / d, -dx / d]; });
    const faces = triangulate(ring), h = depth / 2;
    for (const way of [1, -1]) {
      const first = this.pos.length / 3;
      ring.forEach((p, i) => this.vertex([p[0] - normals[i][0] * bevel, p[1] - normals[i][1] * bevel, h * way], [normals[i][0] * 0.25, normals[i][1] * 0.25, way]));
      for (const [a, b, c] of faces) this.triangle(first + a, first + b, first + c);
    }
    const rows = [[-bevel, h, 0.35, 0.93], [-bevel * 0.3, h - bevel * 0.35, 0.7, 0.7], [0, h - bevel, 1, 0.1], [0, -h + bevel, 1, -0.1], [-bevel * 0.3, -h + bevel * 0.35, 0.7, -0.7], [-bevel, -h, 0.35, -0.93]];
    const start = this.pos.length / 3;
    for (const [push, z, side, front] of rows) for (let i = 0; i <= n; i++) { const p = ring[i % n], q = normals[i % n]; this.vertex([p[0] + q[0] * push, p[1] + q[1] * push, z], [q[0] * side, q[1] * side, front]); }
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < n; i++) { const a = start + r * (n + 1) + i, b = a + n + 1; this.triangle(a, b, a + 1); this.triangle(a + 1, b, b + 1); }
    return this;
  }

  block(w, h, d, bevel = 0.08) {
    return this.cutout(roundRect(w, h, Math.min(w, h) * 0.18), d, bevel);
  }

  /** A sewing button lying flat, holes and thread included. */
  button(r, h, color, thread = '#fff4e0', holes = 4, material = ENAMEL) {
    this.paint(color, material).turn([[0, 0], [r * 0.9, 0], [r, h * 0.3], [r, h * 0.75], [r * 0.93, h], [r * 0.8, h], [r * 0.7, h * 0.72], [0, h * 0.66]], 28, true);
    const spots = holes === 2 ? [[-1, 0], [1, 0]] : [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const at = spots.map(([x, z]) => [x * r * 0.25, h * 0.68, z * r * 0.25]);
    this.paint('#3a2a35', FELT);
    for (const p of at) this.within([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, p[0], p[1], p[2], 1], (m) => m.ball(r * 0.12, h * 0.08, r * 0.12, 10, 5));
    this.paint(thread, THREAD);
    const sew = (a, b) => this.tube([[a[0], a[1], a[2]], [(a[0] + b[0]) / 2, a[1] + r * 0.13, (a[2] + b[2]) / 2], [b[0], b[1], b[2]]], r * 0.065, 6);
    if (holes === 2) sew(at[0], at[1]); else { sew(at[0], at[2]); sew(at[1], at[3]); }
    return this;
  }

  /** Raised dashes along a path of points: the look of the whole game. */
  stitches(path, { dash = 0.5, gap = 0.35, r = 0.07, seg = 5 } = {}) {
    let run = 0, start = path[0], on = true;
    for (let i = 1; i < path.length; i++) {
      let a = path[i - 1];
      const b = path[i];
      let left = Math.hypot(...sub(b, a));
      while (left > 1e-6) {
        const need = (on ? dash : gap) - run;
        if (left < need) { run += left; break; }
        const p = add(a, unit(sub(b, a)), need);
        if (on) this.rod(start, p, r, seg);
        start = p; a = p; left -= need; run = 0; on = !on;
      }
    }
    return this;
  }

  /** Pack into one interleaved buffer: position, normal, colour with material, uv. */
  pack() {
    const n = this.pos.length / 3, buffer = new ArrayBuffer(n * STRIDE), f = new Float32Array(buffer), i8 = new Int8Array(buffer), u8 = new Uint8Array(buffer);
    for (let i = 0; i < n; i++) {
      const o = i * 7, b = i * STRIDE;
      f[o] = this.pos[i * 3]; f[o + 1] = this.pos[i * 3 + 1]; f[o + 2] = this.pos[i * 3 + 2];
      for (let k = 0; k < 3; k++) i8[b + 12 + k] = Math.round(this.nor[i * 3 + k] * 127);
      for (let k = 0; k < 4; k++) u8[b + 16 + k] = this.col[i * 4 + k];
      f[o + 5] = this.uv[i * 2]; f[o + 6] = this.uv[i * 2 + 1];
    }
    return { buffer, index: new Uint32Array(this.idx) };
  }
}

export function roundRect(w, h, r, steps = 4) {
  const out = [];
  for (const [cx, cy, a0] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]]) {
    for (let i = 0; i <= steps; i++) { const a = (a0 + i / steps) * Math.PI / 2; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  }
  return out;
}

/** Ear clipping for a simple outline wound anticlockwise. */
export function triangulate(ring) {
  const left = ring.map((_, i) => i), out = [];
  const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = ring.length * ring.length;
  while (left.length > 3 && guard-- > 0) {
    for (let i = 0; i < left.length; i++) {
      const [ia, ib, ic] = [left[(i - 1 + left.length) % left.length], left[i], left[(i + 1) % left.length]], [a, b, c] = [ring[ia], ring[ib], ring[ic]];
      if (area(a, b, c) <= 1e-12) continue;
      if (left.some((k) => k !== ia && k !== ib && k !== ic && area(a, b, ring[k]) >= 0 && area(b, c, ring[k]) >= 0 && area(c, a, ring[k]) >= 0)) continue;
      out.push([ia, ib, ic]);
      left.splice(i, 1);
      break;
    }
  }
  if (left.length === 3) out.push(left);
  return out;
}

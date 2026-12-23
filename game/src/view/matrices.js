// Just enough column-major 4x4 matrix and vector maths for one camera, one sun and a few hundred parts.

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => { const d = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / d, a[1] / d, a[2] / d]; };
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

export const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

export function multiply(a, b) {
  const out = new Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return out;
}
export const chain = (...list) => list.reduce(multiply);

export const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
export const scale = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
export const turnX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
export const turnY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
export const turnZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };

/** Stand a model on the ground: its front (-z) points along heading, where heading 0 is +x and turns towards +z. */
export function stand(x, y, z, heading) {
  const c = Math.cos(heading), s = Math.sin(heading);
  return [-s, 0, c, 0, 0, 1, 0, 0, -c, 0, -s, 0, x, y, z, 1];
}

export function perspective(fovY, aspect, near, far) {
  const f = 1 / Math.tan(fovY / 2);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
}

export function orthographic(size, near, far) {
  return [1 / size, 0, 0, 0, 0, 1 / size, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1];
}

export function lookAt(eye, target, up = [0, 1, 0]) {
  const z = unit(sub(eye, target)), x = unit(cross(up, z)), y = cross(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
}

export function transform(m, p) {
  const [x, y, z] = p;
  return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]];
}

export function invert(m) {
  const out = new Array(16), s = [], c = [];
  for (let i = 0; i < 6; i++) {
    const [p, q] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]][i];
    s.push(m[p] * m[4 + q] - m[4 + p] * m[q]);
    c.push(m[8 + p] * m[12 + q] - m[12 + p] * m[8 + q]);
  }
  const det = 1 / (s[0] * c[5] - s[1] * c[4] + s[2] * c[3] + s[3] * c[2] - s[4] * c[1] + s[5] * c[0]);
  out[0] = (m[5] * c[5] - m[6] * c[4] + m[7] * c[3]) * det;
  out[1] = (-m[1] * c[5] + m[2] * c[4] - m[3] * c[3]) * det;
  out[2] = (m[13] * s[5] - m[14] * s[4] + m[15] * s[3]) * det;
  out[3] = (-m[9] * s[5] + m[10] * s[4] - m[11] * s[3]) * det;
  out[4] = (-m[4] * c[5] + m[6] * c[2] - m[7] * c[1]) * det;
  out[5] = (m[0] * c[5] - m[2] * c[2] + m[3] * c[1]) * det;
  out[6] = (-m[12] * s[5] + m[14] * s[2] - m[15] * s[1]) * det;
  out[7] = (m[8] * s[5] - m[10] * s[2] + m[11] * s[1]) * det;
  out[8] = (m[4] * c[4] - m[5] * c[2] + m[7] * c[0]) * det;
  out[9] = (-m[0] * c[4] + m[1] * c[2] - m[3] * c[0]) * det;
  out[10] = (m[12] * s[4] - m[13] * s[2] + m[15] * s[0]) * det;
  out[11] = (-m[8] * s[4] + m[9] * s[2] - m[11] * s[0]) * det;
  out[12] = (-m[4] * c[3] + m[5] * c[1] - m[6] * c[0]) * det;
  out[13] = (m[0] * c[3] - m[1] * c[1] + m[2] * c[0]) * det;
  out[14] = (-m[12] * s[3] + m[13] * s[1] - m[14] * s[0]) * det;
  out[15] = (m[8] * s[3] - m[9] * s[1] + m[10] * s[0]) * det;
  return out;
}

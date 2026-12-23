// The WebGL2 stage: compiles the shaders, holds the buffers, and draws a list of parts in four passes
// (sun shadows, cloth, contact shade, finish).
import * as SHADERS from './cloth-shaders.js';
import { STRIDE } from './mesh-maker.js';
import { FABRIC_SIZE, weaveFabrics } from './fabric-textures.js';
import { identity, invert, lookAt, multiply, orthographic, perspective, add } from './matrices.js';

const SHADOW_SIZE = 4096;
const linear = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
const plain = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export class Stage {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    if (!gl) throw new Error('This game needs WebGL 2.');
    this.canvas = canvas;
    this.gl = gl;
    this.deep = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('OES_texture_float_linear');
    this.programs = {
      cloth: this.compile(SHADERS.CLOTH_VERTEX, SHADERS.CLOTH_FRAGMENT),
      shadow: this.compile(SHADERS.SHADOW_VERTEX, SHADERS.SHADOW_FRAGMENT),
      sky: this.compile(SHADERS.SCREEN_VERTEX, SHADERS.SKY_FRAGMENT),
      nook: this.compile(SHADERS.SCREEN_VERTEX, SHADERS.NOOK_FRAGMENT),
      finish: this.compile(SHADERS.SCREEN_VERTEX, SHADERS.FINISH_FRAGMENT),
    };
    this.blank = gl.createVertexArray();
    this.fabric = this.loadFabric();
    this.makeShadowMap();
    this.sun = [0.46, 0.72, 0.42];
    this.mood = { skyTop: '#6fc3e0', skyLow: '#ffd9a8', bounce: '#b98f7a', patches: ['#ffffff', '#ffffff', '#ffffff', '#ffffff'] };
    this.lens = [90, 220, 4];
    this.rush = 0;
    this.fade = 0;
  }

  compile(vertex, fragment) {
    const { gl } = this, program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    const at = {};
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(program, i); at[name.replace('[0]', '')] = gl.getUniformLocation(program, name); }
    return { program, at };
  }

  loadFabric() {
    const { gl } = this, layers = weaveFabrics(), texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, FABRIC_SIZE, FABRIC_SIZE, layers.length);
    layers.forEach((data, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, FABRIC_SIZE, FABRIC_SIZE, 1, gl.RGBA, gl.UNSIGNED_BYTE, data));
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
    if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return texture;
  }

  makeShadowMap() {
    const { gl } = this;
    this.shadowMap = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.shadowMap);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.shadowFrame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFrame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowMap, 0);
    gl.drawBuffers([gl.NONE]);
  }

  /** Send a finished mesh to the GPU. Pass `changing` when its vertices will be replaced every frame. */
  upload(maker, changing = false) {
    const { gl } = this, { buffer, index } = maker.pack();
    const mesh = { vao: gl.createVertexArray(), vertices: gl.createBuffer(), indices: gl.createBuffer(), count: index.length, triangles: index.length / 3 };
    const use = changing ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW;
    gl.bindVertexArray(mesh.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vertices);
    gl.bufferData(gl.ARRAY_BUFFER, buffer, use);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, STRIDE, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, STRIDE, 16);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, STRIDE, 20);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, use);
    gl.bindVertexArray(null);
    return mesh;
  }

  replace(mesh, maker) {
    const { gl } = this, { buffer, index } = maker.pack();
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vertices);
    gl.bufferData(gl.ARRAY_BUFFER, buffer, gl.DYNAMIC_DRAW);
    gl.bindVertexArray(mesh.vao);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.DYNAMIC_DRAW);
    gl.bindVertexArray(null);
    mesh.count = index.length;
  }

  /** A mesh drawn many times: each copy is 12 floats (x y z size, quaternion, r g b stretch). */
  uploadCrowd(maker, most) {
    const { gl } = this, mesh = this.upload(maker);
    mesh.copies = gl.createBuffer();
    mesh.amount = 0;
    gl.bindVertexArray(mesh.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.copies);
    gl.bufferData(gl.ARRAY_BUFFER, most * 48, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(4 + i, 1); }
    gl.bindVertexArray(null);
    return mesh;
  }

  fillCrowd(mesh, floats, amount) {
    const { gl } = this;
    mesh.amount = amount;
    if (!amount) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.copies);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, floats.subarray(0, amount * 12));
  }

  drop(mesh) {
    const { gl } = this;
    gl.deleteVertexArray(mesh.vao); gl.deleteBuffer(mesh.vertices); gl.deleteBuffer(mesh.indices);
    if (mesh.copies) gl.deleteBuffer(mesh.copies);
  }

  fit(width, height) {
    if (this.width === width && this.height === height) return;
    const { gl } = this;
    Object.assign(this, { width, height });
    this.canvas.width = width;
    this.canvas.height = height;
    const color = this.deep ? gl.RGBA16F : gl.RGBA8, samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    for (const t of this.targets ?? []) gl.deleteTexture(t);
    for (const r of this.renders ?? []) gl.deleteRenderbuffer(r);
    for (const f of this.frames ?? []) gl.deleteFramebuffer(f);
    const texture = (format, w, h, levels, filter) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, levels, format, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    this.colorMap = texture(color, width, height, 7, gl.LINEAR);
    this.depthMap = texture(gl.DEPTH_COMPONENT24, width, height, 1, gl.NEAREST);
    this.nookMap = texture(gl.R8, width >> 1, height >> 1, 1, gl.LINEAR);
    const buffer = (format) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, width, height); return r; };
    const [colorBuffer, depthBuffer] = [buffer(color), buffer(gl.DEPTH_COMPONENT24)];
    this.sharpFrame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sharpFrame);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colorBuffer);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthBuffer);
    this.flatFrame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.flatFrame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.colorMap, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.depthMap, 0);
    this.nookFrame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.nookFrame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.nookMap, 0);
    this.targets = [this.colorMap, this.depthMap, this.nookMap];
    this.renders = [colorBuffer, depthBuffer];
    this.frames = [this.sharpFrame, this.flatFrame, this.nookFrame];
  }

  drawParts(program, parts) {
    const { gl } = this, still = identity();
    for (const part of parts) {
      const crowd = part.mesh.copies !== undefined;
      if (crowd && !part.mesh.amount) continue;
      gl.uniform1f(program.at.uInstanced, crowd ? 1 : 0);
      gl.uniformMatrix4fv(program.at.uModel, false, part.matrix ?? still);
      if (program.at.uTint) gl.uniform4fv(program.at.uTint, part.tint ?? [0, 0, 0, 0]);
      gl.bindVertexArray(part.mesh.vao);
      if (crowd) gl.drawElementsInstanced(gl.TRIANGLES, part.mesh.count, gl.UNSIGNED_INT, 0, part.mesh.amount);
      else gl.drawElements(gl.TRIANGLES, part.mesh.count, gl.UNSIGNED_INT, 0);
    }
  }

  bind(unit, target, texture, at) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, texture);
    gl.uniform1i(at, unit);
  }

  /** Draw one frame: camera is { eye, target, up, fov }, parts are { mesh, matrix, tint, flat }. */
  draw(camera, parts) {
    const { gl, programs, width, height, mood } = this;
    const view = lookAt(camera.eye, camera.target, camera.up ?? [0, 1, 0]), proj = perspective(camera.fov, width / height, 0.3, 900);
    const ahead = [camera.target[0] - camera.eye[0], 0, camera.target[2] - camera.eye[2]], run = Math.hypot(ahead[0], ahead[2]) || 1;
    const reach = camera.shadowReach ?? 62, focus = add(camera.eye, ahead, (reach * 0.72) / run);
    focus[1] = camera.target[1];
    const texel = (reach * 2) / SHADOW_SIZE * 8;
    for (const k of [0, 2]) focus[k] = Math.round(focus[k] / texel) * texel;
    const sunView = multiply(orthographic(reach, 1, 360), lookAt(add(focus, this.sun, 180), focus));
    const unproject = invert(multiply(proj, view));

    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFrame);
    gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(2, 4);
    gl.useProgram(programs.shadow.program);
    gl.uniformMatrix4fv(programs.shadow.at.uSunView, false, sunView);
    this.drawParts(programs.shadow, parts.filter((p) => !p.flat));
    gl.disable(gl.POLYGON_OFFSET_FILL);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sharpFrame);
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const { cloth, sky, nook, finish } = programs;
    gl.useProgram(cloth.program);
    gl.uniformMatrix4fv(cloth.at.uView, false, view);
    gl.uniformMatrix4fv(cloth.at.uProj, false, proj);
    gl.uniformMatrix4fv(cloth.at.uSunView, false, sunView);
    gl.uniform3fv(cloth.at.uEye, camera.eye);
    gl.uniform3fv(cloth.at.uSun, this.sun);
    gl.uniform3fv(cloth.at.uSunColor, [1.6, 1.46, 1.22]);
    gl.uniform3fv(cloth.at.uSkyTop, linear(mood.skyTop));
    gl.uniform3fv(cloth.at.uSkyLow, linear(mood.skyLow));
    gl.uniform3fv(cloth.at.uBounce, linear(mood.bounce));
    gl.uniform3fv(cloth.at.uPatch, mood.patches.flatMap(plain));
    gl.uniform2fv(cloth.at.uFog, [170, 0.0017]);
    this.bind(0, gl.TEXTURE_2D_ARRAY, this.fabric, cloth.at.uFabric);
    this.bind(1, gl.TEXTURE_2D, this.shadowMap, cloth.at.uShadow);
    this.drawParts(cloth, parts);
    gl.useProgram(sky.program);
    gl.depthFunc(gl.LEQUAL);
    gl.uniformMatrix4fv(sky.at.uUnproject, false, unproject);
    gl.uniform3fv(sky.at.uEye, camera.eye);
    gl.uniform3fv(sky.at.uSkyTop, linear(mood.skyTop));
    gl.uniform3fv(sky.at.uSkyLow, linear(mood.skyLow));
    this.bind(0, gl.TEXTURE_2D_ARRAY, this.fabric, sky.at.uFabric);
    gl.bindVertexArray(this.blank);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.sharpFrame);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.flatFrame);
    gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.nookFrame);
    gl.viewport(0, 0, width >> 1, height >> 1);
    gl.useProgram(nook.program);
    gl.uniformMatrix4fv(nook.at.uProj, false, proj);
    gl.uniformMatrix4fv(nook.at.uUnprojectView, false, invert(proj));
    this.bind(0, gl.TEXTURE_2D, this.depthMap, nook.at.uDepth);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.useProgram(finish.program);
    this.bind(0, gl.TEXTURE_2D, this.colorMap, finish.at.uColor);
    gl.generateMipmap(gl.TEXTURE_2D);
    this.bind(1, gl.TEXTURE_2D, this.nookMap, finish.at.uNook);
    this.bind(2, gl.TEXTURE_2D, this.depthMap, finish.at.uDepth);
    gl.uniform2fv(finish.at.uPixel, [1 / width, 1 / height]);
    gl.uniform3fv(finish.at.uLens, this.lens);
    gl.uniform1f(finish.at.uRush, this.rush);
    gl.uniform1f(finish.at.uFade, this.fade);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    this.lastView = { view, proj };
  }
}

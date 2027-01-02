// The stones, drawn (Purify Wrapped, N85). Each is a small block of marble with a flat top and four flat sides, lit from
// one window, so it catches the light as it turns and lies still and level once it is set. Every face is one flat tone:
// nothing glows, nothing is blurred.
//
// The phone's graphics chip places the blocks, so three thousand of them cost the page next to nothing (WebGL). Where
// there is none, a plain canvas draws their upper faces: enough for a picture that stands still, and for the video.

import { eyeOf, type Stage, type Stones } from "./flight";

type Color = readonly [number, number, number];

export type StoneColors = {
  /** The ground they lie on. */
  ground: Color;
  /** The darkest stone and the whitest, 0 to 1 each. */
  dark: Color;
  white: Color;
};

/** What goes over the whole wall at one moment. */
export type Light = {
  /** The light goes slowly to and fro by this, so the wall is alive while nothing in it moves. */
  seconds: number;
  /** How far the wall is turned from the reader, about its upright and its level middle line (radians). */
  yaw?: number;
  pitch?: number;
  /** A band of light that goes once across it, from -0.3 (not there yet) to 1.3 (gone). */
  sweep?: number;
  /** A finger on the wall: where it is, and how far the stones about it have risen to it, 0 to 1. */
  finger?: readonly [number, number, number];
  /** The wall turns to another page: that page's color, and how far up the light has come, from NO_DAWN to 1.25. */
  dawn?: { to: Color; at: number };
};
/** The light has not come to the foot of the wall yet. */
export const NO_DAWN = -0.2;

export type StonePainter = {
  /** `fresh` false: the stones lie as they lay last time, and only the light has moved. */
  paint: (stones: Stones, light: Light, fresh?: boolean) => void;
  size: (width: number, height: number, stage: Stage) => void;
  color: (colors: StoneColors) => void;
  dispose: () => void;
};

const VERTEX = `
attribute vec3 corner;
attribute vec3 facing;
attribute vec4 place;
attribute vec4 turn;
attribute vec2 kind;
uniform vec4 stage;
uniform vec4 lean;
uniform float eye;
uniform float seconds;
uniform float sweep;
uniform vec3 finger;
uniform vec3 ground;
uniform vec3 dark;
uniform vec3 white;
uniform vec4 dawn;
varying vec3 color;

float dice(float n) { return fract(sin(n) * 43758.5453); }

vec3 leaned(vec3 v) {
  v = vec3(v.x * lean.x + v.z * lean.y, v.y, v.z * lean.x - v.x * lean.y);
  return vec3(v.x, v.y * lean.z - v.z * lean.w, v.y * lean.w + v.z * lean.z);
}

void main() {
  float seed = kind.y;
  // Cut by hand: no two sides are quite as long, and the foot is a little smaller than the face.
  vec2 cut = vec2(dice(seed + corner.x * 3.1 + corner.y * 7.7), dice(seed * 1.7 + corner.x * 5.3 - corner.y * 2.9)) - 0.5;
  // The light that turns the wall to another page comes up over it, and each stone it has reached closes its joints.
  float turned = smoothstep(0.0, 0.16, dawn.a - 1.0 + place.y / stage.y + (dice(seed * 5.1) - 0.5) * 0.07);
  vec2 size = turn.zw * (1.0 + 0.3 * turned);
  float thick = min(size.x, size.y) * 0.62;
  vec3 p = vec3((corner.xy * size + cut * min(size * 0.1, vec2(1.3))) * (corner.z < 0.0 ? 0.88 : 1.0), corner.z * thick);
  // Each lies a hair out of level, as the masters set them, so that the light finds another stone wherever it goes. A
  // large one less than a small one.
  float loose = 0.3 * min(1.0, 11.0 / max(size.x, size.y));
  // Under a finger they rise, and lean away from it, as grass does from a hand.
  vec2 off = place.xy - finger.xy;
  float near = finger.z * exp(-dot(off, off) / 4200.0);
  float over = turn.x + (dice(seed * 2.3) - 0.5) * loose + near * sin(off.y * 0.05 + seed) * 0.5;
  float side = turn.y + (dice(seed * 3.9) - 0.5) * loose + near * sin(off.x * 0.05 - seed) * 0.5;
  float co = cos(over), so = sin(over), cs = cos(side), ss = sin(side);
  float ca = cos(place.w), sa = sin(place.w);
  p = vec3(p.x, p.y * co - p.z * so, p.y * so + p.z * co);
  p = vec3(p.x * cs + p.z * ss, p.y, p.z * cs - p.x * ss);
  p = vec3(p.x * ca - p.y * sa, p.x * sa + p.y * ca, p.z);
  vec3 f = facing;
  f = vec3(f.x, f.y * co - f.z * so, f.y * so + f.z * co);
  f = vec3(f.x * cs + f.z * ss, f.y, f.z * cs - f.x * ss);
  f = leaned(vec3(f.x * ca - f.y * sa, f.x * sa + f.y * ca, f.z));

  vec3 at = leaned(vec3(place.xy - stage.zw, place.z - thick * 0.5 + near * 26.0) + p);
  float w = max(eye - at.z, 1.0);
  vec2 screen = at.xy * eye / w + stage.zw - stage.xy * 0.5;
  gl_Position = vec4(screen.x * 2.0 / stage.x, -screen.y * 2.0 / stage.y, (w - eye) / 2600.0, 1.0);
  if (eye - place.z < eye * 0.12) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);

  // One window, high on the side where a reader begins. A stone that lies level is as bright wherever its light goes; one
  // that is turned to it is brighter, and one turned away darker.
  float go = seconds * 0.5;
  float lit = max(f.z + f.x * (-0.62 + 0.5 * sin(go)) + f.y * (-0.66 + 0.3 * cos(go * 0.8)), 0.0);
  float band = max(0.0, 1.0 - abs((place.x / stage.x) * 0.45 + (place.y / stage.y) * 0.55 - sweep) * 11.0);
  float tone = kind.x * (0.34 + 0.58 * lit + 0.3 * band);
  // The deeper a stone lies in the dark, the less is seen of it.
  float seen = clamp(1.0 + place.z / 620.0, 0.0, 1.0);
  color = mix(mix(ground, mix(dark, white, clamp(tone, 0.0, 1.0)), seen * seen), dawn.rgb, turned);
}`;

const FRAGMENT = `
precision mediump float;
varying vec3 color;
void main() { gl_FragColor = vec4(color, 1.0); }`;

type GL = WebGLRenderingContext | WebGL2RenderingContext;

/** The six faces of a block, each corner with the way its face looks. */
function block(): { points: Float32Array; order: Uint16Array } {
  const points: number[] = [];
  const order: number[] = [];
  const face = (corners: [number, number, number][], n: [number, number, number]) => {
    const from = points.length / 6;
    for (const c of corners) points.push(...c, ...n);
    order.push(from, from + 1, from + 2, from, from + 2, from + 3);
  };
  const u = 0.5;
  face([[-u, -u, u], [u, -u, u], [u, u, u], [-u, u, u]], [0, 0, 1]);
  face([[-u, -u, -u], [u, -u, -u], [u, -u, u], [-u, -u, u]], [0, -1, 0]);
  face([[u, -u, -u], [u, u, -u], [u, u, u], [u, -u, u]], [1, 0, 0]);
  face([[u, u, -u], [-u, u, -u], [-u, u, u], [u, u, u]], [0, 1, 0]);
  face([[-u, u, -u], [-u, -u, -u], [-u, -u, u], [-u, u, u]], [-1, 0, 0]);
  face([[u, -u, -u], [-u, -u, -u], [-u, u, -u], [u, u, -u]], [0, 0, -1]);
  return { points: Float32Array.from(points), order: Uint16Array.from(order) };
}

function shader(gl: GL, type: number, source: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, source);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

const NO_COLOR: Color = [0, 0, 0];

/** The numbers each stone is drawn from. */
const EACH = 10;
/** What a stone is cut by: its own number, the same on every machine. */
const cutOf = (i: number) => ((i * 0.61803398875) % 1) * 97 + 1;

/** A painter for `most` stones on this canvas, or null where the phone has no WebGL. `keep`: the canvas is read after it is drawn (the video). */
export function stonePainter(canvas: HTMLCanvasElement | OffscreenCanvas, most: number, keep = false): StonePainter | null {
  const wish = { alpha: false, antialias: true, depth: true, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: keep, powerPreference: "high-performance" } as const;
  const two = canvas.getContext("webgl2", wish) as WebGL2RenderingContext | null;
  const gl = (two ?? canvas.getContext("webgl", wish)) as GL | null;
  if (!gl) return null;
  const many = two ? null : gl.getExtension("ANGLE_instanced_arrays");
  if (!two && !many) return null;
  const apart = (at: number, by: number) => (two ? two.vertexAttribDivisor(at, by) : many!.vertexAttribDivisorANGLE(at, by));

  const vs = shader(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = shader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const { points, order } = block();
  const bind = (name: string, size: number, stride: number, offset: number, by: number) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset);
    apart(at, by);
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  bind("corner", 3, 24, 0, 0);
  bind("facing", 3, 24, 12, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);

  const all = new Float32Array(most * EACH);
  for (let i = 0; i < most; i++) all[i * EACH + 9] = cutOf(i);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, all.byteLength, gl.DYNAMIC_DRAW);
  bind("place", 4, EACH * 4, 0, 1);
  bind("turn", 4, EACH * 4, 16, 1);
  bind("kind", 2, EACH * 4, 32, 1);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uStage = at("stage");
  const uLean = at("lean");
  const uEye = at("eye");
  const uSeconds = at("seconds");
  const uSweep = at("sweep");
  const uFinger = at("finger");
  const uGround = at("ground");
  const uDark = at("dark");
  const uWhite = at("white");
  const uDawn = at("dawn");
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  // The stage counts downwards and the screen upwards, so a face that looks at the eye runs the other way round.
  gl.frontFace(gl.CW);

  let n = 0;
  return {
    size(width, height, stage) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform4f(uStage, stage.w, stage.h, stage.cx, stage.cy);
      gl.uniform1f(uEye, eyeOf(stage));
    },
    color({ ground, dark, white }) {
      gl.uniform3f(uGround, ...ground);
      gl.uniform3f(uDark, ...dark);
      gl.uniform3f(uWhite, ...white);
      gl.clearColor(...ground, 1);
    },
    paint(s, { seconds, yaw = 0, pitch = 0, sweep = -1, finger = [0, 0, 0], dawn }, fresh = true) {
      if (fresh) {
        n = Math.min(s.n, most);
        for (let i = 0, k = 0; i < n; i++, k += EACH) {
          all[k] = s.x[i];
          all[k + 1] = s.y[i];
          all[k + 2] = s.z[i];
          all[k + 3] = s.a[i];
          all[k + 4] = s.over[i];
          all[k + 5] = s.side[i];
          all[k + 6] = s.w[i];
          all[k + 7] = s.h[i];
          all[k + 8] = s.tone[i];
        }
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, n === most ? all : all.subarray(0, n * EACH));
      }
      gl.uniform1f(uSeconds, seconds);
      gl.uniform1f(uSweep, sweep);
      gl.uniform3f(uFinger, ...finger);
      gl.uniform4f(uDawn, ...(dawn?.to ?? NO_COLOR), dawn?.at ?? NO_DAWN);
      gl.uniform4f(uLean, Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch));
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (two) two.drawElementsInstanced(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0, n);
      else many!.drawElementsInstancedANGLE(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0, n);
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

const sine = (n: number) => {
  const v = Math.sin(n) * 43758.5453;
  return v - Math.floor(v);
};

/** The same stones on a plain canvas: the face that is turned to the eye, and no sides. */
export function flatPainter(canvas: HTMLCanvasElement | OffscreenCanvas): StonePainter | null {
  const c = canvas.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!c) return null;
  let stage: Stage = { w: 1, h: 1, cx: 0, cy: 0 };
  let k = 1;
  let colors: StoneColors = { ground: [0, 0, 0], dark: [0, 0, 0], white: [1, 1, 1] };
  const css = (v: Color) => `rgb(${v.map((x) => Math.round(x * 255)).join(" ")})`;
  return {
    size(width, height, next) {
      canvas.width = width;
      canvas.height = height;
      stage = next;
      k = width / next.w;
    },
    color(next) {
      colors = next;
    },
    paint(s, { seconds, yaw = 0, pitch = 0, sweep = -1 }) {
      const { ground, dark, white } = colors;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = css(ground);
      c.fillRect(0, 0, canvas.width, canvas.height);
      const eye = eyeOf(stage);
      const go = seconds * 0.5;
      const lx = -0.62 + 0.5 * Math.sin(go);
      const ly = -0.66 + 0.3 * Math.cos(go * 0.8);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      for (let i = 0; i < s.n; i++) {
        const seen = Math.max(0, Math.min(1, 1 + s.z[i] / 620)) ** 2;
        if (seen < 0.02 || eye - s.z[i] < eye * 0.12) continue;
        const cut = cutOf(i);
        const loose = 0.3 * Math.min(1, 11 / Math.max(s.w[i], s.h[i]));
        const over = s.over[i] + (sine(cut * 2.3) - 0.5) * loose;
        const side = s.side[i] + (sine(cut * 3.9) - 0.5) * loose;
        const cs = Math.cos(side);
        const co = Math.cos(over);
        // The way its face looks, as the other painter has it.
        const flip = co * cs < 0 ? -1 : 1;
        const fx = Math.sin(side) * co * flip;
        const fy = -Math.sin(over) * flip;
        const ca = Math.cos(s.a[i]);
        const sa = Math.sin(s.a[i]);
        const lit = Math.max(0, (fx * ca - fy * sa) * lx + (fx * sa + fy * ca) * ly + Math.abs(co * cs));
        const band = Math.max(0, 1 - Math.abs((s.x[i] / stage.w) * 0.45 + (s.y[i] / stage.h) * 0.55 - sweep) * 11);
        const tone = Math.min(1, s.tone[i] * (0.34 + 0.58 * lit + 0.3 * band));
        const x = s.x[i] - stage.cx;
        const y = s.y[i] - stage.cy;
        const tx = x * cosY + s.z[i] * sinY;
        const tz = s.z[i] * cosY - x * sinY;
        const ty = y * cosP - tz * sinP;
        const near = (eye / Math.max(1, eye - (y * sinP + tz * cosP))) * k;
        const part = (v: 0 | 1 | 2) => ground[v] + (dark[v] + (white[v] - dark[v]) * tone - ground[v]) * seen;
        c.fillStyle = css([part(0), part(1), part(2)]);
        c.setTransform(ca * near, sa * near, -sa * near, ca * near, tx * near + stage.cx * k, ty * near + stage.cy * k);
        const w = s.w[i] * Math.max(0.12, Math.abs(cs));
        const h = s.h[i] * Math.max(0.12, Math.abs(co));
        c.fillRect(-w / 2, -h / 2, w, h);
      }
    },
    dispose() {
      canvas.width = canvas.height = 1;
    },
  };
}

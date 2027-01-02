// Draws what is not made of stones over the stones (Purify Wrapped, N85): an icon, a verse, the words. On the screen those
// are parts of the page; in the film they are flat pictures in the same space as the wall, seen by the same eye.
//
// It draws on the canvas the stones were just drawn on (../stones/draw.ts), and leaves everything there as it was.

import { eyeOf, type Stage } from "../stones/flight";
import type { Plate } from "./reel";

const VERTEX = `#version 300 es
in vec2 corner;
uniform vec4 place;
uniform vec4 stage;
uniform vec4 lean;
uniform float eye;
out vec2 spot;
void main() {
  spot = corner;
  vec2 v = place.xy + corner * place.zw - stage.zw;
  // Turned as the wall is: about its upright, then about its level line.
  float deep = -v.x * lean.y;
  vec3 at = vec3(v.x * lean.x, v.y * lean.z - deep * lean.w, v.y * lean.w + deep * lean.z);
  float far = (eye - at.z) / eye;
  vec2 from = stage.zw - stage.xy * 0.5;
  gl_Position = vec4((at.x + from.x * far) * 2.0 / stage.x, -(at.y + from.y * far) * 2.0 / stage.y, 0.0, far);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec2 spot;
uniform sampler2D sheet;
uniform float seen;
out vec4 color;
void main() { color = texture(sheet, spot) * seen; }`;

export type Turn = { yaw: number; pitch: number };
const LEVEL: Turn = { yaw: 0, pitch: 0 };

export type PlatePainter = {
  /** `seen` from 0 to 1, `down` so many points under its place, and turned with the wall where it stands in it. */
  paint: (plate: Plate, seen: number, down?: number, turn?: Turn) => void;
  /** It is not needed again. */
  forget: (plate: Plate) => void;
};

/** Null where the phone has only the older kind of WebGL. */
export function platePainter(canvas: HTMLCanvasElement | OffscreenCanvas, stage: Stage): PlatePainter | null {
  const gl = canvas.getContext("webgl2") as WebGL2RenderingContext | null;
  if (!gl) return null;
  const stones = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram;
  const places = gl.getParameter(gl.ARRAY_BUFFER_BINDING) as WebGLBuffer;
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(kind);
    if (!s) return null;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  const corners = gl.createVertexArray();
  gl.bindVertexArray(corners);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, Float32Array.of(0, 0, 1, 0, 0, 1, 1, 1), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [uPlace, uLean, uSeen] = [at("place"), at("lean"), at("seen")];
  gl.useProgram(program);
  gl.uniform4f(at("stage"), stage.w, stage.h, stage.cx, stage.cy);
  gl.uniform1f(at("eye"), eyeOf(stage));
  const back = () => {
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, places);
    gl.useProgram(stones);
  };
  back();

  const sheets = new Map<Plate, WebGLTexture>();
  const sheetOf = (plate: Plate): WebGLTexture => {
    const had = sheets.get(plate);
    if (had) return had;
    const sheet = gl.createTexture();
    sheets.set(plate, sheet);
    gl.bindTexture(gl.TEXTURE_2D, sheet);
    for (const [what, how] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, what, how);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plate.of);
    return sheet;
  };

  return {
    paint(plate, seen, down = 0, { yaw, pitch } = LEVEL) {
      if (seen <= 0) return;
      gl.useProgram(program);
      gl.bindVertexArray(corners);
      gl.bindTexture(gl.TEXTURE_2D, sheetOf(plate));
      gl.uniform4f(uPlace, plate.at.x, plate.at.y + down, plate.at.w, plate.at.h);
      gl.uniform4f(uLean, Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch));
      gl.uniform1f(uSeen, seen);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.BLEND);
      gl.enable(gl.CULL_FACE);
      gl.enable(gl.DEPTH_TEST);
      back();
    },
    forget(plate) {
      gl.deleteTexture(sheets.get(plate) ?? null);
      sheets.delete(plate);
    },
  };
}

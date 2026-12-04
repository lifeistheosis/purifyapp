// A picture moved as a scene by its depth (the journey's Plus look, 2.0, the
// website first; docs/plans/v2.0/history-journey.md): one WebGL canvas over
// the step's picture, drawn only when the reader scrolls. Each point of the
// picture is taken from a little to one side by how near it is (its depth map,
// lib/history/media.ts DEPTH_MAPS), so the near parts move against the far
// ones as a camera would. Nothing runs on its own between scrolls.
//
// The picture is never cropped or redrawn: at the middle of the step it is
// exactly the picture, and at its ends no point has moved more than MOVE of
// its width. Without WebGL, or with the app's motion off, there is no canvas
// and the picture stands as it is (components/history/EventJourney.tsx).

/** The most the camera moves, end to end of a step, in the picture's widths (down is two fifths of it). */
export const MOVE = 0.03;

export type DepthScene = {
  /** Draws the picture with the camera at `at`, 0 at the step's start and 1 at its end. */
  draw: (at: number) => void;
  dispose: () => void;
};

const VERTEX = `
attribute vec2 a;
varying vec2 uv;
void main() {
  uv = (a + 1.0) * 0.5;
  gl_Position = vec4(a, 0.0, 1.0);
}`;

// Three looks at the depth find the point each pixel shows at its own nearness.
const FRAGMENT = `
precision mediump float;
uniform sampler2D picture;
uniform sampler2D depth;
uniform vec2 move;
varying vec2 uv;
void main() {
  vec2 p = uv + move * (texture2D(depth, uv).r - 0.5);
  p = uv + move * (texture2D(depth, p).r - 0.5);
  p = uv + move * (texture2D(depth, p).r - 0.5);
  gl_FragColor = texture2D(picture, clamp(p, 0.0, 1.0));
}`;

function shader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, source);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

function texture(gl: WebGLRenderingContext, unit: number, img: HTMLImageElement): void {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
}

/** The scene for a canvas, a picture that has arrived and its depth map; null where WebGL is not to be had. */
export function depthScene(canvas: HTMLCanvasElement, picture: HTMLImageElement, depth: HTMLImageElement): DepthScene | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, premultipliedAlpha: false });
  if (!gl) return null;
  const vs = shader(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = shader(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  texture(gl, 0, picture);
  texture(gl, 1, depth);
  gl.uniform1i(gl.getUniformLocation(program, "picture"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "depth"), 1);
  const move = gl.getUniformLocation(program, "move");

  return {
    draw(at) {
      const c = (Math.min(1, Math.max(0, at)) - 0.5) * 2;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(move, c * MOVE, c * MOVE * 0.4);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

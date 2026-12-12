/**
 * The free cutter's files (his word, 2026-12-12: "no. i need a fully free local model"). Remove background runs in
 * the admin's own browser: BiRefNet lite at 512 (MIT; studioludens/birefnet-lite-512, its half-precision export of
 * ZhengPeng7's BiRefNet_lite) on ONNX Runtime Web (MIT; Microsoft). No account, no limit, no charge, and the photo
 * never leaves his computer: only the finished cut-out is stored.
 *
 * Each file is pinned to one published version and one SHA-256. Our server fetches it from where it is published and
 * hands it on (app/api/admin/shop/cutter/[file]/route.ts), so the browser asks only purifyapp.net for anything
 * (lib/ui/__tests__/noThirdPartyLoads.test.ts). The runtime is checked on the server before a browser runs it; the
 * model is checked in the browser before it is used or kept.
 *
 * Why these. The full-size BiRefNet lite (1024) runs out of a browser's memory without a graphics card that WebGPU can
 * use with half precision, and could not be relied on; at 512 it runs on any computer's processor in about ten
 * seconds, cuts a piece on white cleanly, and is a 94 MB download, once. Proved in Chromium, 2026-12-12.
 */

export type CutterFile = { from: string; sha256: string; bytes: number; type: string };

const ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist";

export const CUTTER_FILES: Record<string, CutterFile> = {
  "ort.wasm.min.mjs": {
    from: `${ORT}/ort.wasm.min.mjs`,
    sha256: "c21d9c326d453a4a61398270c804d5979e118540597cb0c07f7b3d64e6098234",
    bytes: 53_725,
    type: "text/javascript; charset=utf-8",
  },
  "ort-wasm-simd-threaded.mjs": {
    from: `${ORT}/ort-wasm-simd-threaded.mjs`,
    sha256: "30ed0b5cd1182ede931fea448afb567d4dc705ec957af09f108a2be5f770dac3",
    bytes: 24_738,
    type: "text/javascript; charset=utf-8",
  },
  "ort-wasm-simd-threaded.wasm": {
    from: `${ORT}/ort-wasm-simd-threaded.wasm`,
    sha256: "4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d",
    bytes: 14_848_852,
    type: "application/wasm",
  },
  "birefnet-lite-512-fp16.onnx": {
    from: "https://huggingface.co/studioludens/birefnet-lite-512/resolve/962e67969ec6acec9c19fab76acee4f5e22e990c/onnx/model_fp16.onnx",
    sha256: "eff9216bb2f9d3f023d9c2b7196845a7485739ab1f231593633e4d2344ffc516",
    bytes: 98_484_532,
    type: "application/octet-stream",
  },
};

/** The runtime's entry, the model, and the size the model reads a photo at. */
export const CUTTER_ENTRY = "ort.wasm.min.mjs";
export const CUTTER_MODEL = "birefnet-lite-512-fp16.onnx";
export const CUTTER_SIZE = 512;
/** Where the browser asks for them. */
export const CUTTER_BASE = "/api/admin/shop/cutter";

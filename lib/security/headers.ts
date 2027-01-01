import "server-only";

/**
 * Per-request CSP nonce + policy builder. The nonce gates Next.js's own
 * runtime/inline scripts via `strict-dynamic`; everything else is locked
 * down to `self` plus explicit allowlists.
 *
 * The CSP is shipped as Content-Security-Policy-Report-Only initially so
 * we can collect violations at /api/csp-report without breaking the site,
 * then flip to the enforcing header after a week of clean reports.
 */

/** Generate a fresh base64url nonce per request. */
export function generateNonce(): string {
  // crypto.getRandomValues is available in the Edge/Node Web Crypto runtime.
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * Build the CSP string for a given nonce. Keep this in lockstep with the
 * static headers in next.config.ts (which carry the non-CSP set).
 */
export function buildCsp(nonce: string, opts: { wasm?: boolean } = {}): string {
  const directives: string[] = [
    "default-src 'self'",
    // 'strict-dynamic' lets the nonced loader load other scripts without
    // needing each to be listed; everything else is blocked. The admin alone
    // may compile WebAssembly ('wasm-unsafe-eval', which is not eval of
    // script): its free background cutter runs ONNX Runtime Web in his own
    // browser (lib/shop/cutter.ts). No page a reader opens gets it.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${opts.wasm ? " 'wasm-unsafe-eval'" : ""}`,
    // Tailwind 4 + next/font inject inline <style> tags; allow them.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.supabase.co",
    "font-src 'self' data:",
    // Self-hosted prayer audio (e.g. the prayer-rope anthem), and the Bible
    // read aloud, whose recordings are in Purify's own bucket (1.8,
    // lib/readAloud/chapters.ts READ_ALOUD_RECORDINGS). A shop piece's film
    // lies where its pictures do (lib/shop/shopVideo.ts).
    "media-src 'self' https://audio.purifyapp.net https://*.supabase.co",
    // ipc: and http://ipc.localhost are the desktop app's native bridge
    // (Tauri; ipc: on macOS and Linux, the http form on Windows). A browser
    // never reaches either. Without them the bridge still works, over a
    // slower fallback, but every desktop session files a violation report.
    // RevenueCat gives /pricing the plans and their prices, to a visitor too
    // (2.1), and its library counts its own events at the second address
    // (lib/billing/revenuecatWeb.ts). Unlisted, each opening filed two reports.
    "connect-src 'self' https://*.supabase.co https://api.revenuecat.com https://e.revenue.cat ipc: http://ipc.localhost",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "manifest-src 'self'",
    "worker-src 'self' blob:",
    "report-uri /api/csp-report",
  ];
  return directives.join("; ");
}

/** Header name we use to thread the nonce from middleware → layout. */
export const NONCE_HEADER = "x-nonce";

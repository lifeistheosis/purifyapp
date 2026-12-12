import { createHash } from "node:crypto";

import { NextResponse } from "next/server";

import { getAdminUser } from "@/lib/admin/access";
import { CUTTER_FILES } from "@/lib/shop/cutterFiles";

/**
 * The free cutter's files, for the admin's browser (lib/shop/cutterFiles.ts says which and why). Fetched from where
 * they are published, at the pinned version, and handed on, so his browser asks only our own address for anything.
 * The runtime is code his browser will run: it is checked against its pinned hash here before it is ever sent, and
 * kept in memory after (15 MB). The model is streamed through as it comes (98 MB) and checked in his browser.
 * The admin's alone; open on a dev machine for the drawing, like the admin's previews.
 */
export const runtime = "nodejs";

const checked = new Map<string, ArrayBuffer>();
const STREAM_FROM = 20 * 1024 * 1024;

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const spec = Object.hasOwn(CUTTER_FILES, file) ? CUTTER_FILES[file] : undefined;
  if (!spec) return NextResponse.json({ error: "Not a file of the cutter." }, { status: 404 });
  if (process.env.NODE_ENV !== "development" && !(await getAdminUser())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const headers = { "content-type": spec.type, "cache-control": "private, max-age=31536000, immutable" };

  if (spec.bytes < STREAM_FROM) {
    let body = checked.get(file);
    if (!body) {
      const res = await fetch(spec.from, { signal: AbortSignal.timeout(60_000) }).catch(() => null);
      const bytes = res?.ok ? await res.arrayBuffer().catch(() => null) : null;
      if (!bytes) return NextResponse.json({ error: "The cutter's runtime could not be fetched. Try again." }, { status: 502 });
      if (createHash("sha256").update(Buffer.from(bytes)).digest("hex") !== spec.sha256) {
        return NextResponse.json({ error: "The cutter's runtime did not match its pinned version." }, { status: 502 });
      }
      checked.set(file, bytes);
      body = bytes;
    }
    return new Response(body, { headers: { ...headers, "content-length": String(body.byteLength) } });
  }

  const res = await fetch(spec.from, { signal: AbortSignal.timeout(10 * 60_000) }).catch(() => null);
  if (!res?.ok || !res.body) return NextResponse.json({ error: "The cutter's model could not be fetched. Try again." }, { status: 502 });
  return new Response(res.body, { headers: { ...headers, "content-length": String(spec.bytes) } });
}

import { NextResponse } from "next/server";

import { download } from "@/lib/downloads/files.server";

export const dynamic = "force-dynamic";

/** The Windows app, and the Portuguese Bible its licence asks us to share: what each name is, lib/downloads/files.server.ts. */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const file = await download((await params).name);
  if (!file) return NextResponse.json({ error: "There is no such download." }, { status: 404 });
  return new Response(new Uint8Array(file.body), {
    headers: {
      "Content-Type": file.type,
      "Content-Length": String(file.body.length),
      "Content-Disposition": `attachment; filename="${file.filename}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

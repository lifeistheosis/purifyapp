import { NextResponse } from "next/server";
import { z } from "zod";

import { getAdminUser } from "@/lib/admin/access";
import { rateLimited } from "@/lib/security/ratelimit";
import { CUTOUT_KEY_ENV, CUTOUT_MAX_BYTES, cutOut, ourPhotoPath } from "@/lib/shop/cutout";
import { SHOP_MEDIA_BUCKET, shopMediaStem, storeShopImage } from "@/lib/shop/shopMedia";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Remove background, for the import card's photos (lib/shop/cutout.ts says why and how). The admin's alone.
 *
 * It reads the photo from our own bucket (never from an address it was handed, so it fetches nothing it was
 * pointed at), sends it to the cut-out service, and stores the cut-out beside the original, which stays where it
 * is: the card's Undo puts it back. Nothing is saved to a listing here; the card's Save does that.
 */
const Body = z.object({ url: z.string().url().max(2000) });

export async function POST(req: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (await rateLimited(`shop-cutout:${adminUser.id}`, 60, 20)) {
    return NextResponse.json({ error: "Too many cut-outs at once. Try again in a minute." }, { status: 429 });
  }

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Send the photo's address." }, { status: 400 });
  }

  const path = ourPhotoPath(body.url, process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (!path) {
    return NextResponse.json(
      { error: "Only a photo in our own storage can be cut out. Tick “Copy the photos and video” and import again." },
      { status: 400 },
    );
  }
  const key = process.env[CUTOUT_KEY_ENV] ?? "";
  if (!key) {
    return NextResponse.json({ error: "The cut-out service is not set up yet. Add PHOTOROOM_API_KEY in Render." }, { status: 503 });
  }

  const admin = createAdminClient();
  const { data: file, error: readError } = await admin.storage.from(SHOP_MEDIA_BUCKET).download(path);
  if (readError || !file) return NextResponse.json({ error: "That photo could not be read from our storage." }, { status: 404 });
  if (file.size > CUTOUT_MAX_BYTES) return NextResponse.json({ error: "That photo is too big to cut out." }, { status: 413 });

  const cut = await cutOut(await file.arrayBuffer(), file.type, key);
  if ("error" in cut) return NextResponse.json({ error: cut.error }, { status: 502 });

  const stored = await storeShopImage(admin, cut.bytes, "image/png", `cutout-${shopMediaStem(path.split("/").pop() ?? "photo")}`);
  if ("error" in stored) return NextResponse.json({ error: stored.error }, { status: 500 });
  return NextResponse.json({ ok: true, url: stored.url, sandbox: cut.sandbox });
}

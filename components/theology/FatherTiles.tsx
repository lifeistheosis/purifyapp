"use client";

import Link from "next/link";

import { SaintFace } from "@/components/today/SaintFace";
import { FacePlate } from "@/components/ui/CrossPlate";
import { isNativeClient } from "@/lib/platform/native";
import { medallionName } from "@/lib/theology/page";
import { useMounted } from "@/lib/useMounted";

import { fatherPicture } from "./fatherPicture";

/**
 * The Fathers the studies quote most, on a computer (note 74): each by the portrait his books wear, large enough to see his
 * face, his name inside it, and all of them in one row. On a phone they are a shelf (./FathersShelf.tsx).
 */
export function FatherTiles({ fathers }: { fathers: { slug: string; name: string; iconUrl?: string }[] }) {
  // The apps ask the website for a portrait, so the picture is chosen on the device.
  const onDevice = useMounted();
  const native = onDevice && isNativeClient();
  return (
    <ul className="pf-beside tw-faces">
      {fathers.map((f) => {
        const picture = onDevice ? fatherPicture({ saintSlug: f.slug, iconUrl: f.iconUrl }, native) : null;
        return (
          <li key={f.slug}>
            <Link href={`/saints/${f.slug}`} prefetch={false} className="pf-tile tw-face tap-press">
              <span className="pf-tile-in dark-island">
                <span dir="ltr" data-carry={picture ? f.iconUrl || undefined : undefined} className="pf-tile-pic">
                  <FacePlate size="card" />
                  {picture ? <SaintFace key={picture.src} picture={picture} lazy /> : null}
                </span>
                <span data-carry-over="" className="pf-tile-words">
                  <span lang="en" dir="ltr" className="pf-name">
                    {medallionName(f.name)}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

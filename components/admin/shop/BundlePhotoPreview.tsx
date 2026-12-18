"use client";

/**
 * A bundle's photo made from its items' photos, on the IC XC NIKA bracelet's own cut-out photos (Silver and Black), for
 * the drawing he says yes or no to (app/admin/bundle-photo-preview; docs/plans/shop/bundle-photo.md). Save stores
 * nothing here.
 */

import { BundlePhoto } from "./BundlePhoto";
import { EDITOR_LABEL } from "../tabs/ShopTab";

const M = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products";

export function BundlePhotoPreview() {
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <div className="mx-auto max-w-[520px] px-4 py-6">
        <p className="mb-3 font-sans text-detail font-semibold text-paper">IC XC NIKA Bracelet · Bundle (Silver + Black)</p>
        <BundlePhoto
          pieces={[
            { name: "Silver", photos: [`${M}/1797527952881-ay3vq-cutout.png`, `${M}/1797528456522-rmx98-cutout.png`, `${M}/1797528513039-zm3fi-cutout.png`] },
            { name: "Black", photos: [`${M}/1797528366538-1hzi8-cutout.png`, `${M}/1797528343973-ypt17-cutout.png`, `${M}/1797528411082-f6fgg-cutout.png`] },
          ]}
          onSave={async () => null}
          labelClass={EDITOR_LABEL}
        />
      </div>
    </div>
  );
}

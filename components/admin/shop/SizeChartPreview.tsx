"use client";

/**
 * A product's size chart in Purify's style, on the Orthodox cross pendant necklace's own photos and the supplier's own
 * figures (60 cm chain, the cross 7 by 4.1 cm, 37.2 g), for the drawing he says yes or no to
 * (app/admin/size-chart-preview; docs/plans/shop/size-chart.md). Save stores nothing here.
 */

import { SizeChart } from "./SizeChart";
import { EDITOR_FIELD, EDITOR_LABEL } from "../tabs/ShopTab";

const M = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products";

export function SizeChartPreview() {
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <div className="mx-auto max-w-[520px] px-4 py-6">
        <p className="mb-3 font-sans text-detail font-semibold text-paper">Orthodox Cross Pendant Necklace</p>
        <SizeChart
          photos={[
            `${M}/1797324864902-232xe-cutout.png`,
            `${M}/1797324794752-o062q-d2ed5c23-a0eb-493d-bce1-5bfce68af07f.jpg`,
            `${M}/1797324794717-avv3n-2aa28ed8-e422-4e30-a884-fe906ae5dd32.jpg`,
            `${M}/1797324794711-db0cz-0b444288-0c03-428e-90f0-c901347ec63f.jpg`,
          ]}
          material="Stainless steel"
          start={{ width: "4.1", height: "7", around: "Chain length", aroundCm: "60", grams: "37.2", spans: { height: [0.31, 1] } }}
          onSave={async () => null}
          labelClass={EDITOR_LABEL}
          fieldClass={EDITOR_FIELD}
        />
      </div>
    </div>
  );
}

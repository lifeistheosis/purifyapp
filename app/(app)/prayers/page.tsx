import { headers } from "next/headers";

import { MobileHeader } from "@/components/mobile/MobileHeader";
import { PrayersHome } from "@/components/prayers/home/PrayersHome";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { TRIP_PAINT } from "@/lib/prayers/tripPaint";
import { NONCE_HEADER } from "@/lib/security/headers";

export const metadata = {
  title: "Prayers",
  description:
    "Daily prayer in the Orthodox tradition: the prayers of the morning, midday and evening, the Jesus Prayer, the Hours, the chants, and a prayer book for every need.",
};

/**
 * Prayers (components/prayers/home/PrayersHome.tsx): one page for a phone, a computer and the apps. What depends on the day
 * or the hour is read on the device: a server's hour would stand in the apps' export for good. On the website a small
 * script lights the hour's prayer before the first paint (lib/prayers/tripPaint.ts).
 */
export default async function PrayersPage() {
  const nonce = IS_STATIC_EXPORT ? undefined : ((await headers()).get(NONCE_HEADER) ?? undefined);
  return (
    <div className="ph-page bg-page">
      <MobileHeader titleKey="nav.prayers" info="prayers" quietPlus />
      <PrayersHome
        paint={IS_STATIC_EXPORT ? undefined : <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: TRIP_PAINT }} />}
      />
      <span aria-hidden className="page-end" />
    </div>
  );
}

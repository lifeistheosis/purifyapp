import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { SectionInfo } from "@/components/faq/SectionInfo";
import { ManBar } from "@/components/history/line/ManBar";
import { ManFromQuery, ManWaiting } from "@/components/history/line/ManFromQuery";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { churchHref, CHURCHES } from "@/lib/history/churches";
import { christPicture } from "@/lib/history/linePictures";
import { GATHERED } from "@/lib/history/lines";
import { LINES_OPEN } from "@/lib/history/linesOpen";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

export const metadata: Metadata = { title: "A bishop of the line", robots: { index: false, follow: false } };

export const dynamicParams = false;
export const generateStaticParams = () => (LINES_OPEN ? GATHERED.map((church) => ({ church })) : []);

type Props = { params: Promise<{ church: string }>; searchParams: Promise<{ who?: string | string[] }> };

/**
 * The apps' one page for a Church's men (?who=nestorius): a thousand pages would not fit in them, and an address the bundle has
 * no file for falls back to Today (components/shop/ProductDetailFromQuery.tsx says the same of a new piece). On the website
 * every man has an address of his own, and this one leads to it.
 */
export default async function ManByNamePage({ params, searchParams }: Props) {
  const { church } = await params;
  // The site's layout is made for each request, and a page made so is asked for a Church that is not in its list too.
  const see = CHURCHES.find((c) => c.id === church)?.id ?? notFound();
  if (!IS_STATIC_EXPORT) {
    const { who } = await searchParams;
    permanentRedirect(typeof who === "string" && /^[a-z0-9-]+$/.test(who) ? `${churchHref(see)}/${who}` : churchHref(see));
  }
  return (
    <Suspense
      fallback={
        <>
          <MobileTopBar back backFallback={churchHref(see)} trailing={<SectionInfo section="history" />} />
          <ManWaiting />
        </>
      }
    >
      <ManBar see={see} />
      <ManFromQuery see={see} christ={christPicture()} />
    </Suspense>
  );
}

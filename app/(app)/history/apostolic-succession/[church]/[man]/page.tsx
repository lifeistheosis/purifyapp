import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SectionInfo } from "@/components/faq/SectionInfo";
import { Man } from "@/components/history/line/Man";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { churchHref, CHURCHES } from "@/lib/history/churches";
import { christPicture } from "@/lib/history/linePictures";
import { menOf } from "@/lib/history/lines";
import { LINES_OPEN } from "@/lib/history/linesOpen";
import { manView } from "@/lib/history/lineViews";
import { stretchOf } from "@/lib/history/lineWords";
import { isWritten, WRITTEN } from "@/lib/history/men";

// The men whose lives are written are made ahead, on the website and in the apps. Every other man's page is made when a reader
// asks for it, and in the apps it is one page for all of them (../man/page.tsx): a thousand made ahead would serve nobody.
//
// Never an empty list, also while the lines are closed (manOf then answers 404): a page with none is taken for a still one, and
// since the site's layout reads each request, every address of it answered 500 (the website's own test, January 2, 2027).
export const generateStaticParams = () => WRITTEN;

type Params = { params: Promise<{ church: string; man: string }> };
const manOf = async ({ params }: Params) => {
  const { church, man } = await params;
  const c = LINES_OPEN ? CHURCHES.find((x) => x.id === church) : undefined;
  const b = c && menOf(c.id).find((x) => x.id === man);
  return b ? { c, b } : notFound();
};

export async function generateMetadata(p: Params): Promise<Metadata> {
  const { c, b } = await manOf(p);
  const years = b.served.join(", ") || stretchOf(b);
  const title = `${b.name}, ${c.land ? "in the line of the Church of" : "bishop of"} ${c.name}${years ? ` (${years})` : ""}`;
  const description = `${b.name} in the line of the bishops of ${c.name}: when he served, who came before him and who after.`;
  const url = `${churchHref(c.id)}/${b.id}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, type: "article", url },
    // Until his life is written the page is his years and his neighbours: too little for a search engine to send anyone to.
    ...(isWritten(c.id, b.id) ? {} : { robots: { index: false, follow: true } }),
  };
}

/** One bishop's own page, for a man who is not among the app's saints (note 73). */
export default async function BishopPage(p: Params) {
  const { b } = await manOf(p);
  return (
    <>
      <MobileTopBar title={b.name} back backFallback={`${churchHref(b.see)}#${b.id}`} revealTitleOn="line-title" trailing={<SectionInfo section="history" />} />
      <Man man={manView(b)} christ={christPicture()} />
    </>
  );
}

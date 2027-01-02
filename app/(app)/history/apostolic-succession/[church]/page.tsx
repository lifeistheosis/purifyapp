import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SectionInfo } from "@/components/faq/SectionInfo";
import { ChurchLine } from "@/components/history/line/ChurchLine";
import { LineLede } from "@/components/history/line/pieces";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { churchHref, CHURCHES } from "@/lib/history/churches";
import { firstOf, GATHERED } from "@/lib/history/lines";
import { CHURCHES_PAGE, LINES_OPEN } from "@/lib/history/linesOpen";
import { ledeOf } from "@/lib/history/lineViews";

// In a test build alone until his priest has read the lines: the website then answers 404 here, and an app's export sets the
// folder aside (scripts/native-build.mjs).
export const dynamicParams = false;
export const generateStaticParams = () => (LINES_OPEN ? GATHERED.map((church) => ({ church })) : []);

type Params = { params: Promise<{ church: string }> };
const churchOf = async ({ params }: Params) => {
  const { church } = await params;
  return CHURCHES.find((c) => c.id === church) ?? notFound();
};

export async function generateMetadata(p: Params): Promise<Metadata> {
  const c = await churchOf(p);
  const to = c.last ? `${c.last.name}, until ${c.last.year}` : `${c.today} today`;
  const title = `${c.name}: its bishops, from ${firstOf(c)} to ${to}`;
  const description = `The line of the bishops of ${c.name}, from ${firstOf(c)} to ${to}: every name in turn, with the years they served.`;
  return {
    title,
    description,
    alternates: { canonical: churchHref(c.id) },
    openGraph: { title, description, type: "article", url: churchHref(c.id) },
  };
}

/**
 * One Church's line of bishops, from the saint it began with to its bishop today (his word, 2026-12-02: "i want you to make a
 * full entire lineage from one of our patriarchs all the way back to jesus"; for every Church at his word of 2026-12-27, note
 * 76; drawn for the phone on the one design, N17). The page over the lines: ../page.tsx.
 */
export default async function ChurchLinePage(p: Params) {
  const c = await churchOf(p);
  return (
    <>
      <MobileTopBar title={c.name} back backFallback={CHURCHES_PAGE} revealTitleOn="line-title" trailing={<SectionInfo section="history" />} />
      <ChurchLine
        church={c}
        lead={
          <header className="line-lead">
            <h1 id="line-title" lang="en" dir="ltr" className="text-title text-ink">
              {c.name}
            </h1>
            <p className="history-lead">
              <LineLede {...ledeOf(c)} />
            </p>
          </header>
        }
      />
    </>
  );
}

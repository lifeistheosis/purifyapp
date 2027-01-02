import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SectionInfo } from "@/components/faq/SectionInfo";
import { AgePage } from "@/components/history/AgePage";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { AGES_WITH_PAGES, ageYears } from "@/lib/history/ages";
import { eraById, type Era } from "@/lib/history/events";
import { eraKey } from "@/lib/history/labels";

// Each age of two events or more, written ahead for the website and inside the apps' bundle. An age of one event opens
// the event itself (lib/history/ages.ts).
export const dynamicParams = false;

export function generateStaticParams() {
  return AGES_WITH_PAGES.map((age) => ({ age }));
}

const known = (age: string): age is Era => (AGES_WITH_PAGES as string[]).includes(age);

export async function generateMetadata({ params }: { params: Promise<{ age: string }> }): Promise<Metadata> {
  const { age } = await params;
  if (!known(age)) return { title: "Orthodox History" };
  const { label, blurb } = eraById(age);
  const { from, to } = ageYears(age);
  const title = `${label} (${to ? `${from}–${to}` : `since ${from}`}), Orthodox History`;
  const url = `/history/ages/${age}`;
  return { title, description: blurb, alternates: { canonical: url }, openGraph: { title, description: blurb, type: "website", url } };
}

/** One age of Orthodox History and its events, in the order they happened (2.2, N16). */
export default async function HistoryAgePage({ params }: { params: Promise<{ age: string }> }) {
  const { age } = await params;
  if (!known(age)) notFound();
  return (
    <>
      {/* The short name, which a narrow bar holds whole. */}
      <MobileTopBar titleKey={eraKey(age, "label")} shortTitleKey={eraKey(age, "short")} back backFallback="/history" revealTitleOn="age-title" trailing={<SectionInfo section="history" />} />
      <div className="history-page history-line">
        <AgePage era={age} />
      </div>
    </>
  );
}

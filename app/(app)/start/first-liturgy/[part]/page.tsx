import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { FirstLiturgyGuide } from "@/components/start/liturgy/FirstLiturgyGuide";
import { WalkPage, WalkPartLine } from "@/components/start/walk/WalkPage";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { getMessages } from "@/lib/i18n";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { GUIDE, READY, WALK_SLUGS, walkAt } from "@/lib/start/walk";

export const dynamicParams = false;

/**
 * The parts of Your first Liturgy, each a page of its own (2.1, N27). Their words wait for the priest, so only a test build has
 * them, as with the questions of Start here (../../[question]/page.tsx): the website has none of these addresses until then, and
 * an app for a store carries one, where nothing leads, with the guide as it is.
 */
export function generateStaticParams() {
  return (TEST_BUILD ? WALK_SLUGS : IS_STATIC_EXPORT ? WALK_SLUGS.slice(0, 1) : []).map((part) => ({ part }));
}

type Props = { params: Promise<{ part: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const at = walkAt((await params).part);
  if (!at || !TEST_BUILD) return { title: "Your first Liturgy" };
  const en = getMessages("en");
  return { title: `${en[at.part?.title ?? READY.title]} · ${en["start.liturgy.title"]}` };
}

export default async function LiturgyPartPage({ params }: Props) {
  const { part: slug } = await params;
  const at = walkAt(slug);
  if (!at) notFound();
  if (!TEST_BUILD) {
    return (
      <>
        <MobileTopBar titleKey="start.liturgy.title" back backFallback="/start" />
        <FirstLiturgyGuide />
      </>
    );
  }
  return (
    <>
      <MobileTopBar titleKey="start.liturgy.title" subtitle={at.part ? <WalkPartLine n={at.n} /> : undefined} back backFallback={GUIDE} />
      <WalkPage slug={slug} />
    </>
  );
}

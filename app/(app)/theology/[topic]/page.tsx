import { notFound } from "next/navigation";

import { TheologyBack } from "@/components/theology/TheologyHead";
import { TopicReader } from "@/components/theology/TopicReader";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { ShareButton } from "@/components/ui/ShareButton";
import { eventsForTheologyTopic } from "@/lib/history/events";
import { getTopicMeta, topicParams } from "@/lib/theology/topics";
import { loadTopicBody, saintsCitedIn } from "@/lib/theology/load";
import { buildRelated } from "@/lib/theology/relations";

export const dynamicParams = false;

export function generateStaticParams() {
  return topicParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;
  const meta = getTopicMeta(topic);
  if (!meta) return { title: "Theology" };
  return {
    title: meta.title,
    description: meta.summary,
  };
}

/**
 * A doctrine's own page: the icon of its subject whole at its head, its name and Begin under it, a Father's words, its parts
 * and what it leans on (components/theology/TopicReader.tsx). The bar is solid, as on every page, and takes the study's name
 * once that has gone up under it; its search opens turned to Theology (lib/search/open.ts). The study is read part by part at
 * /theology/<slug>/read.
 */
export default async function TheologyTopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;
  const meta = getTopicMeta(topic);
  if (!meta || meta.planned) notFound();
  const body = await loadTopicBody(topic);
  if (!body) notFound();

  const groups = buildRelated("doctrine", topic, {
    councils: (body.councils ?? [])
      .map((c) => c.councilSlug)
      .filter((s): s is string => Boolean(s)),
    saints: saintsCitedIn(body).map((s) => s.saintSlug),
  });

  return (
    <>
      <MobileTopBar
        title={meta.title}
        back
        backFallback="/theology"
        revealTitleOn="doctrine-title"
        searchPlace="theology"
        trailing={<ShareButton title={meta.title} round className="border-0 bg-transparent text-ink hover:text-ink" />}
      />
      <section className="prayer-page prayer-page-long">
        <TheologyBack />
        <TopicReader body={body} groups={groups} events={eventsForTheologyTopic(topic)} />
      </section>
    </>
  );
}

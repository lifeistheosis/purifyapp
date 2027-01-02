import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { StartHere } from "@/components/start/StartHere";
import { QuestionPage } from "@/components/start/questions/QuestionPage";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { getMessages } from "@/lib/i18n";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { QUESTIONS, questionAt } from "@/lib/start/questions";

export const dynamicParams = false;

/**
 * The seven questions of Start here, each a page of its own (2.1, N31). Their answers wait for the priest, so only a test build
 * has them. The website has none of these addresses until then. An app for a store carries one, since an export refuses a page
 * with no address; nothing leads there, and it shows Start here as it is.
 */
export function generateStaticParams() {
  return (TEST_BUILD ? QUESTIONS : IS_STATIC_EXPORT ? QUESTIONS.slice(0, 1) : []).map((q) => ({ question: q.slug }));
}

type Props = { params: Promise<{ question: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const at = questionAt((await params).question);
  if (!at || !TEST_BUILD) return { title: "Start here" };
  const en = getMessages("en");
  return { title: en[at.question.title], description: en[at.question.answer[0]] };
}

export default async function StartQuestionPage({ params }: Props) {
  const at = questionAt((await params).question);
  if (!at) notFound();
  return (
    <>
      <MobileTopBar titleKey={TEST_BUILD ? at.question.title : "nav.discoverMenu.start"} back backFallback="/start" revealTitleOn={TEST_BUILD ? "start-question" : "start-title"} />
      {TEST_BUILD ? <QuestionPage slug={at.question.slug} /> : <StartHere />}
    </>
  );
}

import { notFound } from "next/navigation";

import { T } from "@/components/i18n/T";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { StepView } from "@/components/theology/StepView";
import { TheologyBack, TheologyHead } from "@/components/theology/TheologyHead";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { pathSteps } from "@/lib/theology/pathSteps";
import { THEOLOGY_SUBJECTS } from "@/lib/theology/subjects";

export const dynamicParams = false;

export function generateStaticParams() {
  return THEOLOGY_SUBJECTS.map((s) => ({ subject: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  const s = THEOLOGY_SUBJECTS.find((x) => x.id === subject);
  return s ? { title: s.title, description: s.line } : { title: "Theology" };
}

/**
 * A step of Theology's path (1.8, round 3 r3-13, the owner's pick: "Subjects room looks good. A step looks good."; its head
 * made anew in 2.1). The subject's icon stands whole at the head, where the plate that was tapped lands, with its name and its
 * line under it (components/theology/TheologyHead.tsx). Then the step: the question and its short answer first, the studies,
 * the errors and the councils, the next read lit, Up next at the end (components/theology/StepView.tsx).
 */
export default async function TheologyStepPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  const steps = await pathSteps(IS_STATIC_EXPORT);
  const at = steps.findIndex((s) => s.id === subject);
  if (at < 0) notFound();
  const step = steps[at];
  const next = steps[at + 1];

  return (
    <>
      <MobileTopBar title={step.title} back backFallback="/theology" revealTitleOn="step-title" searchPlace="theology" />
      <section className="prayer-page prayer-page-long" aria-labelledby="step-title">
        <TheologyBack />
        <article className="prayer-two">
          <TheologyHead
            id="step-title"
            picture={step.picture}
            title={step.title}
            line={step.line}
            over={
              <p className="study-over">
                <T k="study.theology.byFaith" /> ·{" "}
                <span className="whitespace-nowrap">
                  <T k="readingsFlow.of" replacements={{ n: step.n, total: steps.length }} />
                </span>
              </p>
            }
          />
          <StepView step={step} next={next ? { id: next.id, n: next.n, title: next.title, picture: next.picture } : null} of={steps.length} />
        </article>
      </section>
    </>
  );
}

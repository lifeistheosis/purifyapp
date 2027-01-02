"use client";

import Link from "next/link";
import { useEffect } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { markOpened } from "@/lib/start/opened";
import { QUESTIONS, questionAt, questionHref, type Question } from "@/lib/start/questions";

import { QuestionEnd } from "./QuestionEnd";
import { QuestionPicture } from "./QuestionPicture";
import "@/components/prayers/prayer-pages.css";
import "./start.css";

/**
 * One question of Start here, answered (2.1, N31). Its icon whole, the question, a short answer, one page to go on to, and the
 * next question with its own icon, which goes up into the head of the next page. After the seventh comes an end.
 *
 * Next takes the place of this page in the way back, as the parts of a study do: Back leads to the seven from any of them.
 */
export function QuestionPage({ slug }: { slug: string }) {
  const { t } = useTranslate();
  const { question, n, next } = questionAt(slug)!;
  useEffect(() => markOpened(question.id), [question.id]);
  return (
    <section className="prayer-page prayer-page-long">
      {/* A computer has no phone bar: the way back to the seven. */}
      <div className="mx-auto hidden w-full max-w-[920px] pb-3 md:block native-md-hidden">
        <Link href="/start" className="ui-quiet ui-small hit-44">
          <ChevronLeft size={16} className="shrink-0 rtl:-scale-x-100" />
          {t("nav.discoverMenu.start")}
        </Link>
      </div>
      <article data-question-page={question.id} className="prayer-two start-answer">
        <header className="prayer-two-head">
          <div className="prayer-stage">
            <QuestionPicture picture={question.picture} carry="into" className="prayer-icon" />
          </div>
          <div className="prayer-two-words">
            <p className="prayer-line">{t("start.liturgy.ui.progress", { n, total: QUESTIONS.length })}</p>
            <h1 id="start-question" className="prayer-name">
              {t(question.title)}
            </h1>
          </div>
        </header>
        <div className="prayer-two-rest">
          <div className="start-answer-words">
            {question.answer.map((line) => (
              <p key={line} className="ui-text">
                {t(line)}
              </p>
            ))}
          </div>
          {next ? (
            <>
              <Door question={question} />
              <Link href={questionHref(next)} replace data-question-next="" className="ui-card start-next tap-press">
                <QuestionPicture picture={next.picture} carry="from" className="start-next-icon" />
                <span className="ui-words">
                  <small>{t("common.next")}</small>
                  <span className="start-next-name">{t(next.title)}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 rtl:-scale-x-100" />
              </Link>
            </>
          ) : (
            <QuestionEnd door={question.door} />
          )}
        </div>
      </article>
    </section>
  );
}

/** The one page an answer leads on to. */
function Door({ question }: { question: Question }) {
  const { t } = useTranslate();
  return (
    <div className="ui-group">
      <Link href={question.door.href} data-question-door="" className="ui-row">
        <span className="ui-words">
          {t(question.door.title)}
          <small>{t(question.door.note)}</small>
        </span>
        <ChevronRight size={16} className="rtl:-scale-x-100" />
      </Link>
    </div>
  );
}

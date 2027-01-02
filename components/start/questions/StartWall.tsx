"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { useOpened } from "@/lib/start/opened";
import { QUESTIONS, questionHref } from "@/lib/start/questions";

import { QuestionPicture } from "./QuestionPicture";
import "@/components/prayers/prayer-pages.css";
import "./start.css";

/**
 * Start here (2.1, N31): the seven questions, each with the icon of what it asks about, whole. Christ's is the first and the
 * largest and stands on the page itself; the other six are cards. A tap opens the answer as a page of its own, and the icon
 * goes along.
 */
export function StartWall() {
  const { t } = useTranslate();
  const opened = useOpened();
  return (
    <section className="prayer-page prayer-page-long">
      <div className="start">
        <h1 id="start-title" className="prayer-name">
          {t("start.title")}
        </h1>
        <p className="prayer-line">{t("newcomer.lead")}</p>
        <ol className="start-wall">
          {QUESTIONS.map((q, i) => (
            <li key={q.id}>
              <Link href={questionHref(q)} data-question={q.id} className={i === 0 ? "start-card start-first tap-press" : "ui-card start-card tap-press"}>
                <span className="start-card-stage">
                  <QuestionPicture picture={q.picture} carry="from" className="start-card-icon" />
                </span>
                <span className="start-card-name">
                  {t(q.title)}
                  {i === 0 && opened.length === 0 ? <span className="ui-quiet ui-on">{t("onboard.day1.open")}</span> : null}
                </span>
                {opened.includes(q.id) ? (
                  <span className="start-card-read">
                    <Check size={18} />
                    <span className="sr-only">{t("paths.read")}</span>
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ol>
        <p className="prayer-line start-closing">{t("start.closing")}</p>
      </div>
    </section>
  );
}

import { Fragment, type CSSProperties } from "react";

import { cn } from "@/lib/cn";
import { t, type Messages } from "@/lib/i18n";
import { LONG_TITLE, TITLE_TURNS, titleLines } from "@/lib/marketing/frontTitle";
import { TRIM } from "./trim";

/**
 * The front page's one line, whose first words change by turns: "Pray with the", "Learn about the" and so on, "Orthodox
 * Church, every day." (lib/marketing/frontTitle.ts). They stand on a line of their own, all in one place, so nothing else
 * moves (app/globals.css, .front-turns).
 *
 * The heading is its first sentence and no more: to Google, to a screen reader, to a visitor who asks for less motion and
 * to a browser that translates the page. The other words are in no text. The stylesheet draws them from an attribute.
 */
export function FrontTitle({ messages, locale }: { messages: Messages; locale: string }) {
  const lines = titleLines(TITLE_TURNS.map((key) => t(messages, key)));
  const long = LONG_TITLE.includes(locale);
  return (
    <h1
      id="front-title"
      data-long={long || undefined}
      className={cn(
        TRIM,
        // On a phone narrower than 375 it shrinks with the phone, so its lines still stand.
        long
          ? "text-[min(30px,8vw)] md:max-w-[13em] md:text-[40px] lg:max-w-[11em] xl:text-[46px]"
          : "text-[min(36px,9.6vw)] md:max-w-[11em] md:text-[40px] lg:max-w-[9em] lg:text-[48px] xl:text-[56px]",
        // No word is ever broken in it (German and Georgian break them in other titles).
        "text-balance leading-[1.08] tracking-[-0.03em] [hyphens:manual] [overflow-wrap:normal] rtl:leading-[1.3] rtl:tracking-normal",
      )}
    >
      {lines.map(([line, ...others], i) => (
        <Fragment key={line}>
          {i > 0 ? " " : null}
          {others.length ? (
            <span className="front-turns">
              <span className="front-turn">{line}</span>
              {others.map((words, turn) => (
                <span key={words} className="front-turn" aria-hidden="true" data-words={words} style={{ "--turn": turn + 1 } as CSSProperties} />
              ))}
            </span>
          ) : (
            <span className="block">{line}</span>
          )}
        </Fragment>
      ))}
    </h1>
  );
}

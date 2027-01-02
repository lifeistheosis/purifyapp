// The foot of an event's page under Arabic (the 2.0 gate's export walk,
// section 60, 2026-12-04): Alaska's page announced "Moscow Patriarchate", the
// event before it on the line, as Arabic, running right to left. The history
// is in English, as its account is (components/history/EventArticle.tsx), so
// each name and date in the links at its foot says so and runs left to right,
// beside its row's chevron. This test fails on the code of build 102.

import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { EventRelations } from "@/components/history/EventRelations";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { getMessages } from "@/lib/i18n";
import { eventBySlug } from "@/lib/history/events";

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const render = (lang: string, slug: string) =>
  renderToString(createElement(MessagesProvider, { locale: lang, messages: getMessages(lang) } as ProviderProps, createElement(EventRelations, { meta: eventBySlug(slug)! })));

/** What is left of a page's words once everything that says it is English, and runs left to right, is taken out. */
const notSaid = (html: string) =>
  html
    .replace(/<span lang="en" dir="ltr"[^>]*>[^<]*<\/span>/g, " ")
    .replace(/<[^>]+>/g, " ");

describe("the links at the foot of an event's page say their English", () => {
  it("Alaska's, under Arabic: the Moscow Patriarchate's name and date, each in English, left to right", () => {
    const out = render("ar", "alaska-mission");
    expect(out).toMatch(/<span lang="en" dir="ltr" class="[^"]*">The Establishment of the Moscow Patriarchate<\/span>/);
    expect(out).toMatch(/<span lang="en" dir="ltr">January 1589<\/span>/);
  });

  it("every event name, date and related name on every page with links at its foot", () => {
    for (const slug of ["alaska-mission", "first-council-of-nicaea", "fall-of-constantinople", "great-schism-1054"]) {
      const out = render("ar", slug);
      const hrefs = [...out.matchAll(/href="\/history\/([a-z0-9-]+)"/g)].map((m) => m[1]);
      expect(hrefs.length, slug).toBeGreaterThan(0);
      for (const event of hrefs.map((h) => eventBySlug(h)!)) {
        expect(out, `${slug}: ${event.slug}`).toContain(`>${event.displayDate}<`);
        for (const words of [event.title, event.displayDate]) expect(notSaid(out), `${slug}: ${words}`).not.toContain(words);
      }
      // A council's, a teaching's or a heresy's name is English too; only its shelf is the reader's language.
      for (const [, name] of out.matchAll(/<a class="ui-row" href="\/(?:councils|theology|heresies)\/[^"]+">[\s\S]*?<span lang="en" dir="ltr">([^<]+)<\/span>/g)) expect(notSaid(out), `${slug}: ${name}`).not.toContain(name);
    }
  });

  it("shows every name whole: a title wraps and is never cut by dots", () => {
    expect(render("en", "first-council-of-nicaea")).not.toMatch(/truncate|line-clamp/);
  });
});

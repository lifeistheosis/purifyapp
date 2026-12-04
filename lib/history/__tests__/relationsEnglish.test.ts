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

describe("the links at the foot of an event's page say their English", () => {
  it("Alaska's, under Arabic: the Moscow Patriarchate's name and date, each in English, left to right", () => {
    const out = render("ar", "alaska-mission");
    expect(out).toMatch(/<span lang="en" dir="ltr" class="[^"]*rtl:text-right[^"]*">Moscow Patriarchate<\/span>/);
    expect(out).toMatch(/<span lang="en" dir="ltr" class="[^"]*tabular-nums rtl:text-right">January 1589<\/span>/);
  });

  it("every event name, date and related name on every page with links at its foot", () => {
    for (const slug of ["alaska-mission", "first-council-of-nicaea", "fall-of-constantinople"]) {
      const out = render("ar", slug);
      // No text of the history's own outside an element that says it is English.
      const bare = [...out.matchAll(/<span class="block[^"]*">([^<]+)<\/span>/g)].map((m) => m[1]);
      expect(bare, slug).toEqual([]);
      expect(out, slug).not.toMatch(/<a [^>]*><span>[A-Z]/);
    }
  });
});

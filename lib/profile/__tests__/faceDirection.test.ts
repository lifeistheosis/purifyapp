// A reader's @handle and status run as their own letters do (2.1).
//
// Seen on the live site on 2026-12-26 with Purify in Arabic and Urdu: the page runs right to left there, and a profile's
// two lines ran with it. A handle showed its @ after the name, and an English status its full stop at the front. A
// direction comes from the words, never from the reader's language (docs/plans/v2.1/arabic-bible/README.md).

import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ProfileHead } from "@/components/community/profile/ProfileHead";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import ar from "@/lib/i18n/messages/ar.json";
import ur from "@/lib/i18n/messages/ur.json";
import { handleProblem } from "@/lib/profile/handle";

const PLAIN = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };
const STATUS = "Christ is in our midst.";
const PAGES = [
  ["ar", ar],
  ["ur", ur],
] as const;

function face(locale: "ar" | "ur", messages: Record<string, string>, statusHeld = false) {
  const card = createElement(ProfileHead, { profile: { name: "Herman", handle: "herman", avatar: null, status: STATUS, cosmetics: PLAIN }, statusHeld });
  return renderToStaticMarkup(createElement(MessagesProvider, { locale, messages, children: card } as ComponentProps<typeof MessagesProvider>));
}

describe("the profile's head under a language that runs right to left", () => {
  it.each(PAGES)("keeps the @ before the handle in %s", (locale, messages) => {
    expect(face(locale, messages)).toMatch(/<span dir="ltr"[^>]*>@herman<\/span>/);
  });

  it("leans on the rule that a handle is Latin letters", () => {
    expect(handleProblem("герман")).toBe("chars");
    expect(handleProblem("هرمان")).toBe("chars");
  });

  it.each(PAGES)("lets a status run by its own first letter in %s, the page's quotation marks with it", (locale, messages) => {
    const [open, close] = messages["profile.statusLine"].split("{status}");
    const said = messages["profile.statusAria"].replace("{status}", STATUS);
    for (const held of [false, true]) {
      // What a screen reader is given begins with the page's own word, so it stands outside: inside, the first letter
      // would be the page's, and the line would run with the page again.
      expect(face(locale, messages, held)).toContain(`<span class="sr-only">${said}</span><span aria-hidden="true" dir="auto">${open}${STATUS}${close}</span>`);
    }
  });
});

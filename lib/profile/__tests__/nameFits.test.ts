// A handle can stand where a name does (../readerName.ts), one word of up to 24 letters: Profile keeps it whole beside
// Edit, and the staff's campaign list says it once. Its sizes are measured by the browser, so they are walked, not read.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { ReaderIdentity } from "@/components/profile/ReaderIdentity";
import en from "@/lib/i18n/messages/en.json";

const code = (file: string) => readFileSync(join(process.cwd(), file), "utf8");

describe("a long word where the name stands", () => {
  it("is kept whole on Profile, where Edit stands beside it", () => {
    expect(code("components/profile/ProfileHero.tsx")).toMatch(/<ReaderIdentity\s+name=\{displayName\}\s+wholeWord\b/);
  });

  it("leaves the first drawing as it was: the picture, the name, then Edit", () => {
    const piece = createElement(ReaderIdentity, { name: "Maria", picture: null, patron: null, badges: [], wholeWord: true, end: createElement("button", null, "Edit") });
    const html = renderToStaticMarkup(createElement(MessagesProvider, { locale: "en", messages: en, children: piece } as ComponentProps<typeof MessagesProvider>));
    expect(html).not.toMatch(/data-own-line=/);
    expect(html).toMatch(/data-reader-name="" class="[^"]*">Maria</);
    expect(html.indexOf("data-reader-picture")).toBeLessThan(html.indexOf("data-reader-name"));
    expect(html.indexOf("data-reader-name")).toBeLessThan(html.indexOf("Edit"));
  });

  it("is said once in the staff's campaign list", () => {
    expect(code("components/campaigns/CampaignModeration.tsx")).toContain('handleBeside(c.creator_name ?? "", c.creator_handle)');
  });
});

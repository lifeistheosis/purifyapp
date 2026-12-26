import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// The greeting as Today draws it, for each type of reader (1.8, the owner's
// round 14, transitionary), on 8 November (the Synaxis of the Archangel
// Michael) and 21 November (the Entry, a great feast, in the Nativity Fast).
// The reader's day and type are set here; everything else is the app's own:
// the calendar, the catalog, the Psalter's files. The hour is the server's
// morning, as the first drawing has it.

const live = vi.hoisted(() => ({
  today: null as Date | null,
  type: "orthodox" as "orthodox" | "learning" | "new",
}));
vi.mock("@/lib/calendar/useToday", () => ({ useToday: () => live.today }));
vi.mock("@/lib/onboarding/useReaderType", () => ({ useReaderType: () => live.type }));

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { GreetingHeader } from "@/components/today/GreetingHeader";
import { getMessages } from "@/lib/i18n";

import { loadHourVerses } from "../hourVerse.server";

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const en = getMessages("en");
const html = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

async function draw(type: typeof live.type, today: Date | null): Promise<string> {
  live.type = type;
  live.today = today;
  const verses = await loadHourVerses();
  return renderToString(
    createElement(MessagesProvider, { locale: "en", messages: en } as ProviderProps, createElement(GreetingHeader, { verses })),
  );
}

const NOV_8 = new Date(Date.UTC(2026, 10, 8, 12));
const NOV_21 = new Date(Date.UTC(2026, 10, 21, 12));
const SYNAXIS = "Synaxis of the Holy Archangel Michael and All the Bodiless Powers";

describe("the greeting, drawn", () => {
  it("gives the Orthodox reader the feast, its marks, its icon, its hymns and the hour's prayers", async () => {
    const out = await draw("orthodox", NOV_8);
    // The small line is the date and the feast's rank; the fast and the count
    // stand under the saint's name (1.9, the fifteen screens).
    expect(out).toContain(">Sunday, November 8 · Feast<");
    expect(out).toContain(">No fast<");
    expect(out).toContain(SYNAXIS);
    expect(out).toContain('src="/saints/icons/archangel-michael.v3.jpg"');
    expect(out).toContain('href="/saints/archangel-michael#hymns"');
    expect(out).toContain(en["today.greet.hymns"]);
    expect(out).toContain('href="/prayers/morning"');
    // The hour's prayer, in the lead: Now and the minutes, its name, and the screen's one white Begin.
    expect(out).toContain(`<span>${en["prayers.timeline.now"]} · 8 min</span>`);
    expect(out).toContain(`>${en["today.prayNow.morningFallback"]}</p>`);
    expect(out).toMatch(/<a[^>]*data-pray-hour=""[^>]*href="\/prayers\/morning"|<a[^>]*href="\/prayers\/morning"[^>]*data-pray-hour=""/);
    expect(out).not.toContain(en["today.greetingMorning"]);
    expect(out).not.toMatch(/<h1\b/);
  });

  it("marks a great feast, and the fast it falls in", async () => {
    const out = await draw("orthodox", NOV_21);
    expect(out).toContain(`>Saturday, November 21 · ${en["today.greet.greatFeast"]}<`);
    expect(out).toContain(`>${en["calendar.fast.nativityWeekend.label"]}<`);
    expect(out).toContain("Entrance of the Most Holy Theotokos into the Temple");
    // The Theotokos has an akathist but no hymns of the feast in the library.
    expect(out).not.toContain(en["today.greet.hymns"]);
  });

  it("gives the reader who is learning the greeting, one line naming the day, and the way to it", async () => {
    const out = await draw("learning", NOV_8);
    expect(out).toContain(en["today.greetingMorning"]);
    expect(out).toContain(html(en["today.greet.feastLine"].replace("{name}", SYNAXIS)));
    expect(out).toContain('href="/calendar"');
    expect(out).toContain(en["today.greet.seeDay"]);
    expect(out).not.toContain(en["today.abide"]);
  });

  it("gives the reader new to the faith the greeting and a psalm for the hour, from the Psalter's own words", async () => {
    const out = await draw("new", NOV_8);
    expect(out).toContain(en["today.greetingMorning"]);
    expect(out).toContain("In the morning thou shalt hear my voice");
    expect(out).toContain("Psalm 5:3");
    expect(out).toContain('lang="en"');
    expect(out).not.toContain(SYNAXIS);
  });

  it("holds the Orthodox reader on a blank before the day is known, never a Good morning that turns into a feast", async () => {
    const out = await draw("orthodox", null);
    expect(out).not.toContain(en["today.greetingMorning"]);
    expect(out).toContain('aria-hidden="true"');
    // The reader new to the faith needs no day: greeting and verse at once.
    const fresh = await draw("new", null);
    expect(fresh).toContain(en["today.greetingMorning"]);
    expect(fresh).toContain("Psalm 5:3");
  });

  // Pascha's count left The Church today's rows for the date line (round 3
  // r3-21, the owner's pick A), as the Prayers day card writes it; from the Triodion alone since 2.1
  // (the fifty, 12, his yes of 2026-12-14: "keep it simplified, better on the eyes").
  it("ends every reader's date line with Pascha's count, from the Triodion", async () => {
    const orthodox = await draw("orthodox", new Date(Date.UTC(2026, 10, 13, 12)));
    // In November, 170 days out, no count: the fast alone under the saint.
    expect(orthodox).toContain(">Friday, November 13<");
    expect(orthodox).toContain(`>${en["calendar.fast.fridayFast.label"]}<`);
    expect(orthodox).not.toContain("until Pascha");
    expect(await draw("orthodox", NOV_8)).toContain(">No fast<");
    for (const type of ["learning", "new"] as const) {
      const out = await draw(type, NOV_8);
      expect(out, type).toContain(">Sunday, November 8<");
      expect(out, type).not.toContain("until Pascha");
    }
    // The Sunday of the Publican and the Pharisee, seventy days out, opens the count.
    const orthodoxTriodion = await draw("orthodox", new Date(Date.UTC(2027, 1, 21, 12)));
    expect(orthodoxTriodion).toContain("70 days until Pascha");
    expect(await draw("learning", new Date(Date.UTC(2027, 1, 20, 12)))).not.toContain("until Pascha");
    // On the day itself, and one day before it.
    expect(await draw("learning", new Date(Date.UTC(2027, 4, 2, 12)))).toContain(`Sunday, May 2 · ${en["prayers.paschaToday"]}`);
    expect(await draw("learning", new Date(Date.UTC(2027, 4, 1, 12)))).toContain("Saturday, May 1 · 1 day until Pascha");
  });

  it("says no count before the day is known", async () => {
    const out = await draw("new", null);
    expect(out).not.toContain("Pascha");
  });

  it("speaks the reader's language around the calendar's English names", async () => {
    live.type = "learning";
    live.today = NOV_21;
    const el = getMessages("el");
    const out = renderToString(
      createElement(MessagesProvider, { locale: "el", messages: el } as ProviderProps, createElement(GreetingHeader, { verses: await loadHourVerses() })),
    );
    expect(out).toContain(html(el["today.greet.greatFeastLine"].replace("{name}", "Entrance of the Most Holy Theotokos into the Temple")));
    expect(out).toContain(el["today.greet.seeDay"]);
  });

  // Rule of the fifteen screens (1.9): one white button on the screen, the lead's Begin.
  it("holds one white button, the hour's Begin, for every reader", async () => {
    for (const type of ["orthodox", "learning", "new"] as const) {
      for (const day of [NOV_8, NOV_21]) {
        const out = await draw(type, day);
        const white = out.match(/<a [^>]*class="[^"]*(?<![\w/-])bg-paper(?![\w/-])[^"]*"/g) ?? [];
        expect(white, `${type} ${day.toISOString()}`).toHaveLength(1);
        expect(white[0]).toContain('data-pray-hour=""');
        expect(white[0]).toContain("text-night");
      }
    }
  });
});

// The fifty, 11 (his yes of 2026-12-14): the star band said "Nativity Fast · day 30 of 40", the line
// under the saint "Nativity Fast, fish allowed" right under it, and The Church today's Fast said it a
// third time. The fast is said once, in The Fast, its fuller place (his rule of 2026-11-22).
describe("the fast said once under the Nativity star", () => {
  const drawWithStar = async (today: Date) => {
    live.type = "orthodox";
    live.today = today;
    const verses = await loadHourVerses();
    const star = createElement("span", { "data-star": "" });
    return renderToString(
      createElement(MessagesProvider, { locale: "en", messages: en } as ProviderProps, createElement(GreetingHeader, { verses, star })),
    );
  };

  it("leaves the fast to the star on the fast's days", async () => {
    const out = await drawWithStar(NOV_21);
    expect(out).toContain('data-star=""');
    expect(out).toContain("Entrance of the Most Holy Theotokos into the Temple");
    expect(out).not.toContain(en["calendar.fast.nativityWeekend.label"]);
  });

  it("keeps it under the saint on the other days", async () => {
    expect(await drawWithStar(NOV_8)).toContain(">No fast<");
  });

  it("and the star counts the fast's day without naming the fast", async () => {
    const { readFileSync } = await import("node:fs");
    const card = readFileSync("components/today/NativityStarCard.tsx", "utf8");
    expect(card).toContain('{t("plans.dayOf", { day: n, total: days.length })}');
    expect(card).not.toContain("today.nativityStar.eyebrow");
    expect(en["plans.dayOf"]).toBe("Day {day} of {total}");
  });
});

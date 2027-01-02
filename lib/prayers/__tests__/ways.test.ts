import fs from "node:fs";
import path from "node:path";

import { createElement, type ComponentProps, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { LessonListHere, LessonWayInHere } from "@/components/prayers/LessonsInReadersLanguage";
import { BeginThisHour, HoursList } from "@/components/prayers/ways/Hours";
import { WayHead } from "@/components/prayers/ways/WayHead";
import { LOCALES } from "@/lib/i18n/locales";
import { getMessages } from "@/lib/i18n";
import { hoursTimeline, litAt } from "@/lib/prayers/dayTimeline";
import { headIcon, lessonIcon, lessonIcons } from "@/lib/prayers/headIcon";
import { LESSONS, lessonsFor } from "@/lib/prayers/learning";
import { rowsOf } from "@/lib/prayers/lessonText";
import { buildSearchCorpus } from "@/lib/search/buildCorpus";

/**
 * The Hours and Learn to pray (2.1, N25): each opens on the drawing its card on Prayers wears, with its name, one quiet line
 * and its one button under it, and then its rows, each with an icon, what it is called and what it is about. What a reader
 * would notice: two Hours lit at once or none, a button that begins another Hour than the one that is lit, a button that
 * jumps into the page late, a lesson without its icon, or a word over a picture.
 */
vi.mock("react", async (real) => ({ ...(await real<object>()), useSyncExternalStore: (_: unknown, read: () => unknown) => read() }));
vi.mock("next/navigation", async (real) => ({ ...(await real<object>()), usePathname: () => "/prayers/hours/", useRouter: () => ({ push() {}, prefetch() {} }) }));

const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const en = getMessages("en");
const drawn = (page: ReactElement) => renderToString(createElement(MessagesProvider, { locale: "en", messages: en } as ComponentProps<typeof MessagesProvider>, page)).replace(/<!-- -->/g, "");
const kept = new Map<string, string>();

beforeAll(() => {
  const store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
  vi.stubGlobal("window", { localStorage: store, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true });
  vi.stubGlobal("localStorage", store);
  vi.useFakeTimers();
});
afterAll(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("the Hours", () => {
  const rows = (html: string) => html.split("<li ").slice(1);

  it("are five in the order of the day, each under its icon, with what it remembers in words", () => {
    vi.setSystemTime(new Date(2027, 0, 2, 9, 20));
    const five = rows(drawn(createElement(HoursList)));
    expect(five.map((li) => /data-way-row="([^"]+)"/.exec(li)![1])).toEqual(["first-hour", "third-hour", "sixth-hour", "ninth-hour", "compline"]);
    hoursTimeline().forEach((slot, i) => {
      expect(five[i]).toContain(`href="${slot.href}"`);
      expect(five[i]).toContain(`src="${headIcon(slot.id).src}"`);
      expect(five[i]).toContain(`data-carry="prayer:${slot.id}"`);
      expect(five[i]).toContain(en[`prayers.rule.${slot.id}.description`].replace(/'/g, "&#x27;"));
    });
  });

  it("light one alone at every hour of the day, and the button begins that one", () => {
    for (let h = 0; h < 24; h++) {
      vi.setSystemTime(new Date(2027, 0, 2, h, 20));
      const now = litAt(h).hour;
      const lit = rows(drawn(createElement(HoursList))).filter((li) => li.includes('aria-current="time"'));
      expect(lit.map((li) => /data-way-row="([^"]+)"/.exec(li)![1]), `${h}:20`).toEqual([now]);
      expect(lit[0]).toContain(en["prayers.hoursIndex.nowMark"]);
      const button = drawn(createElement(BeginThisHour));
      expect(button, `${h}:20`).toContain(`${en["today.prayNow.begin"]}: ${en[`prayers.rule.${now}.title`]}`);
      expect(button).toContain(`href="/prayers/hours/${now}`);
      expect(button).not.toContain("aria-hidden");
    }
  });

  // The Overseer's look at build 130: "around 6 AM" began small, and "None, the hour of the death of Christ" reads as the word none.
  it("begin their line of facts with a capital, and never by the West's own names", async () => {
    vi.setSystemTime(new Date(2027, 0, 2, 9, 20));
    const facts = rows(drawn(createElement(HoursList))).map((li) => /<small class="prayer-facts">([\s\S]*?)<\/small>/.exec(li)![1].replace(/<[^>]+>/g, " ").trim());
    expect(facts.map((f) => f[0])).toEqual(["A", "T", "A", "A", "A"]);
    expect(facts[1]).toMatch(/^This hour\s+around 9/);
    for (const { code } of LOCALES) {
      const words = getMessages(code);
      for (const key of ["prayers.hoursIndex.nowMark", "prayers.hoursIndex.around"]) {
        const first = words[key].replace("{time}", "9")[0];
        // A capital where the script has one; never Georgian's, which are empty boxes on many phones.
        expect(first, `${code} ${key}`).toBe(code === "ka" ? first.toLowerCase() : first.toUpperCase());
      }
      for (const { id } of hoursTimeline()) expect(words[`prayers.rule.${id}.description`], `${code} ${id}`).not.toMatch(/^(None|Sext|Terce|Prime|Die (Prim|Terz|Sext|Non)|Nona|Sexta|Tercia|Prima|Noa|Tércia)\b/);
    }
    // Still found by who types them.
    const found = await buildSearchCorpus();
    for (const [id, name] of [["first-hour", "Prime"], ["third-hour", "Terce"], ["sixth-hour", "Sext"], ["ninth-hour", "None"]]) expect(found.find((i) => i.id === `rule-${id}`)?.keywords, id).toContain(name);
  });

  it("keep the button's place until the clock is read, so that nothing under it moves", () => {
    const source = read("components/prayers/ways/Hours.tsx");
    expect(source).toContain("aria-hidden={slot ? undefined : true} tabIndex={slot ? undefined : -1}");
    expect(source).toContain("const { href, titleKey } = slot ?? slots[0];");
    expect(read("components/prayers/prayer-pages.css")).toMatch(/\.prayer-begin\[aria-hidden\] \{\s*visibility: hidden;/);
  });
});

describe("Learn to pray", () => {
  const lessons = rowsOf(lessonsFor("en"));

  it("has its lessons in order, each under an icon of its own subject, and none under another's", () => {
    expect(lessonIcons().map(([id]) => id).sort()).toEqual(LESSONS.map((l) => l.id).sort());
    const list = drawn(createElement(LessonListHere, { lessons }));
    const srcs = [...list.matchAll(/<img[^>]*src="([^"]+)"/g)].map((m) => m[1]);
    expect(srcs).toEqual(lessons.map((l) => lessonIcon(l.id).src));
    expect(new Set(srcs).size).toBe(lessons.length);
    for (const src of srcs) expect(fs.existsSync(path.join("public", src)), src).toBe(true);
    for (const l of lessons) expect(list).toContain(`href="/prayers/learning/${l.id}"`);
  });

  it("opens the first lesson, and then the next one not read, by its name", () => {
    expect(drawn(createElement(LessonWayInHere, { lessons }))).toContain(`href="/prayers/learning/${lessons[0].id}"`);
    expect(read("components/prayers/LessonList.tsx")).toContain('read.size === 0 ? t("prayers.learning.start") : t("prayers.learning.next", { title: next.title })');
  });

  it("ends a lesson in a place kept for it: the ring and its words never move the way on", () => {
    const end = read("components/prayers/LessonEnd.tsx");
    const css = read("components/prayers/ways/lesson.css");
    expect(end).toContain('<svg aria-hidden viewBox="0 0 56 56" className="lesson-ring">');
    expect(css).toMatch(/\.lesson-said \{\s*min-height: 1\.5em;/);
    // Drawn once the lesson is read, by the app's own switch for motion, and whole at once without it.
    expect(css).toMatch(/\[data-read\] \.lesson-ring > \* \{\s*stroke-dashoffset: 0;\s*opacity: 1;\s*\}/);
    for (const rule of css.match(/^.*\{\n transition:/gm) ?? []) expect(rule).toMatch(/^:where\(\[data-motion="full"\]\)/);
  });
});

describe("the head of a way", () => {
  it("lays no word on its drawing", () => {
    const head = drawn(createElement(WayHead, { id: "x", title: "The name", line: "One line", src: "/art/prayers/learn-wide.v1.webp" } as ComponentProps<typeof WayHead>, "The button"));
    const picture = /<div aria-hidden="true" data-carry-into="" class="prayer-drawing">([\s\S]*?)<\/div>/.exec(head)![1];
    expect(picture.replace(/<[^>]+>/g, "").trim()).toBe("");
    expect(head.indexOf("The name")).toBeGreaterThan(head.indexOf("prayer-drawing"));
  });

  it("says what begins with a colon, in words every language has", () => {
    for (const { code } of LOCALES) {
      const words = getMessages(code);
      for (const key of ["today.prayNow.begin", "prayers.prayAgain", "prayers.hoursIndex.nowMark", "prayers.hours.meta"]) expect(words[key], `${code} ${key}`).toBeTruthy();
      for (const { id } of hoursTimeline()) expect(words[`prayers.rule.${id}.description`], `${code} ${id}`).toBeTruthy();
    }
  });
});

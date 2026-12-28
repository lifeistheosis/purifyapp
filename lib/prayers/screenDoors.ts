/**
 * The doors to a prayer's own screen from another page (2.1, his note 83 of 2026-12-28: "the begin should automatically
 * lead you to the dedicated pop up to start the prayer rather then another "begin" screen").
 *
 * For each prayer's address: whose words, which name, and what stands under its head. A page of prayer says these for
 * itself (app/(app)/prayers/); the screen opened over Today or Prayers has no page, so it reads them here.
 * lib/prayers/__tests__/screenDoors.test.ts holds the two together: every page of prayer, and what it hands over.
 *
 * Light, and no words in it: Today asks it. The words are lib/prayers/library.ts, brought in later (screenOver.ts).
 */

import type { MyRulePart } from "@/lib/prayers/myRule";
import { getRuleMeta } from "@/lib/prayers/rules";
import { PRAYER_SCREEN } from "@/lib/prayers/screen";

/** An address a Begin leads to: the prayer's page, with its screen already up. */
export const BEGIN_HASH = "#begin";

export type PrayerDoor =
  /** A part of the reader's own rule, which says all of it itself (components/prayers/mine/MyRuleReader.tsx). */
  | { kind: "mine"; href: string; part: MyRulePart }
  | {
      kind: "rule" | "hour";
      href: string;
      /** The rule's id in the prayer book, or the Hour's name. */
      id: string;
      /** Its file, by which its modern English is found (lib/prayers/modern.ts). */
      file: string;
      titleKey: string;
      /** The name "Opened lately" keeps. */
      openedKey: string;
    };

const OPENED: Readonly<Record<string, string>> = {
  morning: "today.prayNow.morningFallback",
  evening: "today.prayNow.eveningFallback",
};

const bare = (href: string) => href.replace(/[?#].*$/, "").replace(/\/+$/, "");

/**
 * The prayer at an address, or null where the screen cannot open it from another page: an akathist, whose words only its own
 * page carries, and whatever is no prayer.
 */
export function doorAt(address: string): PrayerDoor | null {
  const href = bare(address);
  const mine = /^\/prayers\/personal\/(morning|evening)$/.exec(href);
  if (mine) return { kind: "mine", href, part: mine[1] as MyRulePart };
  const hour = /^\/prayers\/hours\/([a-z-]+)$/.exec(href);
  if (hour) {
    const titleKey = `prayers.rule.${hour[1]}.title`;
    return { kind: "hour", href, id: hour[1], file: `hours/${hour[1]}.json`, titleKey, openedKey: titleKey };
  }
  const rule = /^\/prayers\/([a-z-]+)$/.exec(href);
  const meta = rule ? getRuleMeta(rule[1]) : undefined;
  if (!meta?.file || meta.planned || meta.href !== href) return null;
  const titleKey = `prayers.rule.${meta.id}.title`;
  return { kind: "rule", href, id: meta.id, file: meta.file, titleKey, openedKey: OPENED[meta.id] ?? titleKey };
}

/** The prayer a door's address names inside its rule, if it names one. */
export function stepAt(address: string): string | undefined {
  return askedBy(/#.+$/.exec(address)?.[0] ?? "", (id) => id) ?? undefined;
}

/**
 * What a prayer page's # asks for, as the page opens: null for its beginning (#begin), a prayer's id for that prayer, undefined
 * for nothing the prayer knows. Three places lead to one prayer inside a page: Saved, the card that helps one learn by heart, and
 * a quote kept in the journal, which may name what stands inside the prayer. `stepOf` finds the prayer an id stands in.
 */
export function askedBy(hash: string, stepOf: (id: string) => string | undefined): string | null | undefined {
  if (hash === BEGIN_HASH) return null;
  let id = "";
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    // Not well formed: it names nothing.
  }
  return (id && stepOf(id)) || undefined;
}

/**
 * Where a Begin leads: the prayer's page with its screen up, at its beginning or at the prayer the address names. So a tap
 * on a page that has not woken, a long press, and a prayer the screen cannot open over another page meet no second Begin.
 */
export function beginHref(href: string): string {
  if (!PRAYER_SCREEN || href.includes("#") || !href.startsWith("/prayers/")) return href;
  return href + BEGIN_HASH;
}

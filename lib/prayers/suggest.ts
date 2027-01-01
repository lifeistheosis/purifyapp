// What to pray now: the hour's prayer by the one clock (./ruleForHour.ts),
// then what else fits this part of the day, the Church's season and a fast
// day, then always-fitting fallbacks so the Pray now row is never short.
// Pure; the caller supplies the hour and the day's context from the reader's
// own device (see components/prayers/PrayNow.tsx).
//
// Only real, seeded rules are ever suggested, never a planned one.

import { EVENING_FROM_HOUR, MIDDAY_FROM_HOUR, MORNING_FROM_HOUR, ruleIdForHour } from "@/lib/prayers/ruleForHour";
import { RULES, type RuleMeta, type Season, type TimeOfDay } from "@/lib/prayers/rules";

/**
 * Where evening hands over to night. Nine is the hour Compline is read
 * (lib/prayers/hours.ts), and from then Compline and the prayers before sleep
 * follow the Evening prayers in the row.
 *
 * It is the END of evening. Where evening STARTS is EVENING_FROM_HOUR, one
 * answer for every screen, so no second start belongs here.
 */
export const NIGHT_FROM_HOUR = 21;

/**
 * The five parts of the day, finer than the clock's three: they say which part
 * an Hour stands in (./dayTimeline.ts) and what is offered after the hour's
 * own prayer. Which prayer that is they never say: ruleIdForHour does.
 */
export function timeOfDayAt(d: Date): TimeOfDay {
  const h = d.getHours();
  if (h >= MORNING_FROM_HOUR && h < 7) return "waking";
  if (h >= 7 && h < MIDDAY_FROM_HOUR) return "morning";
  if (h >= MIDDAY_FROM_HOUR && h < EVENING_FROM_HOUR) return "midday";
  if (h >= EVENING_FROM_HOUR && h < NIGHT_FROM_HOUR) return "evening";
  return "night";
}

/** Always-fitting, in order, after the hour and the season have spoken. */
const FALLBACKS = ["jesus-prayer", "repentance", "creed", "protection", "compline"];

export function suggestRules({
  now,
  season,
  isFast,
  max = 4,
  exclude = new Set<string>(),
}: {
  /** The reader's own clock. */
  now: Date;
  season: Season;
  isFast: boolean;
  max?: number;
  exclude?: ReadonlySet<string>;
}): RuleMeta[] {
  const chosen: RuleMeta[] = [];
  const seen = new Set<string>(exclude);
  const add = (r: RuleMeta | undefined) => {
    if (!r || r.planned || seen.has(r.id) || chosen.length >= max) return;
    seen.add(r.id);
    chosen.push(r);
  };
  const byId = (id: string) => RULES.find((r) => r.id === id);

  // 1) The hour's prayer, the one every other screen names; then what else belongs to this part of the day.
  const tod = timeOfDayAt(now);
  add(byId(ruleIdForHour(now.getHours())));
  add(RULES.find((r) => r.timeOfDay === tod && !r.planned));
  if (tod === "night") add(byId("before-sleep"));

  // 2) Season and fast.
  if (season === "lent") add(byId("lent-ephrem"));
  if (season === "pascha") add(byId("pascha"));
  if (isFast) add(RULES.find((r) => r.fastRelated && !r.planned));

  // 3) Always fitting.
  for (const id of FALLBACKS) add(byId(id));
  return chosen;
}

/**
 * The one clock for the day's prayers (his yes of 2027-01-01): the Morning prayers from four, the Midday prayers from
 * eleven, the Evening prayers from five in the afternoon and through the night until four.
 *
 * One answer for every screen that says what to pray now: Today's first screen and the script before it, the apps' rows,
 * Prayers, the day's list, the streak's Pray, the widgets on both phones. Until then each kept a part of the answer: at
 * noon Today said Morning and Prayers said Midday, at six in the morning Prayers said Upon waking, at ten in the evening
 * Small Compline. A screen that needs the hour's prayer asks here; it does not write a number again.
 *
 * A rule of the reader's own stands before all three (lib/prayers/myRule.ts, by halfOf below).
 *
 * Deliberately NOT aligned with useDailyRhythm's hour<12 split, which is answering a different question (which rule to
 * file a mark under). Nor with the Hours (lib/prayers/hourNow.ts, currentHourSlug), which are the Church's own, and turn
 * with it only at four: until then it is still Compline.
 *
 * lib/prayers/__tests__/oneClock.test.ts asks every screen for every hour, and the widgets' Java and Swift for their
 * numbers. lib/prayers/__tests__/ruleForHour.test.ts reads the files that decide a part of the day, and fails when one
 * compares the clock against a late hour of its own, or moves this one by an offset. It reads text, so it is a net and
 * not a proof: what it cannot see is written above its source guard.
 */
export const MORNING_FROM_HOUR = 4;
export const MIDDAY_FROM_HOUR = 11;
export const EVENING_FROM_HOUR = 17;

export type HourRuleId = "morning" | "midday" | "evening";

/** The three, in the order of the day. */
export const HOUR_RULES: readonly HourRuleId[] = ["morning", "midday", "evening"];

export function ruleIdForHour(hour: number): HourRuleId {
  if (hour >= EVENING_FROM_HOUR || hour < MORNING_FROM_HOUR) return "evening";
  return hour < MIDDAY_FROM_HOUR ? "morning" : "midday";
}

/**
 * The half of a reader's own rule that stands at those hours. It has a morning and an evening and no midday, so its
 * morning stands until the evening: whoever made a rule of their own is called to it at noon too.
 */
export function halfOf(rule: HourRuleId): "morning" | "evening" {
  return rule === "evening" ? "evening" : "morning";
}

/** What the greeting calls the hour. It turns to evening and to morning with the prayers, and to afternoon at noon. */
export type GreetingPart = "morning" | "afternoon" | "evening";

export function greetingPartAt(hour: number): GreetingPart {
  if (ruleIdForHour(hour) === "evening") return "evening";
  return hour < 12 ? "morning" : "afternoon";
}

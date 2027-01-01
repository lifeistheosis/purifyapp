// Where a prayer of the day opens on this device, for the doors that stand outside the screens of prayer: the streak's
// Pray, a widget's tap, a reminder in the bell and a reminder's tap. Each opens what Begin on Today would
// (./hourPrayer.ts): the reader's own rule where they have that half, else the day's prayer.

import { prayerFor } from "@/lib/prayers/hourPrayer";
import { HOUR_RULES, type HourRuleId } from "@/lib/prayers/ruleForHour";
import { getRuleMeta } from "@/lib/prayers/rules";
import { readMyRule } from "@/lib/prayers/useMyRule";

export const prayerDoor = (ruleId: HourRuleId): string => prayerFor(ruleId, readMyRule()).href;

/**
 * Where a tapped reminder leads. It opens the prayer it names whatever the clock says, since the reader set its hour
 * (lib/push/times.ts). Any address that names none of the three stays as it is.
 */
export function reminderDoor(address: string): string {
  const named = HOUR_RULES.find((id) => getRuleMeta(id)?.href === address);
  return named ? prayerDoor(named) : address;
}

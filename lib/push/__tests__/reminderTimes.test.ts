import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  BOTH_OFF,
  EVENING_DEFAULT,
  MORNING_DEFAULT,
  TIME_STEP_MINUTES,
  anyReminder,
  isReminderTime,
  reminderChange,
  shownTimes,
  stepTime,
  timeChange,
} from "../times";
import { STEP_MINUTES } from "../schedule";

/**
 * The account screen's prayer reminder times (components/profile/PushOptIn.tsx).
 *
 * Until 2026-10-30 the screen showed 07:00 and 21:00 after every reload,
 * whatever the reader had saved, because it never asked for the saved times;
 * and leaving either field saved both, the other as it was shown. So a reader
 * who moved their evening had their morning put back to 07:00, on the server
 * and, on a phone, in the copy the phone sends at every launch. Found while
 * building the onboarding's reminders moment, before a reader reported it.
 */

const ROOT = path.resolve(__dirname, "..", "..", "..");
const saved = { morning: "06:15", evening: "22:30" };

describe("what leaving a time field saves", () => {
  it("saves the time that changed, and not the other", () => {
    expect(timeChange(saved, "evening", "23:00")).toEqual({ evening: "23:00" });
    expect(timeChange(saved, "morning", "05:40")).toEqual({ morning: "05:40" });
  });

  it("keeps the server's ten-minute step: a time inside one is saved as its start", () => {
    // The server sends one ten-minute step a run (lib/push/schedule.ts); the
    // field says when the reminder comes, not a minute it never keeps.
    expect(timeChange(saved, "morning", "05:45")).toEqual({ morning: "05:40" });
    expect(timeChange(saved, "evening", "23:59")).toEqual({ evening: "23:50" });
    // Inside the saved time's own step: nothing changes.
    expect(timeChange(saved, "morning", "06:19")).toBeNull();
    expect(stepTime("07:45")).toBe("07:40");
    expect(stepTime("07:00")).toBe("07:00");
    expect(stepTime("7pm")).toBeNull();
    // The field and the server keep the same step.
    expect(TIME_STEP_MINUTES).toBe(STEP_MINUTES);
  });

  it("saves nothing when the field is left as it was", () => {
    expect(timeChange(saved, "morning", "06:15")).toBeNull();
    expect(timeChange(saved, "evening", "22:30")).toBeNull();
  });

  it("saves nothing for a field that does not hold a time", () => {
    // A cleared field gives "", and the route refuses anything but HH:MM.
    expect(timeChange(saved, "morning", "")).toBeNull();
    expect(timeChange(saved, "evening", "7pm")).toBeNull();
    expect(timeChange(saved, "evening", "24:00")).toBeNull();
  });
});

describe("what the screen shows", () => {
  it("shows what waits to be sent over what is saved, one time at a time", () => {
    expect(shownTimes({ evening: "23:00" }, saved)).toEqual({ morning: "06:15", evening: "23:00" });
    expect(shownTimes(null, saved)).toEqual(saved);
  });

  it("falls back to the defaults only where nothing is known", () => {
    expect(shownTimes()).toEqual({ morning: MORNING_DEFAULT, evening: EVENING_DEFAULT });
    expect(shownTimes(null, { evening: "22:30" })).toEqual({ morning: MORNING_DEFAULT, evening: "22:30" });
  });

  it("shows a prayer turned off as off, never at its default", () => {
    expect(shownTimes({ evening: null }, saved)).toEqual({ morning: "06:15", evening: null });
    expect(shownTimes(null, { morning: null, evening: "22:30" })).toEqual({ morning: null, evening: "22:30" });
    expect(anyReminder({ morning: null, evening: "22:30" })).toBe(true);
    expect(anyReminder(BOTH_OFF)).toBe(false);
  });

  it("passes on no broken time from a stored copy or a row, and a prayer turned off as it is", () => {
    expect(reminderChange({ morning: "06:15", evening: null })).toEqual({ morning: "06:15", evening: null });
    expect(reminderChange({ morning: "", evening: 2130 })).toEqual({});
    expect(reminderChange(null)).toEqual({});
    expect(isReminderTime("21:30")).toBe(true);
    expect(isReminderTime("21:30:00")).toBe(false);
  });
});

describe("the account screen", () => {
  const src = fs.readFileSync(path.join(ROOT, "components/profile/PushOptIn.tsx"), "utf8");
  const tile = fs.readFileSync(path.join(ROOT, "components/notifications/PrayerTile.tsx"), "utf8");

  it("draws each prayer at its saved time, read before it is shown, down to its step", () => {
    expect(src).toMatch(/\{ kind: "subscribed", times: await reminderTimes\(\) \};/);
    // From what is so, or meanwhile from what was last read here (build 105 note 1). The field stands in the tile while
    // its prayer is on, and waits with its switch.
    expect(src).toContain('const at = view.kind === "subscribed" ? view.times[which] : null;');
    expect(src).toContain("time={stepTime(time) ?? time}");
    expect(src).toContain('{tile("morning", ');
    expect(src).toContain('{tile("evening", ');
    expect(tile.match(/type="time"/g)).toHaveLength(1);
    expect(tile).toContain("defaultValue={time}");
    expect(tile).toContain("disabled={waiting}");
    expect(tile).toContain("step={TIME_STEP_MINUTES * 60}");
  });

  it("never stands a default in for a saved time", () => {
    // With a prayer off it is the time it had here, or its default, and no field is drawn (lib/push/useTimesBefore.ts).
    expect(src).toContain("const time = at ?? before[which];");
    expect(src).not.toMatch(/"(07:00|21:00)"|_DEFAULT/);
    expect(src).not.toMatch(/morningTime:\s*null|eveningTime:\s*null/);
  });

  it("saves from each field that field's time only, and not before it is a time", () => {
    expect(tile).toContain("onBlur={(e) => void save(e.currentTarget)}");
    expect(tile).toMatch(/const chosen = stepTime\(f\.value\);\s*if \(chosen && chosen !== time\) \{\s*f\.value = chosen;\s*await onTime\(chosen\);/);
    expect(src).toContain("onTime={(next) => saveTime(which, next)}");
    expect(src).toMatch(/const change = timeChange\(state\.times, which, time\);\s*if \(!change\) return;/);
    expect(src).toContain("await updateReminderTimes(change)");
  });
});

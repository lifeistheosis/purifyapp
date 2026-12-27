// A new reader's first steps (2.1; his note 26): which steps, who meets them, and what a device keeps of where it stands.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fraction } from "@/lib/ab/assign";
import { trackEventSchema } from "@/lib/security/schemas";

import { OTHER } from "../clergy";
import { FIRST_STEPS_COUNT_VERSION, eventBody } from "../counting";
import { countedStep, firstSteps, meetsFirstSteps, parseFirstMark, parseSeen, questionOf, readFirstMark, stepBefore, writeFirstMark, type FirstStep } from "../firstSteps";
import { FIRST_STEPS_CHURCH, FIRST_STEPS_SHARE } from "../flags";
import { markOnboarded } from "../state";

const plain = { church: false, clergy: false, role: null, country: null } as const;
const NEW: FirstStep[] = ["prayer", "finish", "account", "background", "church", "intent", "week"];

describe("the steps", () => {
  it("begin with the prayer, and the account comes after it", () => {
    expect(firstSteps({ ...plain, startAt: "welcome" })).toEqual(NEW);
    expect(firstSteps({ ...plain, startAt: "welcome", church: true })).toEqual(["today", ...NEW]);
  });

  it("open on the church in the apps alone: on the website it is what they tapped", () => {
    expect(FIRST_STEPS_CHURCH).toEqual({ website: false, apps: true });
  });

  it("ask nothing twice of someone who came with an account, or to make one", () => {
    expect(firstSteps({ ...plain, startAt: "account" })).toEqual(["account", "background", "church", "intent", "week"]);
    expect(firstSteps({ ...plain, startAt: "level" })).toEqual(["background", "church", "intent", "week"]);
  });

  it("take a priest or a deacon through their own screens, and a layman past them", () => {
    const of = (role: "priest" | "layman" | null, country: string | null) => firstSteps({ ...plain, startAt: "level", clergy: true, role, country });
    expect(of(null, null)).toEqual(["background", "church", "role", "intent", "week"]);
    expect(of("layman", null)).toEqual(["background", "church", "role", "intent", "week"]);
    const priest = of("priest", "US");
    expect(priest.slice(0, 4)).toEqual(["background", "church", "role", "clergyWhere"]);
    expect(priest).toContain("clergyJurisdiction");
    expect(priest.slice(-2)).toEqual(["intent", "week"]);
    expect(OTHER).toBeTruthy();
  });

  it("are three questions on the line at the top, whatever stands between", () => {
    expect(NEW.map(questionOf)).toEqual([null, null, null, 1, 2, 3, null]);
    expect(questionOf("role")).toBe(2);
    expect(questionOf("clergyParish")).toBe(2);
  });

  it("go back one at a time, past the finish, and past an account that is made", () => {
    const back = (signedIn: boolean) => NEW.map((s) => stepBefore(NEW, s, signedIn));
    expect(back(false)).toEqual([null, "prayer", "prayer", "account", "background", "church", "intent"]);
    expect(back(true)[3]).toBe("prayer");
  });
});

describe("the counts", () => {
  it("are taken by the server, each screen by a name on its closed list, under their own version", () => {
    for (const step of [...NEW, "today", "role"] as FirstStep[]) {
      const body = eventBody({ name: "onboarding_step", props: { route: "new", step: countedStep(step) } }, { v: FIRST_STEPS_COUNT_VERSION, platform: "web" });
      expect(trackEventSchema.safeParse(JSON.parse(body)).success, step).toBe(true);
    }
  });

  it("never say who is a priest or a deacon", () => {
    for (const step of ["clergyWhere", "clergyJurisdiction", "clergyParish"] as const) expect(countedStep(step)).toBeNull();
  });
});

describe("who meets them", () => {
  const kept = new Map<string, string>();
  const local = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k), key: (i: number) => [...kept.keys()][i] ?? null, get length() { return kept.size; } };
  const seeded = (inside: boolean) => {
    let n = 0;
    while (fraction(`d${n}`, "first-steps") < 0.5 !== inside) n++;
    kept.set("purify:ab.seed", `d${n}`);
  };
  beforeEach(() => {
    kept.clear();
    vi.stubGlobal("window", Object.assign(new EventTarget(), { localStorage: local, sessionStorage: local }));
    vi.stubGlobal("localStorage", local);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("is a part of new readers first, by one line", () => {
    expect(FIRST_STEPS_SHARE).toBeGreaterThan(0);
    expect(FIRST_STEPS_SHARE).toBeLessThan(1);
  });

  it("is everyone at 1, nobody at 0, and the device's own draw between", () => {
    for (const inside of [true, false]) {
      seeded(inside);
      expect(meetsFirstSteps("welcome", false, 1)).toBe(true);
      expect(meetsFirstSteps("welcome", false, 0.5)).toBe(inside);
      expect(meetsFirstSteps("welcome", false, 0)).toBe(false);
    }
  });

  it("draws about the part it says, and a device in a small part is in every larger one", () => {
    const draws = Array.from({ length: 4000 }, (_, i) => fraction(`device-${i}`, "first-steps"));
    expect(draws.filter((d) => d < 0.5).length / draws.length).toBeCloseTo(0.5, 1);
    seeded(true);
    expect([0.5, 0.6, 0.9, 1].every((share) => meetsFirstSteps("welcome", false, share))).toBe(true);
  });

  it("is never a reader who has been here: back, midway, or finished", () => {
    seeded(true);
    expect(meetsFirstSteps("returning", false, 1)).toBe(false);
    expect(meetsFirstSteps("reminders", true, 1)).toBe(false);
    expect(meetsFirstSteps("level", true, 1)).toBe(false);
    markOnboarded();
    expect(meetsFirstSteps("welcome", false, 1)).toBe(false);
  });

  it("is whoever stands in them already, until they are closed to everyone", () => {
    seeded(false);
    writeFirstMark({ at: "church", from: "welcome", route: "new", seen: ["prayer"] });
    expect(meetsFirstSteps("level", true, 0.1)).toBe(true);
    expect(meetsFirstSteps("level", true, 0)).toBe(false);
  });

  it("keeps where they stand, and forgets it once they have been through", () => {
    writeFirstMark({ at: "church", from: "welcome", route: "new", seen: ["prayer", "church"] });
    expect(readFirstMark()).toEqual({ at: "church", from: "welcome", route: "new", seen: ["prayer", "church"] });
    markOnboarded();
    expect(readFirstMark()).toBeNull();
    for (const bad of ["", "{", '{"at":"elsewhere","from":"welcome","route":"new"}', '{"at":"church","from":"returning","route":"new"}', '{"at":"church","from":"welcome","route":"side"}']) expect(parseFirstMark(bad)).toBeNull();
    expect(parseFirstMark('{"at":"church","from":"welcome","route":"new","seen":["prayer","elsewhere"]}')?.seen).toEqual(["prayer"]);
  });
});

describe("all the way back to the front page", () => {
  it("stands on no step, and what was seen stays seen, so one reader is never counted as two", () => {
    const left = JSON.stringify({ seen: ["prayer", "account", "elsewhere"] });
    expect(parseFirstMark(left)).toBeNull();
    expect(parseSeen(left)).toEqual(["prayer", "account"]);
    expect(parseSeen(JSON.stringify({ at: "church", from: "welcome", route: "new", seen: ["church"] }))).toEqual(["church"]);
    for (const raw of [null, "", "{", "[]", '{"seen":3}']) expect(parseSeen(raw)).toEqual([]);
  });
});

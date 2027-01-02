import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { publicCampaign, type PublicCampaign } from "../model";

/**
 * What Pray together last heard, kept while the app is open so that its pages come whole (2.1, N46). Some of it is one
 * reader's alone: what they asked and nobody has read yet, and what their circles keep to themselves. What would go wrong if
 * this broke: on a phone two people use, one is shown what was the other's; or a request its asker took down stands there
 * again.
 */

type Ask = "board" | "circles" | "mine" | "one";
const state = vi.hoisted(() => ({
  who: null as string | null,
  /** What was asked of the server, in order. */
  asked: [] as string[],
  /** What it says; what it has not said yet is waited for. */
  says: {} as Record<string, unknown>,
  waiting: [] as { ask: string; done: (said: unknown) => void }[],
  taps: new Map<string, (search: string) => void>(),
}));

vi.mock("../client", () => {
  const ask = (name: string) => () => {
    state.asked.push(name);
    return name in state.says ? Promise.resolve(state.says[name]) : new Promise((done) => state.waiting.push({ ask: name, done }));
  };
  return { fetchBoard: ask("board"), fetchCircles: ask("circles"), fetchMine: ask("mine"), fetchCampaign: ask("one") };
});
vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => (state.who ? { id: state.who } : null) }));
vi.mock("@/lib/nav/askAhead", () => ({ askAtTheTap: (path: string, ask: (search: string) => void) => state.taps.set(path, ask) }));

import { askForBoard, askForCampaign, dropCampaign, forgetAnswers, keptBoard, keptCampaign, noteCampaign, readBoard, readMine, takeBoard, takeCampaign } from "../answers";

const ANNA = "reader-anna";
const BASIL = "reader-basil";
const one = (id: string, over: object = {}): PublicCampaign =>
  ({ ...publicCampaign({ id, title: `For ${id}`, subject_name: id, intention: "healing", for_whom: "living", status: "active", days: 7, created_at: "2027-01-01T10:00:00.000Z" }), ...over });

/** Everything the server holds for whoever asks now. */
function serverHas({ board = [], circles = [], started = [] }: Partial<Record<"board" | "circles" | "started", PublicCampaign[]>>) {
  state.says = { board: { state: "ok", campaigns: board }, circles: { circles: [], campaigns: circles }, mine: { state: "ok", signedIn: true, started, carried: [] } };
}
/** The server says at last what was asked of it a while ago. */
async function said(ask: Ask, answer: unknown) {
  const at = state.waiting.findIndex((w) => w.ask === ask);
  state.waiting.splice(at, 1)[0].done(answer);
  await vi.advanceTimersByTimeAsync(0);
}
const times = (ask: Ask) => state.asked.filter((a) => a === ask).length;
const ids = (who: string | null) => {
  const kept = keptBoard(who);
  return kept && { board: kept.board.map((c) => c.id), circles: kept.circles.map((c) => c.id), started: kept.started.map((c) => c.id) };
};

beforeEach(() => {
  forgetAnswers();
  Object.assign(state, { who: ANNA, asked: [], says: {}, waiting: [] });
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
});
afterEach(() => vi.useRealTimers());

describe("one reader's alone", () => {
  it("is given back to the reader it was read for, and to nobody else, signed in or out", async () => {
    serverHas({ board: [one("maria")], circles: [one("of-the-circle")], started: [one("waiting", { status: "held" })] });
    await readBoard(ANNA).whole;
    noteCampaign(one("opened"), ANNA);
    expect(ids(ANNA)).toEqual({ board: ["maria"], circles: ["of-the-circle"], started: ["waiting"] });
    for (const id of ["maria", "of-the-circle", "waiting", "opened"]) {
      expect(keptCampaign(id, ANNA)?.id).toBe(id);
      for (const who of [BASIL, null]) expect(keptCampaign(id, who), `${id} for ${who}`).toBeNull();
    }
    for (const who of [BASIL, null]) expect(keptBoard(who)).toBeNull();
  });

  it("is not handed on by a tap either: another reader's opening asks for itself", async () => {
    serverHas({ board: [one("maria")] });
    state.says.one = { state: "ok", campaign: one("maria") };
    askForBoard();
    void askForCampaign("maria");
    state.who = BASIL;
    void takeBoard(BASIL);
    void takeCampaign("maria");
    expect([times("board"), times("one")]).toEqual([2, 2]);
  });

  it("is not asked for when nobody is signed in", async () => {
    serverHas({ board: [one("maria")] });
    expect(await readBoard(null).whole).toMatchObject({ state: "ok", circles: [], started: [] });
    expect(state.asked).toEqual(["board"]);
  });
});

describe("one that is gone", () => {
  const everywhere = { board: [one("gone"), one("maria")], circles: [one("gone")], started: [one("gone")] };

  it("is gone from every list and from its own page at once", async () => {
    serverHas(everywhere);
    await readBoard(ANNA).whole;
    noteCampaign(one("gone"), ANNA);
    dropCampaign("gone");
    expect(ids(ANNA)).toEqual({ board: ["maria"], circles: [], started: [] });
    expect(keptCampaign("gone", ANNA)).toBeNull();
  });

  it("does not come back with an answer that was on its way as it went", async () => {
    serverHas(everywhere);
    await readBoard(ANNA).whole;
    const { says } = state;
    state.says = {};
    const read = readBoard(ANNA).whole;
    dropCampaign("gone");
    for (const ask of ["board", "circles", "mine"] as const) await said(ask, says[ask]);
    await read;
    expect(ids(ANNA)).toEqual({ board: ["maria"], circles: [], started: [] });
    expect(keptCampaign("gone", ANNA)).toBeNull();
  });
});

describe("the read itself", () => {
  it("is asked once by the tap, taken once by the opening, and asked anew when the opening never came", async () => {
    serverHas({ board: [one("maria")] });
    askForBoard();
    askForBoard();
    expect(await takeBoard(ANNA).whole).toMatchObject({ state: "ok" });
    expect(times("board")).toBe(1);
    void takeBoard(ANNA);
    expect(times("board")).toBe(2);
    askForBoard();
    await vi.advanceTimersByTimeAsync(10_000);
    void takeBoard(ANNA);
    expect(times("board")).toBe(4);
  });

  it("is drawn with what has come when the reader's own are late, and whole once they are here", async () => {
    const first = vi.fn();
    const whole = vi.fn();
    const read = readBoard(ANNA);
    void read.first.then(first);
    void read.whole.then(whole);
    await said("board", { state: "ok", campaigns: [one("maria")] });
    await vi.advanceTimersByTimeAsync(1_100);
    expect(first).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(200);
    expect(first).toHaveBeenCalledWith(expect.objectContaining({ state: "ok", started: [] }));
    expect(whole).not.toHaveBeenCalled();
    await said("circles", { circles: [], campaigns: [] });
    await said("mine", { state: "ok", signedIn: true, started: [one("own")], carried: [] });
    expect(whole).toHaveBeenCalledWith(expect.objectContaining({ started: [expect.objectContaining({ id: "own" })] }));
  });

  it("leaves the reader's own and their circles' where they stood while the new answer is late, so that no row goes and comes back", async () => {
    serverHas({ board: [one("maria")], circles: [one("of-the-circle")], started: [one("own")] });
    await readBoard(ANNA).whole;
    state.says = { board: { state: "ok", campaigns: [one("maria")] } };
    const first = vi.fn();
    void readBoard(ANNA).first.then(first);
    await vi.advanceTimersByTimeAsync(1_300);
    const [{ circles, started }] = first.mock.calls[0];
    expect([circles, started].map((list: PublicCampaign[]) => list.map((c) => c.id))).toEqual([["of-the-circle"], ["own"]]);
  });

  it("takes nothing away that it could not read", async () => {
    serverHas({ board: [one("maria")], started: [one("own")] });
    await readBoard(ANNA).whole;
    state.says.mine = { state: "error" };
    expect(await readBoard(ANNA).whole).toMatchObject({ started: [expect.objectContaining({ id: "own" })] });
    // Nor of their circles: a list that came, and was empty, is another thing than one that did not come.
    serverHas({ board: [one("maria")], circles: [one("of-the-circle")], started: [one("own")] });
    await readBoard(ANNA).whole;
    state.says.circles = { circles: [], campaigns: [], failed: true };
    expect(await readBoard(ANNA).whole).toMatchObject({ circles: [expect.objectContaining({ id: "of-the-circle" })] });
    state.says.circles = { circles: [], campaigns: [] };
    expect(await readBoard(ANNA).whole).toMatchObject({ circles: [] });
    // Not read, and not open for this reader, are one to the board: it says that it could not load them, never that nobody asks.
    for (const none of ["error", "closed"]) {
      state.says.board = { state: none };
      expect(await readBoard(ANNA).whole).toEqual({ state: "error" });
      expect(ids(ANNA)).toEqual({ board: ["maria"], circles: [], started: ["own"] });
    }
  });

  it("gives a page what was last changed on it, until the lists are read again", async () => {
    serverHas({ board: [one("maria", { details: "before" })] });
    await readBoard(ANNA).whole;
    noteCampaign(one("maria", { details: "after" }), ANNA);
    expect(keptCampaign("maria", ANNA)?.details).toBe("after");
    serverHas({ board: [one("maria", { details: "after that" })] });
    await readBoard(ANNA).whole;
    expect(keptCampaign("maria", ANNA)?.details).toBe("after that");
  });

  it("gives the reader's own to whoever else wants them a moment later, and asks anew after that, or for another reader", async () => {
    serverHas({ board: [], started: [one("own")] });
    void readBoard(ANNA);
    expect(await readMine()).toMatchObject({ started: [expect.objectContaining({ id: "own" })] });
    expect(times("mine")).toBe(1);
    state.who = BASIL;
    void readMine();
    expect(times("mine")).toBe(2);
    state.who = ANNA;
    await vi.advanceTimersByTimeAsync(10_000);
    void readMine();
    expect(times("mine")).toBe(3);
  });

  it("is asked as the finger lands on a way to these pages, and for one page only by its number", () => {
    expect([...state.taps.keys()].sort()).toEqual(["/campaigns", "/campaigns/detail", "/campaigns/mine"]);
    state.taps.get("/campaigns/detail")!("");
    expect(state.asked).toEqual([]);
    state.taps.get("/campaigns/detail")!("?id=maria");
    state.taps.get("/campaigns")!("");
    expect([...state.asked].sort()).toEqual(["board", "circles", "mine", "one"]);
  });
});

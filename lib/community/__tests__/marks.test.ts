// One truth for a like and a candle, wherever the same post is drawn: its card in the feed, and its own page
// (../marks.ts). What a reader would notice if this broke: a heart given on the post's page that is not in its card on
// the way back, a heart that flickers as they tap, or one that stays lit though it was never saved.

import { createElement, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { forgetMarks, useLike, useResponses, type ResponseRead } from "../marks";
import type { ReactionState } from "../reactions";
import { RESPONSE_KINDS } from "../responses";
import { uuid } from "./drawn";
import { closePage, here, openPage, put, settle, tap } from "./standIn";

const POST = uuid(1);

/** What was sent, in turn, each waiting for the test to answer it. */
let out: { sent: Record<string, unknown>; answer: (body: object, status?: number) => Promise<void> }[] = [];
let failures = 0;
const failed = () => void (failures += 1);

beforeEach(() => {
  out = [];
  failures = 0;
  openPage("/community/");
  vi.stubGlobal(
    "fetch",
    (_: string, init: { body: string }) =>
      new Promise<Response>((resolve) => {
        const answer = async (body: object, status = 200) => {
          resolve(new Response(JSON.stringify(body), { status }));
          await settle();
        };
        out.push({ sent: JSON.parse(init.body), answer });
      }),
  );
});
afterEach(async () => {
  await closePage();
  forgetMarks();
});

/** The same post's like as its card and its page draw it, another post's, and a feed that can be read again. */
function Hearts({ mine = null as ReactionState }) {
  const [like, read] = useState(3);
  const [page, leave] = useState(true);
  return createElement(
    "div",
    null,
    createElement(Heart, { id: "card", post: POST, mine, like }),
    page ? createElement(Heart, { id: "page", post: POST, mine, like }) : null,
    createElement(Heart, { id: "other", post: uuid(2), mine, like }),
    createElement("button", { id: "read", onClick: () => read(9) }),
    createElement("button", { id: "leave", onClick: () => leave(false) }),
  );
}
function Heart({ id, post, mine, like }: { id: string; post: string; mine: ReactionState; like: number }) {
  const { shown, press } = useLike({ postId: post }, { mine, counts: { like, dislike: 0 } }, failed);
  return createElement("button", { id, onClick: () => press(1) }, `${shown.mine === 1 ? "lit" : "quiet"} ${shown.counts.like}`);
}
const at = (id: string) => here.page.querySelector(`#${id}`);
const shows = (...ids: string[]) => ids.map((id) => at(id)?.textContent);

describe("a like", () => {
  it("is so wherever the post is drawn, at the tap, and on no other post", async () => {
    await put(createElement(Hearts));
    await tap(at("page"));
    expect(shows("card", "page", "other")).toEqual(["lit 4", "lit 4", "quiet 3"]);
    expect(out.map((o) => o.sent)).toEqual([{ postId: POST, target: 1 }]);
  });

  it("is sent one at a time, and the last word is what the server holds in the end", async () => {
    await put(createElement(Hearts));
    await tap(at("page"));
    await tap(at("page"));
    // Taken back while the first is out: shown at once, and carried by the next.
    expect([shows("card", "page"), out.length]).toEqual([["quiet 3", "quiet 3"], 1]);
    await out[0].answer({ mine: 1, likeCount: 4, dislikeCount: 0 });
    expect(shows("card", "page")).toEqual(["quiet 3", "quiet 3"]);
    expect(out[1].sent).toEqual({ postId: POST, target: 0 });
    await out[1].answer({ mine: null, likeCount: 3, dislikeCount: 0 });
    expect([shows("card", "page"), out.length, failures]).toEqual([["quiet 3", "quiet 3"], 2, 0]);
  });

  it("is saved though the page it was given on is gone, and its card says what the server said", async () => {
    await put(createElement(Hearts));
    await tap(at("page"));
    await tap(at("leave"));
    await out[0].answer({ mine: 1, likeCount: 6, dislikeCount: 0 });
    expect(shows("card", "page")).toEqual(["lit 6", undefined]);
  });

  it("is put back as it was when it could not be saved, and that is said, once", async () => {
    await put(createElement(Hearts));
    await tap(at("page"));
    await out[0].answer({ error: "no" }, 401);
    expect([shows("card", "page"), failures]).toEqual([["quiet 3", "quiet 3"], 1]);
  });

  it("is not put out by a read that lands while it is saved, and gives way to the next one after", async () => {
    await put(createElement(Hearts));
    await tap(at("page"));
    await tap(at("read"));
    expect(shows("card")).toEqual(["lit 4"]);
    await out[0].answer({ mine: 1, likeCount: 10, dislikeCount: 0 });
    expect(shows("card", "other")).toEqual(["lit 10", "quiet 9"]);
  });
});

/** The same post's candle in two places, by which of the three are lit. */
function Candles({ read }: { read: ResponseRead }) {
  return createElement("div", null, createElement(Candle, { id: "card", read }), createElement(Candle, { id: "page", read }));
}
function Candle({ id, read }: { id: string; read: ResponseRead }) {
  const { shown, press } = useResponses({ postId: POST }, read, failed);
  return createElement("div", { id }, ...RESPONSE_KINDS.map((k) => createElement("button", { key: k, "data-kind": k, onClick: () => press(k) }, shown.mine.includes(k) ? `${k} ` : "")));
}
const choose = (kind: string) => tap(at("page")!.querySelector(`[data-kind="${kind}"]`));
const counts = { amen: 0, praying: 0, glory: 0 };

describe("a candle", () => {
  it("is lit wherever the post is drawn, each of the three sent in its turn", async () => {
    await put(createElement(Candles, { read: { counts, mine: [] } }));
    await choose("amen");
    await choose("glory");
    expect(shows("card", "page")).toEqual(["amen glory ", "amen glory "]);
    expect(out.map((o) => o.sent)).toEqual([{ postId: POST, kind: "amen", on: true }]);
    await out[0].answer({ counts: { ...counts, amen: 1 }, mine: ["amen"] });
    // The answer to the first knows nothing of the second, and does not put it out.
    expect(shows("card", "page")).toEqual(["amen glory ", "amen glory "]);
    expect(out[1].sent).toEqual({ postId: POST, kind: "glory", on: true });
  });

  it("one that could not be saved is taken back alone, and that is said", async () => {
    await put(createElement(Candles, { read: { counts, mine: [] } }));
    await choose("amen");
    await choose("glory");
    await out[0].answer({ error: "no" }, 500);
    expect([shows("card", "page"), failures]).toEqual([["glory ", "glory "], 1]);
    await out[1].answer({ counts: { ...counts, glory: 1 }, mine: ["glory"] });
    expect([shows("card", "page"), failures]).toEqual([["glory ", "glory "], 1]);
  });
});

it("nothing that was pressed is carried to the next reader", async () => {
  await put(createElement(Hearts));
  await tap(at("page"));
  forgetMarks();
  await settle();
  expect(shows("card", "page")).toEqual(["quiet 3", "quiet 3"]);
});

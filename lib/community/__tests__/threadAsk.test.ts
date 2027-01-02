// A post's replies, asked for as the finger lands (../threadAsk.ts), so that they are often there when its page is. What
// would go wrong if this broke: the same thread asked for twice by one tap, or a reader left with an old answer, or with
// one that never came.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { askForThread, readThread } from "../threadAsk";
import { aReply, uuid } from "./drawn";

let asked: string[] = [];
let says: () => Response;
const ok = () => new Response(JSON.stringify({ replies: [aReply()] }));

beforeEach(() => {
  asked = [];
  says = ok;
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(Date.UTC(2026, 9, 2, 12)) });
  vi.stubGlobal("fetch", async (path: string) => {
    asked.push(path);
    return says();
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const later = (ms: number) => vi.setSystemTime(Date.now() + ms);

describe("a thread asked for by the touch", () => {
  it("is asked for once: the page that opens takes the same answer", async () => {
    const touch = askForThread(uuid(1));
    const page = askForThread(uuid(1));
    expect(await page).toEqual({ state: "ok", replies: [aReply()] });
    expect(await touch).toBe(await page);
    expect(asked).toEqual([`/api/community/posts/${uuid(1)}/replies`]);
    await askForThread(uuid(2));
    expect(asked).toHaveLength(2);
  });

  it("is asked for anew once the answer is a few seconds old", async () => {
    await askForThread(uuid(3));
    later(9_000);
    await askForThread(uuid(3));
    expect(asked).toHaveLength(1);
    later(1_000);
    await askForThread(uuid(3));
    expect(asked).toHaveLength(2);
  });

  it("and an answer that failed is handed to nobody after it", async () => {
    says = () => new Response("{}", { status: 503 });
    expect(await askForThread(uuid(4))).toEqual({ state: "error" });
    says = ok;
    expect((await askForThread(uuid(4))).state).toBe("ok");
  });
});

describe("a read that must be new", () => {
  it("is never an answer that was held, and leaves none behind it for the next page", async () => {
    await askForThread(uuid(5));
    await readThread(uuid(5));
    expect(asked).toHaveLength(2);
    await askForThread(uuid(5));
    expect(asked).toHaveLength(3);
  });
});

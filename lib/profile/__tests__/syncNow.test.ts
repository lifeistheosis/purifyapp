import type { ReactElement, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * "Sync now" on the Data page says "just now" only when something went (found
 * by the checker of 2.1's last mends, December 27, 2026). The page opened
 * while the accounts' server could not be asked, which is no lock; the signal
 * came back, a reader without Plus tapped, every sync returned early, and the
 * row said their notes were saved to the server.
 *
 * No browser here: React's hooks are run by hand, one array of state a page.
 */
const world = vi.hoisted(() => ({
  answer: { entitlements: { sync: false }, heard: false },
  state: [] as unknown[],
  at: 0,
  synced: 0,
  sheets: [] as string[],
}));

vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  useState: (first: unknown) => {
    const i = world.at++;
    if (!(i in world.state)) world.state[i] = first;
    return [world.state[i], (v: unknown) => void (world.state[i] = v)];
  },
  useEffect: (run: () => void) => void (world.state.length <= 2 && !world.state.includes("ran") && (run(), world.state.push("ran"))),
  useSyncExternalStore: (_: unknown, get: () => unknown) => get(),
}));
vi.mock("@/lib/entitlements/client", () => ({ askClientEntitlements: async () => world.answer }));
vi.mock("@/lib/entitlements/refresh", () => ({ onEntitlementsChanged: () => () => {} }));
vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => k, tn: (k: string) => k }) }));
vi.mock("@/components/billing/UpgradeModal", () => ({ useUpgradeModal: () => ({ open: (what: string) => void world.sheets.push(what) }) }));
const sync = async () => void world.synced++;
vi.mock("@/lib/sync/bookmarks", () => ({ syncBookmarks: sync }));
vi.mock("@/lib/sync/annotations", () => ({ syncAnnotations: sync }));
vi.mock("@/lib/sync/journal", () => ({ syncJournal: sync }));
vi.mock("@/lib/sync/kept", () => ({ syncKept: sync }));

const { ProfileSyncStatus } = await import("@/components/profile/ProfileSyncStatus");
let store: Map<string, string>;

type Node = ReactElement<{ children?: ReactNode; onClick?: () => Promise<void> }>;
function button(node: ReactNode): Node | null {
  if (Array.isArray(node)) return node.map(button).find(Boolean) ?? null;
  if (!node || typeof node !== "object") return null;
  const el = node as Node;
  return el.type === "button" ? el : button(el.props.children);
}
const draw = () => ((world.at = 0), button(ProfileSyncStatus())!);
const settle = () => new Promise((r) => setTimeout(r, 0));

/** The Data page opened on one answer, and Sync now tapped on another. */
async function tapped(opened: typeof world.answer, now: typeof world.answer) {
  world.answer = opened;
  draw();
  await settle();
  const first = draw();
  world.answer = now;
  await first.props.onClick!();
  return { was: first.props.children, is: draw().props.children, stamped: store.has("purify.sync.last"), error: store.get("purify.sync.error") ?? null };
}
const UNHEARD = { entitlements: { sync: false }, heard: false };
const FREE = { entitlements: { sync: false }, heard: true };
const PLUS = { entitlements: { sync: true }, heard: true };

beforeEach(() => {
  Object.assign(world, { state: [], at: 0, synced: 0, sheets: [] });
  store = new Map();
  const localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
  vi.stubGlobal("window", Object.assign(new EventTarget(), { localStorage }));
});

describe("Sync now", () => {
  it("without Plus, once the signal is back: the sheet opens, the lock is drawn, and nothing is said to be saved", async () => {
    expect(await tapped(UNHEARD, FREE)).toEqual({ was: "ui.syncNow", is: "ui.syncSeePlus", stamped: false, error: null });
    expect(world).toMatchObject({ synced: 0, sheets: ["sync"] });
  });

  it("without a signal: no lock, no time, and it says that it did not work", async () => {
    expect(await tapped(PLUS, UNHEARD)).toEqual({ was: "ui.syncNow", is: "ui.syncNow", stamped: false, error: "whoSaidIt.error" });
    expect(world).toMatchObject({ synced: 0, sheets: [] });
  });

  it("with Plus: all four go, and the time is kept", async () => {
    expect(await tapped(UNHEARD, PLUS)).toEqual({ was: "ui.syncNow", is: "ui.syncNow", stamped: true, error: null });
    expect(world).toMatchObject({ synced: 4, sheets: [] });
  });
});

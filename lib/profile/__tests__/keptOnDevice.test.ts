// What a device kept from an older version, drawn before the network answers: a reader without a name goes by their
// handle there too, and one who chose a name keeps it. And a supporter's mark stays beside a name set smaller.
// No browser here: React's hooks are run by hand, and the row's sizes are made up as a browser would give them.
import { beforeEach, describe, expect, it, vi } from "vitest";

const at = vi.hoisted(() => ({ user: null as Record<string, unknown> | null, refs: [] as unknown[] }));

vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  useSyncExternalStore: (subscribe: (l: () => void) => void, get: () => unknown) => (subscribe(() => {}), get()),
  useEffect: (run: () => void) => void run(),
  useLayoutEffect: (run: () => void) => void run(),
  useRef: () => ({ current: at.refs.shift() ?? null }),
}));
vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => at.user }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { getUser: () => new Promise(() => {}), onAuthStateChange: () => ({}) } }),
}));
vi.mock("../client", () => ({ fetchMyProfile: () => new Promise(() => {}) }));

const reader = (display_name?: string) => ({ id: "u1", email: "quietlamp@example.org", user_metadata: display_name ? { display_name } : {} });
const card = (name: string) => ({ handle: "reader123456", name, avatar: null, status: null, cosmetics: {}, badges: [], patronSaint: null, tier: null });

/** The device as an older version left it. The network never answers. */
function device(name: string) {
  const store = new Map([
    ["purify.myCard", JSON.stringify({ uid: "u1", at: Date.now(), card: card(name) })],
    ["purify.myPicture", JSON.stringify({ uid: "u1", name, picture: null, handle: "reader123456" })],
  ]);
  vi.stubGlobal("window", {
    localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) },
    addEventListener: () => {},
    setTimeout: () => 0,
  });
}

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.org");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "none");
  at.user = null;
  at.refs = [];
});

const CASES: [string, string | undefined, string, string][] = [
  ["never chosen", undefined, "quietlamp", "reader123456"],
  ["chosen", "Maria", "Maria", "Maria"],
  ["chosen, one small word", "seraphim", "seraphim", "seraphim"],
  ["chosen, as their address begins", "quietlamp", "quietlamp", "quietlamp"],
];

describe("a name kept on the device, before the network answers", () => {
  it.each(CASES)("on the reader's own card: %s", async (_, chosen, kept, says) => {
    device(kept);
    at.user = reader(chosen);
    const { useMyCard } = await import("../myCard");
    expect(useMyCard()?.name).toBe(says);
  });

  it("on that card when the session is read after it", async () => {
    device("quietlamp");
    const { useMyCard } = await import("../myCard");
    expect(useMyCard()).toBeNull();
    at.user = reader();
    useMyCard();
    expect(useMyCard()?.name).toBe("reader123456");
  });

  it("never on the card of another reader", async () => {
    device("Maria");
    at.user = { ...reader(), id: "u2" };
    const { useMyCard } = await import("../myCard");
    expect(useMyCard()).toBeNull();
    expect(useMyCard()).toBeNull();
  });

  it.each(CASES)("at the top of You: %s", async (_, chosen, kept, says) => {
    device(kept);
    at.user = reader(chosen);
    const { useMyPicture } = await import("../myPicture");
    expect(useMyPicture()).toEqual({ state: "in", name: says, picture: null });
  });
});

describe("the patron saint's name on Profile and You", () => {
  // It broke inside a word ("St. Cathe / rine of") where the column beside the button had no room for one.
  it.each([
    [100.4, 100.4, false],
    [100.5, 100.4, true],
  ])("a longest word of %s in %s: under the picture, %s", async (need, beside, below) => {
    vi.stubGlobal("document", {});
    const { useNameFits: fit } = await import("@/components/profile/nameFits");
    const line = { clientWidth: 328, getBoundingClientRect: () => ({ width: 328 }), dataset: {} as Record<string, string> };
    const saint = { style: { width: "" }, getBoundingClientRect: () => ({ width: saint.style.width === "min-content" ? need : 328 }) };
    at.refs = [line, { getBoundingClientRect: () => ({ width: beside }) }, {}, saint];
    fit("Maria", false, false, "St. Catherine of Alexandria");
    expect("patronBelow" in line.dataset).toBe(below);
    expect(saint.style.width).toBe("");
  });

  it("breaks between words only", async () => {
    const { readFileSync } = await import("node:fs");
    const piece = readFileSync(`${process.cwd()}/components/profile/ReaderIdentity.tsx`, "utf8");
    expect(piece).toMatch(/<span lang="en" dir="ltr" className="[^"]*\[overflow-wrap:break-word\][^"]*">\s*\{saint\.name\}/);
    expect(piece).not.toContain("overflow-wrap:anywhere");
  });
});

describe("a supporter's mark", () => {
  // A phone's larger letters (Android) multiply every size of letters, and the computed size holds that already.
  it.each([1, 1.15, 1.3])("stays beside a name set smaller, whatever part of a pixel the row has, letters times %s", async (phone) => {
    vi.stubGlobal("document", {});
    vi.stubGlobal("getComputedStyle", (el: { style: { fontSize: string } }) => ({ fontSize: `${parseFloat(el.style.fontSize || "30") * phone}px` }));
    const full = 30 * phone;
    const { useNameFits: fit } = await import("@/components/profile/nameFits");
    const box = (width: number) => ({ clientWidth: Math.round(width), getBoundingClientRect: () => ({ width }), dataset: {} as Record<string, string> });
    const under: string[] = [];
    for (const [beside, whole] of [[145.55, 326.55], [185.75, 366.75]]) {
      for (let wide = beside; wide < 480; wide += 0.13) {
        const line = box(whole);
        const word = { style: { fontSize: "", width: "" }, offsetWidth: Math.round(wide) };
        at.refs = [line, box(beside), word];
        fit("a_name", true, true);
        const room = "ownLine" in line.dataset ? whole : beside;
        const size = parseFloat(word.style.fontSize || "30") * phone;
        if (word.style.fontSize && (wide * size) / full + 25 > room) under.push(`${wide.toFixed(2)} at ${size}px in ${room}`);
      }
    }
    expect(under).toEqual([]);
  });
});

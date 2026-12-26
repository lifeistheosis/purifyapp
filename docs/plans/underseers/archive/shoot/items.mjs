/* The screens of the archive: where each stands in 2.0 and in 2.1, and what a reader's finger does there. `only` is a screen that is new. */
import { wait, press } from "./rig.mjs";
/** The page moved so that what reads `words` stands `at` pixels from the top; `row` moves by its whole row. */
export async function place(page, words, at, row = "") { const ok = await page.evaluate(([w, y, up]) => { const el = [...document.querySelectorAll("h1,h2,h3,h4,p,span,div")].filter((e) => e.getClientRects().length).find((e) => e.textContent.trim() === w); const to = el && up ? el.closest(up) : el; if (to) window.scrollBy({ top: to.getBoundingClientRect().top - y, behavior: "instant" }); return Boolean(to); }, [words, at, row]); if (!ok) throw new Error(`no "${words}" here`); await wait(900); }
const tapAt = (page, x, y) => (page.phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
const modern = { "purify:prayers.english": "modern" };
/* The bell: a stand-in reader, signed in, with made-up names and notices dated round January 1, 2027. */
const READER = "00000000-0000-4000-8000-000000000000", NOW = Date.parse("2027-01-01T09:30:00-05:00"), ago = (min) => new Date(NOW - min * 60000).toISOString();
const notice = (id, kind, name, min, more = {}) => ({ id, kind, actor_name: name, actor_handle: name.toLowerCase(), post_id: "p1", reply_id: null, excerpt: null, read_at: min > 600 ? ago(min - 5) : null, created_at: ago(min), ...more });
const NOTICES = [notice("n1", "like", "Maria", 20), notice("n2", "reply", "Elias", 45, { excerpt: "Thank you, this helped me pray this morning." }), notice("n3", "like", "John", 70), notice("n4", "like", "Anna", 95), notice("n5", "share", "Sophia", 60 * 20), notice("n6", "prayed", "Anna", 60 * 22, { post_id: null }), notice("n7", "follow", "Paul", 60 * 70, { post_id: null })];
const PROFILE = { id: READER, handle: "reader", displayName: "Reader", settings: { pushCommunity: true, pushShop: false, pushUpdates: false } };
const reader = { "sb-walk-auth-token": JSON.stringify({ access_token: "walk", token_type: "bearer", user: { id: READER, email: "reader@example.com", created_at: "2026-01-01T00:00:00Z", identities: [], user_metadata: {} } }), "purify:notificationsKept": JSON.stringify({ user: READER, reminders: { kind: "subscribed", times: { morning: "07:00", evening: "21:00" } }, community: true }) };
const told = (u, q) => (q.method() !== "GET" ? null : { "/api/community/notifications": { notifications: NOTICES, unread: 4 }, "/api/notifications/videos": { videos: [] }, "/api/shop/new": { pieces: [] }, "/api/profile/me": { profile: PROFILE } }[u.pathname] ?? null);
const ring = async (p) => { await press(p, p.locator('button[aria-label^="Notifications"]').filter({ visible: true })); await p.locator('[role="dialog"]').filter({ visible: true }).first().waitFor({ timeout: 15000 }); await wait(1200); if (!p.phone) return;
  /* Drawn up to its full height by its grabber, as a finger does it. */
  const g = await p.locator("[data-sheet-panel] .cursor-grab").filter({ visible: true }).first().boundingBox(), cdp = await p.context().newCDPSession(p), x = Math.round(g.x + g.width / 2), y = Math.round(g.y + 10), send = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
  await send("touchStart", [{ x, y }]); for (let i = 1; i <= 10; i++) { await send("touchMove", [{ x, y: y - ((y - 30) * i) / 10 }]); await wait(16); } await send("touchEnd", []); await wait(1000); };
const church = async (p) => { await press(p, p.locator("[data-church-choose]")); await wait(1500); }, sunday = async (p) => { await press(p, p.getByText("Come with me on Sunday", { exact: true })); await wait(2200); };
const pray = (x, y) => async (p) => { for (let i = 0; i < 12; i++) { await tapAt(p, x, y); await wait(460); } await wait(900); };
/* The offer of a chant over the foot of a prayer, answered as a reader would. */
const quiet = async (p) => { const no = p.getByText("Not now", { exact: true }).filter({ visible: true }).first(); try { await no.waitFor({ timeout: 6000 }); await press(p, no); await wait(900); } catch { /* it did not come up */ } };
/* In 2.1 the bars leave a prayer as it is read, so its picture has none: that is the difference, not a fault. */
export const ITEMS = [
  { id: "discover", phone: { route: "/discover/" }, pc: { route: "/discover" } },
  { id: "calendar", phone: { route: "/calendar/", do: (p) => place(p, "Friday · January 1, 2027", 82) }, pc: { route: "/calendar" } },
  { id: "chants", phone: { route: "/chants/" }, pc: { route: "/chants" } },
  { id: "chant", phone: { route: "/chants/agni-parthene/" }, pc: { route: "/chants/agni-parthene" } },
  { id: "feelings", phone: { route: "/reading/collections/grief/" }, pc: { route: "/reading/collections/grief" } },
  { id: "prayers", phone: { route: "/prayers/" } },
  { id: "bell", phone: { route: "/", state: { v20: reader, v21: reader }, answers: told, do: ring } },
  { id: "store", phone: { route: "/shop/" }, pc: { route: "/shop" } },
  { id: "news", phone: { route: "/whats-new/" } },
  { id: "english", phone: { route: "/prayers/morning/", state: { v21: modern }, do: async (p) => { await quiet(p); await place(p, "O Heavenly King", 118); } }, pc: { route: "/prayers/morning", state: { v21: modern }, do: async (p) => { await quiet(p); await place(p, "O Heavenly King", 150); } } },
  { id: "rope", only: "v21", phone: { route: "/prayers/prayer-rope/", do: pray(120, 430) }, pc: { route: "/prayers/prayer-rope", do: pray(720, 450) } },
  { id: "church", only: "v21", phone: { route: "/settings/calendar/", do: church }, pc: { route: "/settings/calendar", do: church } },
  { id: "sunday", only: "v21", phone: { route: "/parishes/", do: sunday }, pc: { route: "/parishes", do: sunday } },
];

// Pray together, full, for the checks (system/checks/lib.mjs takes it as `answers`): made-up names and plain words, one of every standing a request can
// have. It is alive: what is asked, changed, ended and taken down is kept and given back, as the server does. `o`: `empty`, `asked` (how many of
// everyone's), `nine` ({tonight, last_night}, as the server may say it one day), `counts` (how many prayed, on a page), `own` (what Sophia's is for).
const id = (n) => `91a2d1e5-0000-4000-8000-0000000001${String(n).padStart(2, "0")}`;
export const ID = { held: id(1), own: id(2), circle: id(3), maria: id(4), nicholas: id(5), thanks: id(6), exam: id(7), journey: id(8), persecuted: id(9), over: id(10), reposedOver: id(11), danger: id(12) };
/** The day of the samples, January 2, 9:20 in New York. */
export const DAY = "2027-01-02";
const day = (n) => new Date(Date.parse(`${DAY}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

const row = (o) => ({
  title: `For ${o.subject_name}`, intention: "healing", for_whom: "living", details: null, days: 30, starts_on: day(-2), ends_on: day(20), ends_at: null, prayer_rule: null, prayer_id: null, place_country: null, place_name: null,
  status: "active", creator_name: "Nina", creator_handle: "nina", created_at: `${day(-2)}T15:00:00Z`, banner: null, ...o,
});
const ROWS = () => [
  row({ id: ID.maria, subject_name: "Maria", details: "She has her operation on Thursday. She is afraid, and so are we.", ends_on: day(29), prayer_rule: "morning", prayer_id: "trisagion", place_country: "US", place_name: "Boston" }),
  row({ id: ID.nicholas, subject_name: "Nicholas", for_whom: "departed", intention: "departed", days: 40, ends_on: day(11), creator_name: "Basil", creator_handle: "basil", details: "My grandfather. He taught me to light the lamp." }),
  row({ id: ID.exam, subject_name: "Elena", intention: "study", days: 7, ends_on: day(5), creator_name: "Thekla", creator_handle: "thekla" }),
  row({ id: ID.journey, subject_name: "John", intention: "travel", days: 7, ends_on: day(3), creator_name: "Mark", creator_handle: "mark", details: "Flying home for the first time in six years." }),
  row({ id: ID.thanks, subject_name: "Anna", intention: "thanksgiving", days: 1, ends_on: day(0), creator_name: "Philip", creator_handle: "philip" }),
  row({ id: ID.persecuted, subject_name: "Tawadros", intention: "persecuted", days: 40, ends_on: day(33), creator_name: "Anastasia", creator_handle: "anastasia" }),
];
const MINE = () => [
  row({ id: ID.own, subject_name: "Sophia", intention: "guidance", ends_on: day(9), mine: true, editable: true, creator_name: "Catherine", creator_handle: "catherine", details: "She begins a new work far from home." }),
  row({ id: ID.held, subject_name: "Peter", intention: "healing", starts_on: null, ends_on: null, status: "held", mine: true, editable: true, changeable: true, creator_name: "Catherine", creator_handle: "catherine", details: "He fell from a ladder on Friday." }),
  row({ id: ID.over, subject_name: "Katerina", intention: "travel", days: 7, starts_on: day(-20), ends_on: day(-13), status: "answered", mine: true, editable: true, creator_name: "Catherine", creator_handle: "catherine" }),
];
const CIRCLE = () => [row({ id: ID.circle, subject_name: "Lydia", intention: "comfort", ends_on: day(6), creator_name: "Thekla", creator_handle: "thekla", circle: { name: "St. Nina's parish" }, details: "Her first week without her mother." })];

export function praying(o = {}) {
  const all = o.empty ? [] : ROWS().slice(0, o.asked ?? 6), mine = o.empty || o.mine === false ? [] : MINE().map((c) => (c.id === ID.own && o.own ? { ...c, intention: o.own } : c)), circle = o.empty || o.circle === false ? [] : CIRCLE(), log = [], joined = new Map(), at = { next: null, down: false };
  const over = row({ id: ID.reposedOver, subject_name: "Ambrose", for_whom: "departed", intention: "departed", days: 40, starts_on: day(-50), ends_on: day(-10), status: "memory_eternal", creator_name: "Basil", creator_handle: "basil" });
  const danger = { ...MINE()[0], id: ID.danger, subject_name: "Daniel", status: "held", starts_on: null, ends_on: null, safety: true, changeable: true };
  const find = (i) => [...mine, ...circle, ...all, over, danger].find((c) => c.id === i);
  const counted = (c) => (o.counts ? { ...c, prayed: o.counts.prayed, just_prayed: o.counts.just ?? false } : c);
  const body = (q) => { try { return q.postDataJSON() ?? {}; } catch { return {}; } };
  const write = (u, q, done) => { const b = body(q); log.push({ do: q.method(), to: u.pathname.replace(/\/$/, ""), ...b }); if (at.next) { const r = at.next; at.next = null; return { __status: r.status, ...r.body }; } return done(b); };
  const read = (say) => { if (at.down) return { __status: 503, error: "down" }; return say(); };
  const answers = {
    "/api/campaigns/open": { open: true, parts: {} },
    "/api/campaigns": (u, q) => q.method() === "GET" ? read(() => ({ campaigns: all.map((c) => (o.counts ? { ...c, prayed: o.counts.prayed } : c)), ...(o.nine ? { nine: o.nine } : {}) })) : write(u, q, (b) => {
      const c = row({ id: id(40 + mine.length), subject_name: b.name, title: b.title, intention: b.kind, for_whom: b.forWhom, details: b.words, days: b.days, starts_on: null, ends_on: null, status: "held", mine: true, editable: true, changeable: true, prayer_rule: b.prayer?.rule ?? null, prayer_id: b.prayer?.id ?? null, place_country: b.place?.country ?? null, place_name: b.place?.town ?? null, creator_name: "Catherine", creator_handle: "catherine", ...(b.circleId ? { circle: { name: "St. Nina's parish" } } : {}) });
      mine.unshift(c); return { ok: true, id: c.id };
    }),
    "/api/campaigns/mine": () => read(() => ({ signedIn: true, started: mine, carried: [...joined].map(([i, j]) => ({ campaign: find(i), places: j.places, until_on: j.until })).filter((x) => x.campaign) })),
    "/api/campaigns/circles": () => read(() => ({ circles: circle.length || o.circles ? [{ id: "c1a2d1e5-0000-4000-8000-000000000101", name: "St. Nina's parish", kind: "parish" }] : [], campaigns: circle })),
    "/api/campaigns/by": () => ({ campaigns: all.slice(0, 2) }), "/api/campaigns/many": () => ({ campaigns: [] }),
    "/api/campaigns/state": (u) => ({ states: (u.searchParams.get("ids") ?? "").split(",").filter(Boolean).map((i) => ({ id: i, status: find(i)?.status ?? "removed", ends_on: find(i)?.ends_on ?? null })) }),
    "/api/community/block": (u, q) => write(u, q, () => ({ ok: true })),
  };
  const page = (i) => (u, q) => {
    if (q.method() === "GET") return at.down ? { __status: 503 } : find(i) ? { campaign: counted(find(i)) } : { __status: 404, error: "gone" };
    return write(u, q, (b) => { const c = find(i); if (q.method() === "DELETE") { for (const l of [mine, all, circle]) { const k = l.findIndex((x) => x.id === i); if (k >= 0) l.splice(k, 1); } return { ok: true }; } if (b.status) c.status = b.status; if (b.keepAfterEnd !== undefined) c.keep_after_end = b.keepAfterEnd; return { ok: true }; });
  };
  // Those that are asked for while it is open have a page too: the checks take the answers as they stand when a page is opened.
  for (const i of [...Object.values(ID), ...Array.from({ length: 20 }, (_, k) => id(40 + k))]) {
    answers[`/api/campaigns/${i}`] = page(i);
    answers[`/api/campaigns/${i}/words`] = (u, q) => write(u, q, (b) => { const c = find(i); if (b.words !== undefined) c.details = b.words || null; if (b.banner !== undefined) c.banner = b.banner; return { ok: true, waiting: c.status === "held" }; });
    answers[`/api/campaigns/${i}/join`] = (u, q) => write(u, q, (b) => { if (q.method() === "DELETE") joined.delete(i); else joined.set(i, { places: b.places ?? ["morning"], until: b.until ?? null }); return { ok: true }; });
    answers[`/api/campaigns/${i}/report`] = (u, q) => write(u, q, () => ({ ok: true }));
    answers[`/api/campaigns/${i}/thread`] = { updates: [], comments: [], commentsOpen: false, signedIn: true, canUpdate: false, canComment: false };
  }
  return { answers, log, at, all, mine, circle, find, joined };
}

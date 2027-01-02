// unseen.mjs <tag> <looks> <box,sent,cart,mods> <WxH[:lang[:letters]]> [cols] [end]
// The pages that wait for data of their own: the EIKON box (to send, sent), a filled cart, the moderators' queue. Every name in it is made up.
import { launch, openApp, shot, sheet, PICS, sleep } from "./lib.mjs";
const [tag, looks, which = "box,sent,cart,mods", size = "434x964", cols = "8", end] = process.argv.slice(2); const [wh, lang = "en", letters] = size.split(":"); const [w, h] = wh.split("x").map(Number);
const at = { name: "Anna Example", address: { line1: "1 Example Street", line2: null, city: "Example", state: "PA", postal_code: "00000", country: "US" } };
const drop = { id: "d1", title: "The January box", periodMonth: "2027-01-01", teaser: "An icon, a candle and a card for the month.", imageUrl: null, status: "open", claimsOpenAt: null, claimsCloseAt: null };
const claim = { id: "c1", status: "shipped", claimedAt: "2026-12-28T09:00:00Z", tracking: "TEST0000", shippingAddress: at, cancelReason: null };
const item = (slug, title, priceCents, quantity, imageUrl) => ({ slug, title, priceCents, currency: "usd", quantity, imageUrl });
const post = (title, body) => ({ id: "p1", kind: "discussion", title, body, quote_text: null, quote_source: null, author_name: "Peter Example", author_handle: "peter-example", status: "held" });
const queue = { holds: [{ id: "h1", post_id: "p1", reply_id: null, reason: "links", detail: "2 links", original_title: "A book I found", original_body: "Two links to a book.", hits: 1, created_at: "2026-12-30T08:00:00Z", post: post("A book I found", "Two links to a book."), reply: null }],
  reports: [{ id: "r1", post_id: "p1", reply_id: null, reason: "Unkind words", created_at: "2026-12-30T07:00:00Z", post: post("On fasting", "Words that a reader reported."), reply: null, profile: null }],
  log: [{ id: "l1", actor_name: "Anna Example", action: "approve", target_kind: "post", target_id: "p0", summary: "Let a post through", created_at: "2026-12-29T20:00:00Z" }], me: { name: "Anna Example", admin: false } };
const P = {
  box: ["/account/eikon-box/", { answers: { "/api/eikon-box/current": { eligible: true, drop, claim: null, box: null, savedAddress: null, suggestedAddress: null, waiting: 1 }, "/api/eikon-box/mine": { claims: [] } } }],
  sent: ["/account/eikon-box/", { answers: { "/api/eikon-box/current": { eligible: true, drop, claim, box: claim, savedAddress: at, suggestedAddress: null }, "/api/eikon-box/mine": { claims: [{ ...claim, dropId: "d1", dropTitle: drop.title, periodMonth: drop.periodMonth, imageUrl: null, dropStatus: "shipped" }] } } }],
  cart: ["/shop/cart/", { store: { "purify:shop.cart": JSON.stringify([item("prayer-rope", "A prayer rope of a hundred knots", 1800, 1), item("icon-of-christ", "An icon of Christ", 4200, 2)]) } }],
  mods: ["/community/moderate/", { answers: { "/api/community/moderation": queue } }],
};
const b = await launch(), names = [];
for (const k of which.split(",")) for (const look of looks.split(",")) { const n = `${tag}-${k}-${look}`; const a = await openApp(b, P[k][0], { look, w, h, scale: 1, lang, letters: +letters || null, ...P[k][1] }); await sleep(1600); if (end) { await a.page.evaluate(() => scrollTo(0, 1e6)); await sleep(500); } await shot(a.page, n); names.push([`${k} ${look}`, `${PICS}/${n}.png`]); await a.ctx.close(); }
await sheet(b, names, `${PICS}/${tag}.png`, { cols: +cols, w: 300 }); await b.close();

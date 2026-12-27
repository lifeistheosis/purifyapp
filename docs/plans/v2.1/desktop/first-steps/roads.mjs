#!/usr/bin/env node
// Every road through the first steps, walked by taps on the built website as a reader walks it: a computer from the front
// page, a phone from /signup, which is where a phone's browser meets the questions (README.md, "Checked").
//
//   node docs/plans/v2.1/desktop/first-steps/roads.mjs <port> [--only <text>] [--shots <dir>]
//
// The website is built against a stand-in for the database (README.md, "To run it again"). An account is made there and
// nowhere else, and what would be counted is caught on its way out.
import { at, launch, openPurify, step, still, visitor } from "./open.mjs";

const args = process.argv.slice(2);
const PORT = args[0];
const after = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
const ONLY = after("--only");
const SHOTS = after("--shots");
const UID = "00000000-0000-4000-8000-000000000031";

const DEVICES = { computer: { w: 1440, h: 900 }, phone: { w: 390, h: 844, phone: true } };

async function begin(b, kind, more = {}) {
  const v = await visitor(b, { port: PORT, ...DEVICES[kind], ...more });
  v.kind = kind;
  const user = { id: UID, email: "reader@example.com", aud: "authenticated", role: "authenticated", app_metadata: { provider: "email", providers: ["email"] }, identities: [{ provider: "email" }], user_metadata: {}, created_at: new Date().toISOString() };
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify(body) });
  await v.ctx.route(/\/auth\/v1\/signup/, (r) => (r.request().method() === "OPTIONS" ? json(r, {}) : json(r, more.mail ? { ...user, confirmation_sent_at: user.created_at } : { access_token: "drawing", refresh_token: "drawing", token_type: "bearer", expires_in: 3600, expires_at: 1_900_000_000, user })));
  await v.ctx.route("**/api/legal/accept*", (r) => json(r, { ok: true }));
  v.asked = [];
  await v.ctx.route("**/api/profile/clergy*", (r) => { v.asked.push(r.request().postDataJSON()); return json(r, { ok: true, state: "ok" }); });
  v.shot = async (name) => SHOTS && (await still(v.page, 900), await v.page.screenshot({ path: `${SHOTS}/${kind}-${name}.png` }));
  v.tap = (name) => v.page.locator("[data-first-steps]").getByRole("button", { name, exact: typeof name === "string" }).first().click();
  if (kind === "computer") await openPurify(v);
  else {
    await v.page.goto(`${v.site}/signup`, { waitUntil: "load", timeout: 60_000 });
    await at(v.page, "account");
  }
  return v;
}
const kept = (v) => v.page.evaluate(() => {
  const g = (k) => localStorage.getItem(k);
  const all = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/onboard|church|calendar|purify:(level|week|space)|first|keep/i.test(k)) all[k] = g(k); }
  return all;
});
const said = (v) => v.counted.filter((c) => c.name.startsWith("onboarding")).map((c) => `${c.name.slice(11)}:${c.props.step ?? c.props.at ?? (c.props.question ? `${c.props.question}=${c.props.answer}${c.props.place ? `#${c.props.place}` : ""}` : `${c.props.background ?? "-"}/${c.props.level ?? "-"}/${c.props.intent ?? "-"}/${c.props.account}`)}`);
const is = (ok, what) => { if (!ok) throw new Error(what); };

/** From the first step to "Where are you coming from?", with no account. */
async function toWhere(v) {
  if (v.kind === "computer") { await v.tap("Amen"); await at(v.page, "account"); }
  await v.tap("Continue without an account");
  await at(v.page, "background");
}
const where = async (v, name) => { await v.tap(name); await v.page.waitForTimeout(200); await v.tap("Continue"); await at(v.page, "church"); };
const church = async (v, id) => { await v.page.locator(`[data-church-answer="${id}"]`).click(); await v.page.waitForTimeout(150); };
const looking = async (v, ...names) => { for (const n of names) await v.tap(n); await v.tap(/^Continue with/); await at(v.page, "week"); };
const days = (v) => v.page.evaluate(() => [document.querySelector("#first-steps-heading").textContent, ...[...document.querySelectorAll('[data-first-screen="week"] li')].map((li) => [...li.children].map((c) => c.textContent).join(" "))]);
const line = (v) => v.page.evaluate(() => document.querySelector('[data-first-screen="church"] p[aria-live]').textContent);
async function ends(v, path) {
  await v.page.waitForFunction((p) => location.pathname.replace(/\/$/, "") === p, path, { timeout: 25_000 });
  await v.page.waitForTimeout(600);
  is(!(await step(v.page)), "the steps are still up");
}

const ROADS = {
  "no account": async (v) => {
    await toWhere(v); await where(v, "Catholic"); await church(v, "not-yet"); await v.tap("Continue"); await at(v.page, "intent");
    await looking(v, "The Gospels", "The Liturgy");
    const d = await days(v); await v.shot("week-not-yet");
    is(d[0] === "The Gospel of John" && d.length === 7, `week: ${d}`);
    const sunday = d.findIndex((x) => /first Liturgy/.test(x));
    is(/^Sun /.test(d[sunday]) || new Date().getDay() === 0, `the Liturgy is not on the Sunday: ${d}`);
    is(d.some((x) => /parish/i.test(x)), `no parish: ${d}`);
    await v.tap("Begin"); await ends(v, "/bible/john/1");
    return d.join(" | ");
  },
  "an account by email": async (v) => {
    if (v.kind === "computer") { await v.tap("Amen"); await at(v.page, "account"); }
    await v.tap("Sign up with email");
    await v.page.locator('[data-first-steps] input[type="email"]').fill("reader@example.com");
    await v.page.locator('[data-first-steps] input[type="password"]').fill("a long password");
    await v.page.locator('[data-first-steps] input[type="checkbox"]').check();
    await v.shot("email");
    await v.page.locator('[data-first-steps] form button[type="submit"]').click();
    await at(v.page, "background", 30_000);
    await v.shot("where-with-account");
    await where(v, "Protestant"); await church(v, "oca"); await v.tap("Continue"); await at(v.page, "intent"); await looking(v, "Church history");
    const d = await days(v); is(!d.some((x) => /parish/i.test(x)), `a parish for someone in one: ${d}`);
    await v.tap("Begin"); await v.page.waitForFunction(() => location.pathname !== "/" && location.pathname !== "/signup", null, { timeout: 25_000 }); await v.page.waitForTimeout(500);
    const f = v.counted.find((c) => c.name === "onboarding_finished");
    is(f?.props.account === true, "the finish does not say an account");
    is(said(v).filter((x) => x === "answer:account=signed-in").length === 1, "the account is not counted once");
    return v.page.url();
  },
  "an account that waits for its mail": async (v) => {
    if (v.kind === "computer") { await v.tap("Amen"); await at(v.page, "account"); }
    await v.tap("Sign up with email");
    await v.page.locator('[data-first-steps] input[type="email"]').fill("reader@example.com");
    await v.page.locator('[data-first-steps] input[type="password"]').fill("a long password");
    await v.page.locator('[data-first-steps] input[type="checkbox"]').check();
    await v.page.locator('[data-first-steps] form button[type="submit"]').click();
    await v.page.waitForTimeout(700); await v.shot("mail-sent");
    await v.tap("Continue"); await at(v.page, "background");
  },
  "coming back": async (v) => {
    await toWhere(v); await where(v, "Orthodox"); await v.shot("church-orthodox");
    is(await v.page.locator('[data-church-answer="not-yet"]').count() === 0, "'Not yet' for the Orthodox");
    await church(v, "back"); is(!(await v.page.getByRole("button", { name: /priest or deacon/ }).count()), "the clergy's line with no Church");
    await v.tap("Continue"); await at(v.page, "intent"); await looking(v, "A rule of prayer"); await v.shot("week-back");
    const d = await days(v); await v.tap("Begin"); await v.page.waitForTimeout(1500);
    is(/practicing/.test(JSON.stringify(v.counted.find((c) => c.name === "onboarding_finished"))), "not practicing");
    return d.join(" | ");
  },
  "a priest": async (v) => {
    await toWhere(v); await where(v, "Orthodox"); await church(v, "oca"); await v.shot("church-clergy-line");
    await v.page.getByRole("button", { name: /priest or deacon/ }).click(); await at(v.page, "role"); await v.page.waitForTimeout(300); await v.shot("role");
    await v.tap("Priest"); await at(v.page, "clergyWhere"); await v.page.waitForTimeout(300); await v.shot("clergy-where");
    await v.page.locator('[data-first-screen="clergyWhere"] button').filter({ hasText: /United States/ }).first().click(); await at(v.page, "clergyJurisdiction"); await v.page.waitForTimeout(300); await v.shot("clergy-jurisdiction");
    await v.page.locator('[data-first-screen="clergyJurisdiction"] button').first().click(); await at(v.page, "clergyParish"); await v.page.waitForTimeout(400); await v.shot("clergy-parish");
    await v.tap("Back"); await at(v.page, "clergyJurisdiction"); await v.tap("Back"); await at(v.page, "clergyWhere"); await v.tap("Back"); await at(v.page, "role"); await v.tap("Back"); await at(v.page, "church");
    await v.tap("Continue"); await at(v.page, "role");
    await v.tap("Layman"); await at(v.page, "intent"); await looking(v, "The councils"); await v.tap("Begin"); await v.page.waitForTimeout(1200);
    is(!said(v).some((x) => /clergy/i.test(x)), "the counts say who is ordained");
  },
  "a priest who thinks again": async (v) => {
    await toWhere(v); await where(v, "Orthodox"); await church(v, "oca");
    await v.page.getByRole("button", { name: /priest or deacon/ }).click(); await at(v.page, "role"); await v.page.waitForTimeout(300);
    await v.tap("Priest"); await at(v.page, "clergyWhere"); await v.page.waitForTimeout(300);
    await v.tap("Back"); await at(v.page, "role"); await v.tap("Back"); await at(v.page, "church"); await church(v, "back");
    await v.tap("Continue"); await at(v.page, "intent"); await looking(v, "The councils"); await v.tap("Begin"); await v.page.waitForTimeout(1200);
    is((await v.page.evaluate(() => localStorage.getItem("purify:role"))) === null, "a request for the seal is still waiting");
  },
  "a Church on the Old Calendar": async (v) => {
    await toWhere(v); await where(v, "Catholic"); const before = await line(v);
    await v.page.locator('[data-first-screen="church"] input').fill("serb"); await v.page.waitForTimeout(200);
    is((await v.page.locator("[data-church-answer]").count()) >= 1, "the search finds nothing"); await v.shot("search");
    await church(v, "serbian").catch(() => church(v, "serbia")); const then = await line(v); await v.shot("church-old");
    is(before !== then, `the day did not move: ${then}`);
    await v.tap("Continue"); await at(v.page, "intent"); await looking(v, "Fasts and feasts"); await v.tap("Skip"); await ends(v, "/prayers/today"); await v.shot("today-old");
    return `${before}  ->  ${then}`;
  },
  "every Skip": async (v0, b) => {
    const out = [];
    for (const where_ of ["background", "church", "intent", "week"]) {
      const v = where_ === "background" ? v0 : await begin(b, v0.kind);
      await toWhere(v);
      if (where_ !== "background") await where(v, "Just curious");
      if (where_ === "intent" || where_ === "week") { await church(v, "not-yet"); await v.tap("Continue"); await at(v.page, "intent"); }
      if (where_ === "week") await looking(v, "Daily quiet");
      await v.tap("Skip"); await ends(v, "/prayers/today");
      out.push(said(v).at(-1));
      await v.page.goto(`${v.site}/`); await v.page.waitForTimeout(1200); is(!(await step(v.page)), "asked again after a skip");
      if (v !== v0) { is(!v.errors.length, v.errors.join()); await v.ctx.close(); }
    }
    is(out.join() === "skipped:background,skipped:church,skipped:intent,finished:none/inquirer/quiet/false", `counted ${out}`);
    return out.join("  ");
  },
  "back from every step": async (v) => {
    await toWhere(v); await where(v, "Protestant"); await church(v, "oca"); await v.tap("Continue"); await at(v.page, "intent"); await looking(v, "Study", "Daily quiet");
    const back = async (to) => { await v.tap("Back"); await at(v.page, to); };
    await back("intent"); is((await v.page.locator('.ob-pick[aria-pressed="true"]').count()) === 2, "the picks are gone");
    await back("church"); is(await v.page.locator('[data-church-answer="oca"]').getAttribute("aria-pressed") === "true", "the Church is gone");
    await back("background"); is(await v.page.locator('.ob-pill[aria-pressed="true"]').textContent() === "Protestant", "the answer is gone");
    await back("account");
    if (v.kind === "computer") { await back("prayer"); await v.tap("Not now"); await at(v.page, "account"); await back("prayer"); await v.tap("Back"); await v.page.waitForTimeout(900); is(!(await step(v.page)) && new URL(v.page.url()).pathname === "/", "back from the first is not the front page"); await openPurify(v); }
    const steps = said(v).filter((x) => x.startsWith("step:"));
    if (v.kind === "phone") is(new Set(steps).size === steps.length, `counted twice: ${steps}`);
  },
  "loaded again on every step": async (v) => {
    const again = async (name) => { await v.page.reload({ waitUntil: "load" }); await at(v.page, name, 20_000); };
    if (v.kind === "computer") { await again("prayer"); await v.tap("Amen"); await at(v.page, "account"); }
    await again("account"); await v.tap("Continue without an account"); await at(v.page, "background");
    await again("background"); await where(v, "Catholic"); await again("church"); await church(v, "not-yet"); await again("church");
    is(await v.page.locator('[data-church-answer="not-yet"]').getAttribute("aria-pressed") === "true", "the answer is gone");
    await v.tap("Continue"); await at(v.page, "intent"); await v.tap("The Liturgy"); await again("intent"); await v.tap(/^Continue with/); await at(v.page, "week"); await again("week");
    const d = await days(v); is(d.length === 7, "no week"); await v.tap("Begin"); await v.page.waitForTimeout(2500);
    const steps = said(v).filter((x) => x.startsWith("step:"));
    is(new Set(steps).size === steps.length, `counted twice: ${steps}`);
    return d.join(" | ");
  },
};
const STILL = {
  "less motion": async (v) => {
    // The browser's own setting is what keeps it still, and the website says so once, over whatever is open.
    const keepOff = v.page.getByRole("button", { name: "Keep off" });
    if (await keepOff.waitFor({ timeout: 4000 }).then(() => true, () => false)) await keepOff.click();
    if (v.kind === "computer") {
      await v.tap("Amen"); await at(v.page, "finish"); await v.page.waitForTimeout(250); await v.shot("finish-still"); await v.page.locator('[data-first-screen="finish"] button').click(); await at(v.page, "account");
    }
    const moving = [];
    const look = async (n) => moving.push(...(await v.page.evaluate((n) => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.target?.closest?.("[data-first-steps]") && a.effect.getComputedTiming().duration > 1).map((a) => `${n}:${a.animationName ?? a.transitionProperty}`), n)));
    await look("account"); await v.tap("Continue without an account"); await at(v.page, "background"); await look("background"); await where(v, "Catholic"); await look("church");
    await church(v, "oca"); await v.tap("Continue"); await at(v.page, "intent"); await look("intent"); await looking(v, "Study"); await look("week"); await v.shot("week-still");
    return moving.length ? `STILL MOVING ${[...new Set(moving)].join(", ")}` : "nothing moves";
  },
};

const b = await launch();
let failed = 0;
const jobs = [];
for (const kind of Object.keys(DEVICES)) for (const [name, walk] of Object.entries({ ...ROADS, ...STILL })) if (!ONLY || `${kind} ${name}`.includes(ONLY)) jobs.push([kind, name, walk]);
await Promise.all([0, 1, 2].map(async () => {
  for (let job; (job = jobs.shift()); ) {
    const [kind, name, walk] = job;
    let v = null;
    try {
      v = await begin(b, kind, { still: name in STILL, mail: /its mail/.test(name) });
      const what = await walk(v, b);
      is(!v.errors.length, `page errors: ${v.errors.join(" / ")}`);
      console.log(`ok    ${kind}, ${name}${what ? `\n        ${what}` : ""}\n        ${said(v).join("  ")}`);
      if (args.includes("--kept")) console.log(await kept(v));
    } catch (e) {
      failed++;
      console.log(`FAIL  ${kind}, ${name}: at ${v ? await step(v.page).catch(() => "?") : "?"} ${v?.page.url()}: ${String(e.message).split("\n")[0]}\n        ${v ? said(v).join("  ") : ""}`);
      if (SHOTS && v) await v.page.screenshot({ path: `${SHOTS}/FAIL-${kind}-${name.replace(/ /g, "-")}.png` }).catch(() => {});
    }
    await v?.ctx.close();
  }
}));
await b.close();
console.log(failed ? `${failed} failed` : "all walked");
process.exitCode = failed ? 1 : 0;

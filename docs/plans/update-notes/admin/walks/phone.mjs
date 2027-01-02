// Settings, Notifications (N55), in the app's own export, opened as Ven's phone opens it: 434 by 964, an Android phone whose
// notifications' part is stood in for. It answers the phone's question as it is told to, and gives a made-up address, or none.
// Nothing reaches a network, and no notice is sent.
//
//   APP_OUT=<the export> PICS=<a folder> node docs/plans/update-notes/admin/walks/phone.mjs <part>
//
//   use    every switch with a finger: on, off, the time, the phone that says no and the way to its settings, a silent phone
//   looks  the house's rules (checkMock, with pixels) on the page in all 22 looks, lit and dark and blocked
//   see    pictures: all 22 looks, and the page in Arabic, in large letters, narrow, on its side, on a tablet, with motion off
//   alone  a reader with no account (a test build alone): Settings' row, the days' switch, and the way to sign in
//
// The export is cut with `node scripts/gate/export.mjs --platform android [--test-build]`. How to read the rest: README.md.
import path from "node:path";

import { HIS, OUT, PICS, TREE, asReader, go, launch, openApp, serveLikeTheShell, NATIVE_UA, sheet, still } from "../../system/checks/lib.mjs";
import { notificationAnswers, remindersOn, withThePhone } from "./phone-part.mjs";

const PART = process.argv[2] ?? "use";
const PAGE = "/account/notifications/";
const { checkMock, EVERY, printMockCheck } = await import(`${TREE}/scripts/mock-check.mjs`);

let bad = 0;
const say = (ok, what) => {
  if (!ok) bad += 1;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
};

/** One made-up reader's rows, and what the server was told. */
const house = (settings = {}) => ({ settings: { pushCommunity: false, pushShop: false, pushUpdates: false, calendar: "new", ...settings }, device: null, writes: [] });

async function open(browser, o = {}) {
  const { w = HIS.w, h = HIS.h, top = HIS.top, foot = HIS.foot, scale = 1, look = "default", lang = "en", letters = null, says = "granted", already = "prompt", address = true, shut = false, at = house(), store = {}, day = "2027-01-02", time = "09:20", reduce = false } = o;
  const now = Date.parse(`${day}T${time}:00-05:00`);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, isMobile: true, hasTouch: true, userAgent: NATIVE_UA, colorScheme: "dark", locale: lang === "en" ? "en-US" : lang, timezoneId: "America/New_York", serviceWorkers: "block" });
  await serveLikeTheShell(ctx, OUT, {});
  const answers = notificationAnswers();
  const profile = () => ({ ...answers["/api/profile/me"].profile, settings: { ...answers["/api/profile/me"].profile.settings, ...at.settings } });
  const email = { ...answers["/api/email/preferences"] };
  await asReader(ctx, now, {
    look,
    lang,
    reduce,
    store,
    answers: {
      "/api/profile/me": (u, q) => {
        if (q.method() === "PUT") {
          const patch = JSON.parse(q.postData());
          at.writes.push(["profile", patch]);
          Object.assign(at.settings, patch);
        }
        return { state: "ok", ok: true, profile: profile() };
      },
      "/api/push/device": (u, q) => {
        const body = q.postData() ? JSON.parse(q.postData()) : {};
        if (q.method() === "DELETE") at.device = null;
        else at.device = { morning: "morningTime" in body ? body.morningTime : (at.device?.morning ?? "07:00"), evening: "eveningTime" in body ? body.eveningTime : (at.device?.evening ?? "21:00") };
        at.writes.push(["phone", q.method(), { morning: body.morningTime, evening: body.eveningTime }]);
        return { ok: true };
      },
      "/api/email/preferences": (u, q) => {
        if (q.method() === "PUT") Object.assign(email, JSON.parse(q.postData()));
        return email;
      },
    },
  });
  await withThePhone(ctx, { says, already, address, shut });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 200)));
  await page.clock.setFixedTime(new Date(now));
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, topMax: top, bottom: foot, bottomMax: foot, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
  if (letters)
    await ctx.addInitScript((v) => {
      const set = () => {
        const s = document.documentElement?.style;
        s?.setProperty("-webkit-text-size-adjust", `${v * 100}%`);
        s?.setProperty("--letters", String(v));
      };
      set();
      document.addEventListener("DOMContentLoaded", () => {
        set();
        window.dispatchEvent(new Event("purify:letters"));
      });
    }, letters);
  await go(page, PAGE);
  await page.waitForTimeout(1600);
  await page.waitForFunction(() => document.querySelector('#reminders [role="switch"]:not([aria-disabled])') && !document.querySelector("#alerts[aria-busy]"), null, { timeout: 15000 }).catch(() => say(false, "the page never finished reading the phone"));
  await still(page);
  const sw = (name) => page.getByRole("switch", { name, exact: true });
  return { ctx, page, at, sw, errors };
}

const on = async (l) => (await l.getAttribute("aria-checked")) === "true";
async function becomes(l, want, ms = 8000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if ((await l.count()) && (await l.getAttribute("aria-checked")) === String(want) && (await l.getAttribute("aria-disabled")) !== "true") return true;
    await new Promise((r) => setTimeout(r, 60));
  }
  return false;
}
const phone = (page) => page.evaluate(() => ({ asked: window.__phone.asked, settings: window.__phone.settings, laid: window.__phone.laid }));
/** Feasts and fasts on, as the device keeps it. Nothing of it is seen in an export that is not a test build. */
const DAYS_ON = { "purify:push.church-days": "1" };

const STATES = {
  lit: { already: "granted", store: { ...remindersOn("07:00", "21:00"), ...DAYS_ON }, at: () => house({ pushCommunity: true, pushUpdates: true }) },
  dark: {},
  blocked: { already: "denied", says: "denied" },
};

const browser = await launch();

if (PART === "use") {
  {
    console.log("\n== a phone that says yes");
    const { ctx, page, at, sw, errors } = await open(browser);
    const [morning, evening, community, shop, updates] = ["Morning prayer", "Evening prayer", "Community", "Shop", "Updates"].map(sw);
    say(!(await on(morning)) && !(await on(evening)) && !(await on(community)) && !(await on(shop)) && !(await on(updates)), "a new reader: all five are off");
    await shop.tap();
    say((await becomes(shop, true)) && at.device?.morning === null && at.device?.evening === null && at.settings.pushShop === true && (await phone(page)).asked === 1, "the shop alone: the phone asks once, and comes with no prayer time");
    say(!(await on(morning)) && !(await on(evening)), "and no prayer comes on by itself");
    await evening.tap();
    say((await becomes(evening, true)) && at.device?.evening === "21:00" && at.device?.morning === null, "then the evening: at nine, and not the morning");
    await page.locator('#reminders input[type="time"]').fill("20:34");
    await page.waitForTimeout(1100);
    say(at.device?.evening === "20:30" && (await page.locator('#reminders input[type="time"]').inputValue()) === "20:30", "a new time is kept at its ten minutes");
    await evening.tap();
    say((await becomes(evening, false)) && at.device !== null && at.device.evening === null && (await on(shop)), "the evening off: the phone stays, for the shop");
    await shop.tap();
    say((await becomes(shop, false)) && at.device === null, "the last one off: the phone is let go");
    say((await phone(page)).asked === 1, "the phone was asked once in all");
    say(errors.length === 0, `nothing broke in the page${errors.length ? `: ${errors.join("; ")}` : ""}`);
    await ctx.close();
  }
  {
    console.log("\n== a phone that says no");
    const { ctx, page, at, sw } = await open(browser, { says: "denied" });
    await sw("Morning prayer").tap();
    const card = page.getByText("Notifications are off on this device");
    await card.waitFor({ timeout: 8000 }).catch(() => {});
    say((await card.count()) === 1 && at.device === null && (await becomes(sw("Morning prayer"), false)), "it stays off, and the card over the two says why, once");
    await page.getByRole("button", { name: "Open settings", exact: true }).tap();
    await page.waitForTimeout(300);
    say((await phone(page)).settings === 1, "its button opens the phone's own settings");
    await page.screenshot({ path: path.join(PICS, "phone-says-no.png") });
    // The reader allows it there, and comes back.
    await page.evaluate(() => {
      window.__phone.says = "granted";
      localStorage.setItem("walk:says", "granted");
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(900);
    say((await card.count()) === 0, "back from there with a yes: the card is gone");
    await sw("Morning prayer").tap();
    say((await becomes(sw("Morning prayer"), true)) && at.device?.morning === "07:00", "and the morning comes on");
    await ctx.close();
  }
  {
    console.log("\n== a phone that never gives its address");
    const { ctx, page, at, sw } = await open(browser, { address: false });
    await sw("Evening prayer").tap();
    await page.waitForTimeout(400);
    say((await sw("Evening prayer").getAttribute("aria-busy")) === "true", "while it is asked, the switch stands between the two");
    await page.getByText("Reminders could not be turned on just now.").waitFor({ timeout: 20000 }).catch(() => {});
    say((await becomes(sw("Evening prayer"), false)) && at.device === null && (await page.getByText("Reminders could not be turned on just now.").count()) === 1, "it goes back to off, and the line under the two says so");
    await ctx.close();
  }
  {
    console.log("\n== no signal");
    const { ctx, page, at, sw, errors } = await open(browser, { already: "granted", store: remindersOn("07:00", "21:00"), at: { ...house(), device: { morning: "07:00", evening: "21:00" } } });
    let away = false;
    await ctx.route(/\/api\/(push\/device|profile\/me)/, (route) => (away ? route.abort("internetdisconnected") : route.fallback()));
    const signal = async (there) => {
      away = !there;
      await ctx.setOffline(!there);
    };
    const waits = page.getByText("Waiting for a signal", { exact: true });
    await signal(false);
    await sw("Evening prayer").tap();
    say((await becomes(sw("Evening prayer"), false)) && (await waits.isVisible()) && at.device.evening === "21:00", "the evening off: it is off here, and the page says that it waits for a signal");
    await page.screenshot({ path: path.join(PICS, "no-signal.png") });
    await signal(true);
    await waits.waitFor({ state: "hidden", timeout: 8000 }).catch(() => {});
    say(at.device.evening === null && at.device.morning === "07:00" && (await waits.count()) === 0, "the signal is back: the website hears it with nothing tapped, and the line goes");
    await signal(false);
    await sw("Morning prayer").tap();
    say((await becomes(sw("Morning prayer"), false)) && (await waits.isVisible()), "the last one off, with no signal again: the same");
    await signal(true);
    await waits.waitFor({ state: "hidden", timeout: 8000 }).catch(() => {});
    say(at.device?.morning == null && at.device?.evening == null, "and the phone is asked for nothing any more");
    say(errors.length === 0, `nothing broke in the page${errors.length ? `: ${errors.join("; ")}` : ""}`);
    await ctx.close();
  }
  {
    console.log("\n== Feasts and fasts, which the phone says by itself");
    const days = (o) => open(browser, o).then((p) => ({ ...p, row: p.sw("Feasts and fasts"), leaf: p.page.locator(".day-leaf") }));
    const a = await days();
    if (await a.row.count()) {
      say(!(await on(a.row)) && /Jan\s*6/.test(await a.leaf.innerText()) && (await a.row.innerText()).includes("Next: \u2068The Theophany of our Lord\u2069"), "a new reader: off, and it shows the next one");
      await a.row.tap();
      say(await becomes(a.row, true), "on");
      const { laid, asked } = await phone(a.page);
      const first = laid[0];
      say(asked === 1 && laid.length === 18 && new Set(laid.map((n) => n.id)).size === 18, `the phone asks once, and holds the year: ${laid.length}`);
      say(first.title === "The Theophany of our Lord" && first.body === "The Church keeps it on Wednesday." && first.schedule.at === "2027-01-05T23:00:00.000Z", "the first at six in the evening of January 5, where the reader is");
      say(a.at.writes.length === 0, "and nothing was told to anyone");
      await a.sw("Evening prayer").tap();
      say((await becomes(a.sw("Evening prayer"), true)) && (await phone(a.page)).asked === 1, "a prayer after it: the phone is not asked again");
      await a.row.tap();
      say((await becomes(a.row, false)) && (await phone(a.page)).laid.length === 0 && (await on(a.sw("Evening prayer"))), "off: the phone holds none of them, and the prayer stays");
      say(a.errors.length === 0, `nothing broke in the page${a.errors.length ? `: ${a.errors.join("; ")}` : ""}`);
      await a.ctx.close();

      const b = await days({ store: { "purify:calendar.style": "old" } });
      say(/Jan\s*7/.test(await b.leaf.innerText()) && (await b.row.innerText()).includes("The Nativity of our Lord Jesus Christ"), "by the Old Calendar: the Nativity, on January 7");
      await b.ctx.close();

      const c = await days({ says: "denied" });
      await c.row.tap();
      await c.page.getByText("Notifications are off on this device").waitFor({ timeout: 8000 }).catch(() => {});
      say((await becomes(c.row, false)) && (await c.page.getByText("Notifications are off on this device").count()) === 1 && (await phone(c.page)).laid.length === 0, "a phone that says no: off, and the card over the tiles says why, once");
      await c.ctx.close();

      const d = await days({ already: "granted", shut: true });
      await d.row.tap();
      await d.page.waitForTimeout(400);
      say(!(await on(d.row)) && (await d.row.innerText()).includes("Notifications are off on this device"), "these alone shut in the phone's settings: its own row says so");
      await d.ctx.close();

      const e = await days({ already: "granted", store: DAYS_ON, time: "18:01", day: "2027-01-05" });
      await e.page.waitForFunction(() => window.__phone.laid.length > 0, null, { timeout: 8000 }).catch(() => {});
      say((await on(e.row)) && (await phone(e.page)).laid[0]?.title === "The Meeting of our Lord in the Temple" && /Feb\s*2/.test(await e.leaf.innerText()), "once the evening has come, the next one stands there, and the app has laid the year again by itself");
      await e.ctx.close();
    } else {
      console.log("     (not in this export: it stands in a test build alone, until his priest has read it)");
      await a.ctx.close();
    }
  }
  {
    console.log("\n== opened again, everything on");
    const { ctx, page, sw } = await open(browser, STATES_OPEN("lit"));
    say((await on(sw("Morning prayer"))) && (await on(sw("Evening prayer"))) && (await on(sw("Community"))) && !(await on(sw("Shop"))) && (await on(sw("Updates"))), "it opens as it was left");
    await page.screenshot({ path: path.join(PICS, "lit.png"), fullPage: true });
    await ctx.close();
  }
}

function STATES_OPEN(name) {
  const s = STATES[name];
  return { ...s, ...(s.at ? { at: s.at() } : {}) };
}

if (PART === "looks") {
  for (const name of Object.keys(STATES)) {
    const { ctx, page } = await open(browser, STATES_OPEN(name));
    const r = await checkMock(page, "main, #main", { palettes: EVERY, pixels: true });
    say(r.failures.length === 0 && r.unmeasured.length === 0, `${name}: the house's rules in ${EVERY.length} looks`);
    if (r.failures.length || r.unmeasured.length) printMockCheck(r, name);
    await ctx.close();
  }
}

if (PART === "see") {
  const files = [];
  for (const [name, mode, preset] of EVERY) {
    const look = preset || mode || "default";
    const { ctx, page } = await open(browser, { ...STATES_OPEN("lit"), store: { ...remindersOn(null, "21:00"), ...DAYS_ON }, look });
    const f = path.join(PICS, `look-${look}.png`);
    await page.screenshot({ path: f });
    files.push([name, f]);
    await ctx.close();
  }
  await sheet(browser, files.slice(0, 12), path.join(PICS, "looks-1.png"), { cols: 6, w: 330, cap: 733 });
  await sheet(browser, files.slice(12), path.join(PICS, "looks-2.png"), { cols: 5, w: 330, cap: 733 });
  const ways = [
    ["arabic", { lang: "ar" }],
    ["german", { lang: "de" }],
    ["letters 1.35", { letters: 1.35 }],
    ["360, letters 1.35", { w: 360, h: 740, top: 24, foot: 24, letters: 1.35 }],
    ["360", { w: 360, h: 740, top: 24, foot: 24 }],
    ["motion off", { reduce: true }],
    ["on its side", { w: 964, h: 434, top: 24, foot: 24 }],
    ["a tablet", { w: 834, h: 1194, top: 24, foot: 20 }],
  ];
  for (const look of ["default", "parchment"]) {
    const some = [];
    for (const [name, o] of ways) {
      const { ctx, page } = await open(browser, { ...STATES_OPEN("lit"), store: { ...remindersOn("07:00", null), ...DAYS_ON }, look, ...o });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      say(wide <= 0, `${name}, ${look}: nothing runs over the width`);
      const f = path.join(PICS, `way-${look}-${name.replace(/\W+/g, "-")}.png`);
      await page.screenshot({ path: f, fullPage: true });
      some.push([name, f]);
      await ctx.close();
    }
    await sheet(browser, some, path.join(PICS, `ways-${look}.png`), { cols: 4, w: 434, cap: 1400 });
  }
}

if (PART === "alone") {
  const DAYS = "Feasts and fasts";
  /** The app as it stands on a phone where nobody is signed in. */
  const nobody = async (to, { says = "granted", already = "prompt", store = {}, look = "default", lang = "en", ...o } = {}) => {
    const r = await openApp(browser, to, { reader: null, plus: false, day: "2027-01-02", scale: 1, look, lang, store, before: (ctx, page) => (page ? null : withThePhone(ctx, { says, already })), ...o });
    return { ...r, row: r.page.getByRole("switch", { name: DAYS, exact: true }), said: r.said.filter((x) => x.startsWith("THROWN")) };
  };
  const at = (page) => new URL(page.url()).pathname.replace(/\/$/, "");
  const card = (page) => page.getByText("Notifications are off on this device");
  {
    console.log("\n== from Settings, with no account");
    const { ctx, page, row, said, asked } = await nobody("/settings/");
    const door = page.getByRole("link", { name: "Notifications" });
    say((await door.count()) === 1 && (await door.innerText()).includes(DAYS), "Settings has the row, and its line says what is behind it");
    await page.screenshot({ path: path.join(PICS, "alone-settings.png") });
    await door.tap();
    await row.waitFor({ timeout: 8000 }).catch(() => {});
    await still(page);
    say(at(page) === "/account/notifications" && (await page.getByRole("switch").count()) === 1 && !(await on(row)), "it opens the page with the one switch, off");
    say((await page.getByRole("link", { name: "Sign in" }).count()) === 1 && (await page.getByText("Morning prayer").count()) === 0, "under it the way to sign in, and none of what needs an account");
    await row.tap();
    say((await becomes(row, true)) && (await phone(page)).laid.length === 18 && (await phone(page)).asked === 1, "on: the phone asks once, and holds the year");
    await page.screenshot({ path: path.join(PICS, "alone-on.png") });
    await row.tap();
    say((await becomes(row, false)) && (await phone(page)).laid.length === 0, "off: it holds none of them");
    say(!asked.some((x) => /\/api\/(push|profile\/me|email)/.test(x)), "and nothing was asked of an account");
    say(said.length === 0, `nothing broke in the page${said.length ? `: ${said.join("; ")}` : ""}`);
    await page.getByRole("link", { name: "Sign in" }).tap();
    await page.waitForTimeout(1200);
    say(at(page) === "/signin" && new URL(page.url()).searchParams.get("next") === "/account/notifications", "Sign in leads there, and back to this page after it");
    await ctx.close();
  }
  {
    console.log("\n== turned on, then signed out (find 11 of Android 130)");
    const { ctx, page, row } = await nobody("/account/notifications/", { already: "granted", store: DAYS_ON });
    await page.waitForFunction(() => window.__phone.laid.length > 0, null, { timeout: 8000 }).catch(() => {});
    say((await becomes(row, true)) && (await phone(page)).laid.length === 18, "the switch stands there, on, as the phone keeps them");
    await row.tap();
    say((await becomes(row, false)) && (await phone(page)).laid.length === 0, "and one tap ends them");
    await ctx.close();
  }
  {
    console.log("\n== a phone that says no");
    const { ctx, page, row } = await nobody("/account/notifications/", { says: "denied" });
    say((await card(page).count()) === 0, "never asked: no card");
    await row.tap();
    await card(page).waitFor({ timeout: 8000 }).catch(() => {});
    say((await becomes(row, false)) && (await card(page).count()) === 1, "asked and refused: off, and the card says why, once");
    await page.screenshot({ path: path.join(PICS, "alone-says-no.png") });
    await page.getByRole("button", { name: "Open settings", exact: true }).tap();
    await page.waitForTimeout(300);
    say((await phone(page)).settings === 1, "its button opens the phone's own settings");
    await ctx.close();
    const b = await nobody("/account/notifications/", { already: "denied", says: "denied" });
    say((await card(b.page).count()) === 1, "opened again: the card stands there at once");
    await b.ctx.close();
  }
  {
    console.log("\n== the account's other screens");
    for (const to of ["/account/security/", "/account/data/", "/account/profile/"]) {
      const { ctx, page } = await nobody(to);
      await page.waitForURL((u) => u.pathname.startsWith("/signin"), { timeout: 8000 }).catch(() => {});
      say(at(page) === "/signin", `${to} still leads to sign in`);
      await ctx.close();
    }
  }
  {
    console.log("\n== the house's rules");
    for (const [name, o] of [["off", {}], ["on", { already: "granted", store: DAYS_ON }], ["blocked", { already: "denied", says: "denied" }]]) {
      const { ctx, page } = await nobody("/account/notifications/", o);
      const r = await checkMock(page, "main, #main", { palettes: EVERY, pixels: true });
      say(r.failures.length === 0 && r.unmeasured.length === 0, `${name}: in ${EVERY.length} looks`);
      if (r.failures.length || r.unmeasured.length) printMockCheck(r, name);
      await ctx.close();
    }
    const files = [];
    for (const [name, o] of [["Settings", { to: "/settings/" }], ["off", {}], ["on", { already: "granted", store: DAYS_ON }], ["blocked", { already: "denied", says: "denied" }], ["light", { look: "parchment", already: "granted", store: DAYS_ON }], ["arabic", { lang: "ar" }], ["greek, 360", { lang: "el", w: 360, h: 740, top: 24, foot: 24 }], ["letters 1.35", { letters: 1.35 }]]) {
      const { to = "/account/notifications/", ...rest } = o;
      const { ctx, page } = await nobody(to, rest);
      say((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${name}: nothing runs over the width`);
      const f = path.join(PICS, `alone-${name.replace(/\W+/g, "-")}.png`);
      await page.screenshot({ path: f });
      files.push([name, f]);
      await ctx.close();
    }
    await sheet(browser, files, path.join(PICS, "alone.png"), { cols: 4, w: 434, cap: 964 });
  }
}

await browser.close();
console.log(bad ? `\n${bad} FAILED` : "\nall as they should be");
process.exit(bad ? 1 : 0);

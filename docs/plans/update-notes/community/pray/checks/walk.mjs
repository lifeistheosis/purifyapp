// What a reader does in Pray together, done on the app's own export with a finger, at his phone's size: each step says what it found.
//   APP_TREE=… APP_OUT=<a test build's export> PICS=<folder> node walk.mjs [part,part]
//   WORN=1/3 node walk.mjs : and each state it stops at held to the design's own checker, in that third of the 22 looks.
// The made-up people keep what is done to them (sample.mjs). Nothing is sent anywhere, and the phone's own notices are stood in for.
import { withThePhone } from "../../../admin/walks/phone-part.mjs";
import { sleep } from "../../../system/checks/lib.mjs";
import { iphoneKeys, open, say, walk } from "../../checks/finger.mjs";
import { community, NOW } from "../../feed/checks/sample.mjs";
import { DAY, ID, praying } from "./sample.mjs";

const PRAY = "/community/#pray";
const start = (to = PRAY, o = {}, sampleOf = {}) => {
  const live = praying(sampleOf);
  return open(to, { ...live, answers: { ...community(NOW), ...live.answers } }, { day: DAY, ...o });
};
const page = (id) => `/campaigns/detail/?id=${id}`;
const person = (id) => `[data-person][href*="${id}"]`;
const back = "[data-mobile-topbar] button[aria-label=Back]";
const dots = (w) => w.tap("[data-mobile-topbar] button[aria-haspopup=dialog]", undefined, 800);
const radio = "[role=dialog] [role=radio]";
/** What the page wrote to the server. */
const writes = (w) => w.live.log.map((l) => `${l.do} ${l.to.replace("/api/", "")}`).join(", ");
const names = (w) => w.all("[data-people] .pray-person-name");
const said = (w) => w.text("[data-undo-bar]");

const PARTS = {
  // ── The board: two things, in one look
  async board(n) {
    const w = await start();
    say(n, (await w.text("#pray-nine")) === "Tonight at nine", "nine, with nobody counted", await w.text("#pray-nine"));
    const pray = await w.at("[data-nine-pray]"), tabs = await w.at("[data-tab-bar]"), first = await w.at("[data-person]");
    say(n, pray.bottom < tabs.top && first.top < tabs.top - 40, "Pray and the first of the people are on the first screen", `${Math.round(pray.bottom)}, ${Math.round(first.top)}, the bar at ${Math.round(tabs.top)}`);
    await w.pic("board");
    const four = await names(w);
    say(n, four.join(", ") === "For Sophia, For Peter, For Lydia, For Maria", "four stand there, the reader's own first, then their circle's", four.join(", "));
    await w.reach("[data-people-all]", undefined, 900);
    const whole = await names(w);
    say(n, whole.length === 10 && whole.at(-1) === "For Katerina" && !(await w.at("[data-people-all]")), "See all shows them in place, the one that is over last", whole.join(", "));
    say(n, !/\d+ (people|person)|prayed/i.test((await w.all("[data-people] > *")).join(" ")), "no number stands beside a name");
    await w.pic("board-whole");
    return w;
  },
  // ── A row into their page, and back to the same place
  async open(n) {
    const w = await start();
    await w.reach(person(ID.maria), undefined, 1);
    const from = await w.at(`${person(ID.maria)} img`);
    await sleep(120);
    const mid = await w.page.evaluate(() => ({ path: location.pathname, going: document.getAnimations().length }));
    await sleep(900);
    say(n, (await w.path()).includes(ID.maria), "a row opens their page", await w.path());
    say(n, mid.going > 0, "in one movement, which has begun at once", `${mid.going} moving after an eighth of a second`);
    say(n, (await w.text("#pray-name")) === "For Maria" && (await w.page.evaluate(() => scrollY)) === 0, "For Maria, from the top");
    const amen = await w.at("[data-amen]"), share = await w.at("[data-pray-share]"), tabs = await w.at("[data-tab-bar]");
    say(n, amen.bottom < tabs.top && share.bottom <= tabs.top + 1, "the prayer, Amen and Share are on one screen", `${Math.round(share.bottom)} of ${Math.round(tabs.top)}`);
    await w.pic("maria");
    await w.tap(back, undefined, 1000);
    const to = await w.at(`${person(ID.maria)} img`);
    say(n, (await w.path()).startsWith("/community") && Math.abs(to.top - from.top) <= 1, "Back gives the row where the thumb was", `${Math.round(from.top)} then ${Math.round(to.top)}`);
    return w;
  },
  // ── Amen: answered, and told to nobody
  async amen(n) {
    const w = await start();
    await w.reach(person(ID.maria), undefined, 1000);
    const icon = await w.at(".prayer-icon"), asked = w.asked.length;
    await w.tap("[data-amen]", undefined, 60);
    const still = await w.at(".prayer-icon");
    await sleep(1500);
    const after = await w.at(".prayer-icon");
    say(n, [still, after].every((p) => Math.abs(p.top - icon.top) <= 1 && Math.abs(p.h - icon.h) <= 1), "the icon stands still while all under it changes", `${Math.round(icon.top)}, ${Math.round(still.top)}, ${Math.round(after.top)}`);
    say(n, (await w.text("[data-pray-finish] h2")) === "Glory to God." && Boolean(await w.at("[data-pray-finish] svg")), "the cross, and Glory to God.");
    say(n, (await w.page.evaluate(() => document.activeElement?.textContent)) === "Glory to God.", "a screen reader is brought there");
    await w.pic("amen");
    say(n, w.asked.length === asked && w.live.log.length === 0, "nothing is sent, and nothing asked", w.asked.slice(asked).join(", "));
    await w.tap("[data-pray-done]", undefined, 1000);
    say(n, (await w.path()).startsWith("/community"), "Done goes back to the others", await w.path());
    return w;
  },
  // ── The name into the reader's own prayers, and out again
  async add(n) {
    const w = await start();
    await w.reach(person(ID.maria), undefined, 1000);
    await w.tap("[data-amen]", undefined, 1500);
    await w.tap("[data-pray-add]", undefined, 900);
    await w.pic("add");
    say(n, (await w.text("[data-campaign-join]")).includes("Prayed with the name: The Trisagion Prayers."), "its sheet says which prayer goes with the name", await w.text("[data-campaign-join]"));
    await w.tap("[data-join-keep]", undefined, 1000);
    say(n, Boolean(await said(w)) && (await w.text("[data-pray-add]")) === "In my prayers", "kept, said, and the page knows", `${await said(w)} / ${await w.text("[data-pray-add]")}`);
    say(n, writes(w) === `POST campaigns/${ID.maria}/join`, "one write, to the reader's own row", writes(w));
    await w.pic("added");
    await w.tap("[data-pray-done]", undefined, 1200);
    const first = (await names(w)).slice(0, 3);
    say(n, first.join(", ") === "For Sophia, For Peter, For Maria", "on the board they stand with the reader's own now", first.join(", "));
    say(n, (await w.text(person(ID.maria))).includes("In my prayers"), "and are said to be in their prayers", await w.text(person(ID.maria)));
    await w.reach(person(ID.maria), undefined, 1000);
    await dots(w);
    await w.tap("[data-pray-menu-add]", undefined, 1000);
    await w.tap("[data-join-leave]", undefined, 900);
    say(n, writes(w).endsWith(`DELETE campaigns/${ID.maria}/join`), "and taken out again from the three dots", writes(w));
    return w;
  },
  // ── Report, and Block
  async menu(n) {
    const w = await start();
    await w.reach("[data-people-all]", undefined, 900);
    await w.reach(person(ID.nicholas), undefined, 1000);
    await dots(w);
    await w.pic("menu");
    say(n, (await w.all("[data-pray-menu-sheet] .ui-row")).join(" | ").startsWith("Asked by Basil"), "who asked, and since when, stand in it", (await w.all("[data-pray-menu-sheet] .ui-row")).join(" | "));
    await w.tap("[data-pray-report]", undefined, 900);
    const off = await w.page.evaluate(() => document.querySelector("[data-report-send]").disabled);
    await w.tap(radio, 0, 400);
    await w.pic("report");
    await w.tap("[data-report-send]", undefined, 1000);
    say(n, off && writes(w) === `POST campaigns/${ID.nicholas}/report`, "a report goes with its reason, never without", writes(w));
    say(n, Boolean(await said(w)), "and it says so", await said(w));
    await dots(w);
    await w.tap("[data-pray-block]", undefined, 900);
    await w.pic("block");
    await w.tap("[role=dialog] button, [role=alertdialog] button", "Block", 1200);
    say(n, writes(w).endsWith("POST community/block") && (await w.path()).startsWith("/community"), "Block asks first, and goes back to the board", `${writes(w)}; ${await w.path()}`);
    return w;
  },
  // ── One's own: changed, ended, asked again
  async own(n) {
    const w = await start();
    await w.reach(person(ID.own), undefined, 1000);
    await dots(w);
    await w.pic("menu-own");
    await w.tap("[data-pray-change]", undefined, 1000);
    await w.pic("change");
    say(n, Boolean(await w.at("[data-campaign-title-locked]")) && !(await w.at("[data-campaign-change] input")), "the name is shown, and is no field");
    await w.page.fill("#campaign-change-words", "She began her work, and the people are kind.");
    await w.tap("[data-campaign-pictures-choice] button", 2, 300);
    await w.reach("[data-campaign-change-save]", undefined, 1200);
    const body = w.live.log.at(-1);
    say(n, body?.words === "She began her work, and the people are kind." && Boolean(body?.banner), "the words and the icon are changed", JSON.stringify(body));
    say(n, (await w.text("[data-pray-face]")).includes("the people are kind") && Boolean(await said(w)), "the page shows them, and says so", await said(w));
    await dots(w);
    await w.tap("[data-pray-end]", undefined, 900);
    await w.pic("end");
    await w.tap("[data-pray-end-now]", undefined, 1200);
    say(n, w.live.log.at(-1)?.do === "PATCH" && Boolean(await w.at("[data-pray-again]")) && !(await w.at("[data-amen]")), "ended, and can be asked again", await w.text("[data-pray-facts]"));
    await w.pic("ended");
    await w.tap("[data-pray-again]", undefined, 1500);
    const again = await w.page.evaluate(() => ({ name: document.querySelector("#ask-name")?.value, words: document.querySelector("#ask-words")?.value, ticks: document.querySelectorAll("[data-ask-part=blessing] [aria-checked=true], [data-ask-part=rules] [aria-checked=true], [data-ask-part=terms] [aria-checked=true]").length }));
    say(n, again.name === "Sophia" && again.words.includes("the people are kind") && again.ticks === 0, "asked again with what it had, and no tick carried over", JSON.stringify(again));
    await w.pic("again");
    return w;
  },
  // ── One that a moderator has not read yet
  async held(n) {
    const w = await start(PRAY);
    say(n, (await w.text(person(ID.held))).includes("Waiting for a moderator"), "on the board it says that it waits", await w.text(person(ID.held)));
    await w.reach(person(ID.held), undefined, 1000);
    say(n, !(await w.at("[data-pray-share]")), "it has no Share: its link opens for nobody else");
    await w.pic("held");
    await dots(w);
    await w.tap("[data-pray-take-down]", undefined, 900);
    await w.pic("take-down");
    const yes = (await w.all("[role=dialog] button, [role=alertdialog] button")).find((t) => /take it down/i.test(t));
    await w.tap("[role=dialog] button, [role=alertdialog] button", yes, 1300);
    say(n, w.live.log.at(-1)?.do === "DELETE" && !(await names(w)).includes("For Peter"), "taken down, it is gone from the board", `${writes(w)}; ${(await names(w)).join(", ")}`);
    return w;
  },
  // ── Words that may mean their writer is in danger: the line with the numbers stays, before Amen and after it
  async danger(n) {
    const w = await start(page(ID.danger));
    const line = () => w.at("[data-campaign-safety=first]");
    say(n, /call your local emergency number/.test((await w.text("[data-campaign-safety=first]")) ?? ""), "its writer is told where help is", await w.text("[data-campaign-safety=first]"));
    await w.pic("danger");
    await w.reach("[data-amen]", undefined, 1600);
    const at = await line(), tabs = await w.at("[data-tab-bar]"), glory = await w.at("[data-pray-finish] h2");
    say(n, Boolean(at) && at.top >= glory.bottom + 8 && at.bottom < tabs.top, "and it is still there, in sight, once the prayer is said", at ? `${Math.round(glory.bottom)}, ${Math.round(at.top)} to ${Math.round(at.bottom)} of ${Math.round(tabs.top)}` : "gone");
    await w.pic("danger-amen");
    return w;
  },
  // ── The icons one may choose, where the need's own is not one of the prayer book's eight
  async icons(n) {
    const w = await start(page(ID.own), {}, { own: "thanksgiving" });
    await dots(w);
    await w.tap("[data-pray-change]", undefined, 1000);
    const tiles = await w.page.evaluate(() => [...document.querySelectorAll("[data-campaign-pictures-choice] [role=radio]")].map((e) => [e.getAttribute("aria-label"), e.getAttribute("aria-checked"), Math.round(e.getBoundingClientRect().width)]));
    say(n, tiles.length === 9 && tiles[0][0] === "The Mystical Supper" && tiles[0][1] === "true" && tiles.every((x) => x[2] >= 44), "the one it wears stands first and is the chosen one", tiles.map((x) => x.join(" ")).join(", "));
    await w.pic("icons");
    return w;
  },
  // ── With the keys: into a sheet, round inside it, and back to what opened it
  async tab(n) {
    const w = await start(page(ID.maria));
    const on = () => w.page.evaluate(() => { const e = document.activeElement; return { inside: Boolean(e?.closest("[role=dialog]")), name: e?.getAttribute("aria-label") ?? e?.textContent ?? "" }; });
    await w.page.focus("[data-mobile-topbar] button[aria-haspopup=dialog]");
    await w.page.keyboard.press("Enter");
    await sleep(800);
    const went = [await on()];
    for (let k = 0; k < 12; k++) { await w.page.keyboard.press(k > 8 ? "Shift+Tab" : "Tab"); went.push(await on()); }
    say(n, went.every((x) => x.inside), "twelve Tabs, and none leaves the sheet", [...new Set(went.map((x) => x.name.slice(0, 24)))].join(" | "));
    await w.page.keyboard.press("Escape");
    await sleep(800);
    say(n, !(await w.at("[role=dialog]")) && /more/i.test((await on()).name), "Escape puts it away, and the keys are back on the three dots", (await on()).name);
    await w.page.focus("[data-amen]");
    await w.page.keyboard.press("Enter");
    await sleep(1300);
    say(n, (await on()).name === "Glory to God.", "Enter on Amen prays", (await on()).name);
    return w;
  },
  // ── A page of it whose door is shut, or cannot be asked: a bar, a way back, and why
  async shut(n) {
    for (const [open_, state] of [[{ __status: 404 }, "closed"], [{ __status: 503 }, "unreached"]]) {
      const live = praying();
      const w = await open(page(ID.maria), { ...live, answers: { ...community(NOW), ...live.answers, "/api/campaigns/open": open_ } }, { day: DAY });
      const words = await w.at("[data-campaigns-closed]"), bar = await w.at(back);
      say(n, Boolean(await w.at(`[data-campaigns-closed=${state}]`)) && Boolean(bar) && bar.top > 40 && bar.top < 70 && !(await w.at("[data-pray-face]")), `${state}: said, under a bar with its way back`, `${await w.text("[data-campaigns-closed]")} (${Math.round(words?.top ?? 0)}, the bar at ${Math.round(bar?.top ?? 0)})`);
      await w.pic(`door-${state}`);
      if (state === "unreached") return w;
      await w.ctx.close();
    }
  },
  // ── Asking: what is missing, each choice, and sent
  async ask(n) {
    const w = await start(PRAY);
    await w.tap("[data-ask]", undefined, 1100);
    say(n, (await w.path()).startsWith("/campaigns/new"), "Ask for prayers opens its page", await w.path());
    const press = () => w.reach("[data-ask-send]", undefined, 900), needed = () => w.page.evaluate(() => document.querySelector("[data-ask-needed]")?.closest("[data-ask-part]")?.dataset.askPart ?? null);
    const sees = async () => { const p = await w.at("[data-ask-needed]"); return Boolean(p) && p.top > 90 && p.bottom < 860; };
    await press();
    say(n, (await needed()) === "name" && (await sees()) && (await w.page.evaluate(() => document.activeElement?.id)) === "ask-name", "pressed too soon, it goes to the name and says so");
    await w.pic("needed");
    await w.page.keyboard.type("Irene", { delay: 8 });
    say(n, (await needed()) === null, "the line goes as the name is typed");
    await press();
    say(n, (await needed()) === "kind" && (await sees()), "then to what it is for");
    await w.reach("[data-ask-row=kind]", undefined, 900);
    await w.pic("kind");
    await w.tap(radio, "An illness", 900);
    say(n, !(await w.at("[role=dialog]")) && (await w.text("[data-ask-row=kind]")) === "What for An illness", "one tap chooses, and puts the sheet away", await w.text("[data-ask-row=kind]"));
    await w.reach("[data-ask-row=length]", undefined, 900);
    await w.tap(radio, 4, 700);
    const open = await w.at("[role=dialog] .book-fold .ui-full");
    say(n, Boolean(open) && open.h >= 50, "a last day of their own folds open under the list");
    await w.tap("[role=dialog] .book-fold button", 1, 300);
    await w.pic("length");
    await w.tap("[role=dialog] .book-fold .ui-full", undefined, 900);
    say(n, /to January 16/.test(await w.text("[data-ask-row=length]")), "and a day more is a day more", await w.text("[data-ask-row=length]"));
    await w.reach("[data-ask-row=place]", undefined, 900);
    await w.pic("place");
    await w.tap("[data-campaign-place] button", undefined, 700);
    await w.page.keyboard.type("greece", { delay: 10 });
    await sleep(300);
    await w.pic("country");
    await w.tap("[role=option]", "Greece", 700);
    await w.page.fill("#ask-town", "Ioannina");
    await w.pic("town");
    await w.tap("[role=dialog] .ui-full", undefined, 900);
    say(n, (await w.text("[data-ask-row=place]")) .replace(/[\u2066-\u2069]/g, "") === "Place Ioannina, Greece", "the place is a country and a town", await w.text("[data-ask-row=place]"));
    await press();
    say(n, (await needed()) === "blessing" && (await sees()), "then to who it is for");
    await w.reach("[data-ask-part=blessing] [role=radio]", 0, 300);
    await press();
    say(n, (await needed()) === "rules" && (await sees()), "then to the rules");
    await w.reach("[data-ask-rules]", undefined, 1000);
    await w.pic("rules");
    say(n, /rules/i.test((await w.text("[role=dialog]")) ?? ""), "the rules open over the page");
    await w.tap("[role=dialog] button[aria-label=Close]", undefined, 800);
    say(n, (await w.page.evaluate(() => document.querySelector("#ask-name").value)) === "Irene", "and what was typed is still there after them");
    await w.reach("[data-ask-part=rules] [role=checkbox]", undefined, 300);
    await press();
    say(n, (await needed()) === "terms" && (await sees()), "then to the Terms");
    await w.reach("[data-ask-part=terms] [role=checkbox]", undefined, 300);
    await w.pic("ready");
    await press();
    await sleep(900);
    const sent = w.live.log[0];
    say(n, w.live.log.length === 1 && sent.name === "Irene" && sent.title === "For Irene" && sent.kind === "healing" && sent.forWhom === "living" && sent.days === 15 && sent.consent === "blessing" && sent.place?.town === "Ioannina" && sent.confirmFiltered === false, "it is sent once, as it was filled in", JSON.stringify(sent));
    say(n, (await w.path()).startsWith("/campaigns/detail") && (await w.text("#pray-name")) === "For Irene" && /Waiting/.test(await w.text("[data-pray-facts]")), "their page is there, waiting to be read", await w.text("[data-pray-facts]"));
    await w.pic("asked");
    await w.tap(back, undefined, 1100);
    say(n, (await w.path()).startsWith("/community") && (await names(w)).includes("For Irene"), "Back is the board, with them on it", `${await w.path()}; ${(await names(w)).join(", ")}`);
    return w;
  },
  // ── For the reposed, by the family's blessing, and what was begun is still there after a step back
  async reposed(n) {
    const w = await start("/campaigns/new/");
    await w.tap("[data-campaign-new] .ui-choice button", 1, 700);
    const rows = await w.page.evaluate(() => [...document.querySelectorAll("[data-ask-row]")].map((e) => e.dataset.askRow));
    say(n, rows.join() === "length,audience,place" && /Forty days/.test(await w.text("[data-ask-row=length]")), "the reposed have no need to choose, and forty days", `${rows.join()}; ${await w.text("[data-ask-row=length]")}`);
    await w.page.fill("#ask-name", "Ambrose");
    await w.pic("for-the-reposed");
    await w.tap("[data-tab-bar] a", 0, 1300);
    await w.page.evaluate(() => history.back());
    await sleep(1300);
    say(n, (await w.page.evaluate(() => document.querySelector("#ask-name")?.value)) === "Ambrose", "gone to Today and come back, the name is there");
    await w.reach("[data-ask-part=blessing] [role=checkbox]", undefined, 200);
    await w.reach("[data-ask-part=rules] [role=checkbox]", undefined, 200);
    await w.reach("[data-ask-part=terms] [role=checkbox]", undefined, 200);
    // A circle alone, and a word the filter asks about.
    await w.reach("[data-ask-row=audience]", undefined, 900);
    await w.pic("audience");
    await w.tap(radio, 1, 900);
    say(n, /St. Nina's parish/.test(await w.text("[data-ask-audience=circle]")), "kept to a circle, and the page says so under the button", await w.text("[data-ask-audience]"));
    w.live.at.next = { status: 422, body: { error: "filtered", code: "filtered" } };
    await w.reach("[data-ask-send]", undefined, 900);
    await w.pic("filtered");
    const two = (await w.all("[role=dialog] button, [role=alertdialog] button")).filter(Boolean);
    say(n, two.length === 2, "a word of the filter asks first", two.join(", "));
    await w.tap("[role=dialog] button, [role=alertdialog] button", two.find((t) => /send|ask|post/i.test(t)), 1700);
    const sent = w.live.log.at(-1);
    say(n, sent.confirmFiltered === true && sent.forWhom === "departed" && sent.kind === "departed" && sent.days === 40 && sent.prayer === null && sent.consent === "family" && Boolean(sent.circleId), "sent for the reposed, by the family, to the circle alone", JSON.stringify(sent));
    return w;
  },
  // ── What the server refuses is said, and nothing typed is lost
  async refused(n) {
    const w = await start("/campaigns/new/");
    await w.page.fill("#ask-name", "Irene");
    await w.reach("[data-ask-row=kind]", undefined, 900);
    await w.tap(radio, 1, 900);
    await w.reach("[data-ask-part=blessing] [role=radio]", 1, 200);
    await w.reach("[data-ask-part=rules] [role=checkbox]", undefined, 200);
    await w.reach("[data-ask-part=terms] [role=checkbox]", undefined, 200);
    for (const [code, status] of [["campaigns_running", 409], ["campaigns_today", 429], ["campaign_link", 400], [null, 500]]) {
      w.live.at.next = { status, body: { error: "no", ...(code ? { code } : {}) } };
      await w.reach("[data-ask-send]", undefined, 900);
      const line = await w.at("[data-ask-error]"), tabs = await w.at("[data-tab-bar]");
      say(n, Boolean(line) && line.bottom < tabs.top, `${code ?? "a fault"} is said in sight`, await w.text("[data-ask-error]"));
    }
    await w.pic("refused");
    say(n, (await w.page.evaluate(() => document.querySelector("#ask-name").value)) === "Irene", "and the page keeps what was typed");
    return w;
  },
  // ── Tonight's prayer
  async nine(n) {
    const w = await start();
    await w.tap("[data-nine-pray]", undefined, 1100);
    say(n, (await w.path()).startsWith("/campaigns/nine") && (await w.text("#pray-name")) === "The Trisagion", "Pray opens tonight's prayer", await w.path());
    await w.pic("nine");
    const words = await w.text(".pray-face-prayer");
    say(n, /Holy God, Holy Mighty, Holy Immortal/.test(words), "the whole of it is there", words.slice(0, 90));
    const asked = w.asked.length;
    await w.reach("[data-amen]", undefined, 1600);
    say(n, (await w.page.evaluate(() => scrollY)) === 0 && (await w.text("[data-pray-finish] h2")) === "Glory to God.", "Amen at its foot turns back up to the icon, and the cross is drawn");
    say(n, w.asked.length === asked, "and nothing is told to anyone");
    await w.pic("nine-amen");
    await w.tap("[data-pray-done]", undefined, 1000);
    say(n, (await w.path()).startsWith("/community"), "Done goes back to the board", await w.path());
    return w;
  },
  // ── Counted, as the server may say it one day: this evening from nine on, and never a zero
  async counted(n) {
    const w = await start(PRAY, { time: "21:20" }, { nine: { tonight: 312, last_night: 290 }, counts: { prayed: 24 } });
    say(n, (await w.text("#pray-nine")) === "312 people prayed at nine tonight." && (await w.text(".pray-nine-words")).includes("Now it's your turn."), "after nine, how many prayed", await w.text(".pray-nine-words"));
    await w.pic("counted");
    await w.ctx.close();
    const m = await start(PRAY, {}, { nine: { tonight: 0, last_night: 290 } });
    say(n, (await m.text("#pray-nine")) === "290 people prayed at nine last night.", "before nine, last night's", await m.text("#pray-nine"));
    await m.ctx.close();
    const z = await start(PRAY, { time: "21:20" }, { nine: { tonight: 0, last_night: 0 } });
    say(n, (await z.text("#pray-nine")) === "Tonight at nine", "and never a zero", await z.text("#pray-nine"));
    return z;
  },
  // ── Remind me daily: the phone is asked, holds one notice, and gives it back
  async remind(n) {
    const w = await start(PRAY, { before: (ctx) => withThePhone(ctx, { says: "granted" }) });
    const laid = () => w.page.evaluate(() => window.__phone.laid);
    await w.tap("[data-nine-remind]", undefined, 1200);
    const held = await laid(), one = held.find((x) => x.id === 21);
    say(n, (await w.text("[data-nine-remind]")) === "Reminder on" || (await w.at("[data-nine-remind][aria-pressed=true]")) !== null, "it is on", await w.text("[data-nine-remind]"));
    say(n, held.filter((x) => x.id === 21).length === 1 && one.schedule.on.hour === 21 && one.extra.url === "/campaigns/nine", "the phone holds one notice, each evening at nine", JSON.stringify(one));
    say(n, (await w.page.evaluate(() => window.__phone.asked)) === 1, "the phone asked once");
    await w.pic("reminded");
    // The phone says it, and it is tapped.
    await w.page.evaluate(() => window.__phone.subs.filter((s) => s.event === "localNotificationActionPerformed").forEach((s) => s.cb({ actionId: "tap", notification: { id: 21, extra: { url: "/campaigns/nine" } } })));
    await sleep(1500);
    say(n, (await w.path()).startsWith("/campaigns/nine"), "a tap on it opens the prayer", await w.path());
    await w.tap(back, undefined, 1100);
    await w.tap("[data-nine-remind]", undefined, 1000);
    say(n, !(await laid()).some((x) => x.id === 21), "off again, the phone gives it back");
    await w.ctx.close();
    const no = await start(PRAY, { before: (ctx) => withThePhone(ctx, { says: "denied" }) });
    await no.tap("[data-nine-remind]", undefined, 1200);
    say(n, Boolean(await no.at(".pray-nine-shut")) && !(await no.at("[data-nine-remind][aria-pressed=true]")), "where the phone says no, it stays off and says where that is changed", await no.text(".pray-nine-shut"));
    await no.pic("remind-shut");
    return no;
  },
  // ── No line: said, with a way on, and a page that is not there
  async down(n) {
    const live = praying();
    live.at.down = true;
    const w = await open(PRAY, { ...live, answers: { ...community(NOW), ...live.answers } }, { day: DAY });
    say(n, Boolean(await w.at("[data-people-failed]")) && Boolean(await w.at("[data-nine-pray]")), "the list could not be read, and tonight's prayer is there all the same", await w.text("[data-people-failed]"));
    await w.reach("[data-people-failed] button", undefined, 900);
    await w.pic("down");
    live.at.down = false;
    await w.reach("[data-people-failed] button", undefined, 1200);
    say(n, (await names(w)).length === 4, "the line back, Try again brings them");
    await w.ctx.close();
    const gone = await start(page(ID.maria.slice(0, -2) + "99"));
    say(n, Boolean(await gone.at("[data-pray-none=gone]")), "a request that is not there says so", await gone.text("[data-pray-none]"));
    await gone.pic("gone");
    await gone.tap("[data-pray-none] a", undefined, 1100);
    say(n, (await gone.path()).startsWith("/community"), "with the way to the others", await gone.path());
    return gone;
  },
  // ── Without an account
  async out(n) {
    const w = await start(PRAY, { reader: null, plus: false }, { mine: false, circle: false });
    say(n, (await names(w)).length === 4, "a reader with no account sees who is asked for", (await names(w)).join(", "));
    await w.tap("[data-ask]", undefined, 1200);
    say(n, Boolean(await w.at("[data-ask-signed-out] a")) && !(await w.at("#ask-name")), "asking wants an account, and says so", await w.text("[data-ask-signed-out]"));
    await w.pic("signed-out");
    await w.tap(back, undefined, 1000);
    await w.reach(person(ID.maria), undefined, 1000);
    await w.tap("[data-amen]", undefined, 1500);
    await w.tap("[data-pray-add]", undefined, 900);
    await w.tap("[data-join-keep]", undefined, 900);
    say(n, (await w.text("[data-pray-add]")) === "In my prayers", "a name is carried without one");
    return w;
  },
  // ── The keyboard: what is typed stays in sight on both phones
  async keys(n) {
    const w = await start("/campaigns/new/");
    await w.reach("#ask-words", undefined, 120);
    await w.page.setViewportSize({ width: 434, height: 628 });
    await sleep(900);
    const field = await w.at("#ask-words"), tabs = await w.at("[data-tab-bar]");
    say(n, field.top > 90 && field.bottom < 628, "Android: the words being written are over the keyboard", `${Math.round(field.top)} to ${Math.round(field.bottom)} of 628`);
    say(n, !tabs || tabs.top >= 628, "and the tab bar is not between them", tabs ? String(Math.round(tabs.top)) : "away");
    await w.pic("keys");
    await w.ctx.close();
    const i = await start("/campaigns/new/", { before: iphoneKeys });
    await i.reach("#ask-words", undefined, 120);
    await i.page.evaluate(() => window.__keys(336));
    await sleep(900);
    const over = await i.at("#ask-words");
    say(n, over.top > 90 && over.bottom < 628, "iPhone: the same", `${Math.round(over.top)} to ${Math.round(over.bottom)} of 628`);
    return i;
  },
  // ── On a post, on a profile, and on the page where a post is written
  async elsewhere(n) {
    const live = praying(), feed = community(NOW);
    const posts = feed["/api/community/posts"];
    const own = { id: ID.maria, title: "For Maria", for_whom: "living", banner: null, intention: "healing", status: "active" };
    const answers = { ...feed, ...live.answers, "/api/community/posts": (u, q) => { const r = posts(u, q); return { ...r, posts: r.posts.map((p, i) => (i === 2 ? { ...p, campaign: own } : p)) }; } };
    const w = await open("/community/#conversations", { ...live, answers }, { day: DAY });
    await w.reach("[data-post-campaign] a", undefined, 1);
    await w.page.evaluate(() => history.length);
    await sleep(1100);
    say(n, (await w.path()).includes(ID.maria), "the row on a post opens their page, and not the post", await w.path());
    await w.tap(back, undefined, 1100);
    await w.page.evaluate(() => document.querySelector("[data-post-campaign]").scrollIntoView({ block: "center" }));
    await sleep(400);
    await w.pic("on-a-post");
    await w.page.evaluate(() => document.querySelector("[data-compose-open]")?.scrollIntoView({ block: "center" }));
    await sleep(400);
    await w.tap("[data-compose-open]", undefined, 1100);
    const door = await w.at("[data-compose-door]");
    if (door) await w.tap("[data-compose-door]", 0, 900);
    await w.reach("[data-compose-add-campaign]", undefined, 900);
    await w.pic("pick");
    say(n, (await w.all("[data-compose-campaigns] button")).length === 2, "the writer's own that everyone can see can go with a post", (await w.all("[data-compose-campaigns] button")).join(" | "));
    await w.reach("[data-compose-campaigns] button", 0, 700);
    await w.pic("picked");
    say(n, /For Sophia/.test((await w.text("[data-compose-campaign]")) ?? ""), "the one chosen stands as its row", await w.text("[data-compose-campaign]"));
    return w;
  },
  // ── Pray and Talk, and back: each half is where it was
  async halves(n) {
    const w = await start();
    await w.drag(420);
    const y = await w.page.evaluate(() => scrollY);
    await w.page.evaluate(() => scrollTo(0, 0));
    await sleep(300);
    await w.tap("[role=tab]", "Talk together", 800);
    say(n, Boolean(await w.at("article[data-post]")) && !(await w.at("[data-pray-board]")), "Talk together shows the posts", await w.path());
    await w.tap("[role=tab]", "Pray together", 800);
    say(n, Boolean(await w.at("[data-pray-board]")) && (await names(w)).length === 4, "and Pray together is whole at once", `${Math.round(y)} scrolled before`);
    return w;
  },
  // ── Nobody is asked for
  async quiet(n) {
    const w = await start(PRAY, {}, { empty: true });
    say(n, Boolean(await w.at("[data-people-none]")) && Boolean(await w.at("[data-nine-pray]")), "the page is not empty when nobody asks", await w.text("[data-people-none]"));
    await w.pic("quiet");
    return w;
  },
  // ── With motion off nothing moves, and everything is there
  async motion(n) {
    const w = await start(PRAY, { reduce: true });
    await w.reach(person(ID.maria), undefined, 500);
    await w.tap("[data-amen]", undefined, 30);
    const now = await w.page.evaluate(() => ({ glory: document.querySelector("[data-finish-words]") && getComputedStyle(document.querySelector("[data-finish-words]")).opacity, done: getComputedStyle(document.querySelector("[data-finish-after]")).opacity, moving: document.getAnimations().filter((a) => a.playState === "running").length }));
    say(n, now.glory === "1" && now.done === "1" && now.moving === 0, "motion off: the finish is simply there", JSON.stringify(now));
    return w;
  },
};
await walk(PARTS);

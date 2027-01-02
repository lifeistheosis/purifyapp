// The days on which Today names its saint in words alone, because the app has no icon of anyone kept that day, in order.
// node docs/plans/update-notes/system/checks/days-left.mjs [year] [new|old]
// "no icon yet": the saint has a page and waits for an icon. The rest have no page. A test build shows the icons that still
// wait for a word, so its count is a little lower (`waits`, lib/saints/saints.ts). Who stands there: lib/today/firstScreen.ts.
process.env.NEXT_PUBLIC_TEST_BUILD = "1";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
process.chdir(ROOT);
await import(`${ROOT}scripts/lib/register-alias.mjs`);
const { SAINTS } = await import("@/lib/saints/saints");
const { churchDayOf } = await import("@/lib/calendar/churchDay");
const { paschaReckoningFor } = await import("@/lib/calendar/pascha");
const { daysFrom, firstSaint } = await import("@/lib/today/firstScreen");
const { saintPicture } = await import("@/lib/today/saintFaces");

const [year = String(new Date().getUTCFullYear()), style = "new"] = process.argv.slice(2);
const icons = new Set(SAINTS.filter((s) => s.iconUrl).map((s) => s.slug));
let store = 0;
let test = 0;
for (const ymd of daysFrom(`${year}-01-01`, Date.UTC(+year, 1, 29) === Date.UTC(+year, 2, 1) ? 365 : 366)) {
  const day = churchDayOf(new Date(`${ymd}T12:00:00Z`), style, "slavic");
  const row = firstSaint(day, style, paschaReckoningFor("slavic", style));
  if (!row || saintPicture(row.saint, true) || row.icon) continue;
  store++;
  if (day.commemorations.some((c) => c.slug && icons.has(c.slug))) continue;
  test++;
  console.log(ymd.slice(5), row.name, row.saint ? "(no icon yet)" : "");
}
console.log(`${year}, ${style} calendar: ${store} days in a store build, ${test} in a test build`);

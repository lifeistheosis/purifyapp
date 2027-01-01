// For the one script of an older phone, which opens the app with nobody signed in: this makes it the made-up reader, on a day.
//   APP_TREE=<tree> APP_OUT=<export> DAY=2027-01-17 node scripts/slow-phone.mjs / --out <export> --against <export> --times 4 --with docs/plans/update-notes/system/checks/reader.mjs
//   LOOK=parchment for a light look, MORE=<file.json> for more of openApp's options (store, answers, plus).
// The day is moved and its clock goes on: the script counts frames by the page's own time, which nothing here touches.
import fs from "node:fs";

import { asReader } from "./lib.mjs";

const { DAY = "2027-01-17", TIME = "09:20", LOOK, MORE } = process.env;

export default async function prepare(ctx) {
  const now = Date.parse(`${DAY}T${TIME}:00-05:00`);
  await ctx.addInitScript((by) => {
    const Real = Date;
    const at = () => Real.now() + by;
    // eslint-disable-next-line no-global-assign
    Date = class extends Real {
      constructor(...a) { if (a.length) super(...a); else super(at()); }
      static now() { return at(); }
    };
  }, now - Date.now());
  await asReader(ctx, now, { look: LOOK ?? null, ...(MORE ? JSON.parse(fs.readFileSync(MORE, "utf8")) : {}) });
}

#!/usr/bin/env node
// What a new reader meets today, in one picture, as whole-way.mjs has the first steps.
//
//   node docs/plans/v2.1/desktop/first-steps/before.mjs <port> <out.jpg>
import { launch, openPurify, still, visitor } from "./open.mjs";
import { sheet } from "./whole-way.mjs";

const [port, out] = process.argv.slice(2);
const b = await launch();
const rows = await Promise.all([[1440, 900], [390, 844]].map(async ([w, h]) => {
  const v = await visitor(b, { port, w, h, phone: false, scale: 1.5, seed: "old" });
  const { page } = v;
  const shots = [];
  const shot = async () => { await still(page, 1100); shots.push(await page.screenshot()); };
  await page.goto(v.site, { waitUntil: "load" }); await still(page, 1500); await shot();
  await openPurify(v, null);
  const box = page.locator('[role="dialog"]').first();
  await box.waitFor({ timeout: 20_000 });
  let last = "";
  for (let i = 0; i < 16; i++) {
    await still(page, 900);
    if (!(await box.count())) break;
    if (new URL(page.url()).pathname !== "/") break;
    const now = (await box.innerText({ timeout: 1500 }).catch(() => "")).slice(0, 60);
    if (!now) break;
    if (now !== last) await shot();
    last = now;
    // One answer where one is asked, then the way on.
    for (const name of [/^Catholic$/, /^Completely new/, /^The Gospels$/, /^Not yet/, /^New/]) { const one = box.getByRole("button", { name }).first(); if (await one.count()) { await one.click(); break; } }
    await page.waitForTimeout(700);
    const on = box.getByRole("button", { name: /^(Begin|Continue|Continue with \d|Continue without an account|Not now|Amen|Get started|Start)$/ });
    for (const name of [/^Continue without an account$/, /^Not now$/, /^Continue( with.*)?$/, /^Begin|^Get started|^Start/]) { const one = on.filter({ hasText: name }).first(); if ((await one.count()) && (await one.isEnabled())) { await one.click({ timeout: 3000 }).catch(() => {}); break; } }
  }
  await shot();
  console.log(w, shots.length, v.counted.filter((c) => c.name === "onboarding_step").map((c) => c.props.step).join(" "), page.url());
  await v.ctx.close();
  return shots;
}));
await b.close();
await sheet(rows, out);

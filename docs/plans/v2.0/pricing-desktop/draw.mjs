// /pricing on a computer, drawn for his yes (2.0; his word of 2026-11-30 on the page at 1680px:
// "the bottom takes up a lot of space and you cant really see what's going on in the middle of
// the screen. ensure pc has a optimized design for this one specifically").
//
// Drawn from the app's own screen, not by hand: components/billing/PlusPaywall.tsx's
// PaywallReadyView, the website's ready /pricing, with the change built (TierScreen's `Beside`:
// from lg up the plans stand in a card beside the features). The plans need a signed-in reader
// and the checkout's offers, which a dev machine has not, so this script writes a page for the
// drawing alone (app/(app)/pricing-draw, inside the app's own frame and bar) holding sample
// prices (Pro as his screenshot showed them), takes the stills, and removes the page.
//
//   with the website running on :3124:  node docs/plans/v2.0/pricing-desktop/draw.mjs <folder>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "pricing-desktop-stills");
fs.mkdirSync(OUT, { recursive: true });

const DIR = path.resolve("app/(app)/pricing-draw");
const PAGE = `"use client";
// Written by docs/plans/v2.0/pricing-desktop/draw.mjs for the drawing alone, and removed by it.
import { useState } from "react";
import { PaywallReadyView } from "@/components/billing/PlusPaywall";
import type { Plan, PlusOffers } from "@/lib/billing/offers";
const PLUS: PlusOffers = {
  yearly: { price: "$71.99", amount: 71.99, perMonth: "$6.00", trial: { unit: "day", count: 7 } },
  monthly: { price: "$9.99", amount: 9.99, perMonth: null, trial: null },
};
const PRO: PlusOffers = {
  yearly: { price: "$199.00", amount: 199, perMonth: "$16.35", trial: null },
  monthly: { price: "$19.99", amount: 19.99, perMonth: null, trial: null },
};
export default function PricingDraw() {
  const [tier, setTier] = useState<"plus" | "pro">("plus");
  const [plan, setPlan] = useState<Plan>("yearly");
  return (
    <PaywallReadyView place="web" tier={tier} onTier={setTier} offers={tier === "pro" ? PRO : PLUS} selected={plan}
      onSelect={setPlan} plusOwned={tier === "pro"} busy={null} note={null} onSubscribe={() => {}} onManage={() => {}} />
  );
}
`;

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const results = [];
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(path.join(DIR, "page.tsx"), PAGE);
try {
  const open = async (width, height, scale = 2) => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
    await page.goto("http://localhost:3124/pricing-draw", { waitUntil: "load", timeout: 180000 });
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await page.waitForSelector("[data-plans-dock]", { timeout: 60000 });
    await page.waitForTimeout(2200);
    return page;
  };
  const pro = async (page) => {
    await page.locator("[data-paywall-beside] button", { hasText: /^Pro$/ }).first().click();
    await page.waitForTimeout(900);
  };

  // 1. His screen: Pro, as his screenshot, at 1680 by 920 (his window's page).
  let page = await open(1680, 920);
  await pro(page);
  const ok1 = printMockCheck(await checkMock(page, "[data-paywall-side]"), "Pro at 1680, the side card");
  const ok1b = printMockCheck(await checkMock(page, "[data-paywall-beside] > div:first-child"), "Pro at 1680, the features");
  await page.screenshot({ path: path.join(OUT, "pro-1680.png") });
  // 2. The same, scrolled: the card held under the bar, the features moving past it, nothing over them.
  await page.mouse.wheel(0, 760);
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, "pro-1680-scrolled.png") });
  const held = await page.evaluate(() => Math.round(document.querySelector("[data-paywall-side]").getBoundingClientRect().top));
  results.push({ still: "pro-1680", ok: ok1 && ok1b, cardTopWhenScrolled: held });
  await page.close();

  // 3. A laptop: Plus for a new reader at 1280 by 800.
  page = await open(1280, 800);
  const ok3 = printMockCheck(await checkMock(page, "[data-paywall-side]"), "Plus at 1280, the side card");
  await page.screenshot({ path: path.join(OUT, "plus-1280.png") });
  results.push({ still: "plus-1280", ok: ok3 });
  await page.close();

  // 4. A phone, unchanged: the plans still held at the bottom (checked, not sent).
  page = await open(390, 844, 1);
  const dock = await page.evaluate(() => {
    const d = document.querySelector("[data-plans-dock]").getBoundingClientRect();
    return { bottom: Math.round(d.bottom), top: Math.round(d.top), sticky: getComputedStyle(document.querySelector("[data-plans-dock]")).position };
  });
  await page.screenshot({ path: path.join(OUT, "phone-390.png") });
  results.push({ still: "phone-390", dock });
  await page.close();
} finally {
  fs.rmSync(DIR, { recursive: true, force: true });
  await browser.close();
}
fs.writeFileSync(path.join(OUT, "results.json"), JSON.stringify(results, null, 1));
console.log(JSON.stringify(results));

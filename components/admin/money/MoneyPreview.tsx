"use client";

/**
 * Money's Overview on made-up numbers (app/admin/money-preview), the drawing he says yes or no to
 * (his word, 2026-12-08: "i want it to show our full balance first. and make a nice redesign for the
 * money section"). Drawn by the page's own view, MoneyOverviewView, on samples: every figure, name
 * and address below is made up. Drawn in the browser only, so the sample's times are the viewer's
 * own. Themes as RevenueLeadPreview.
 */

import { useEffect, useState, useSyncExternalStore } from "react";

import type { MoneyPeriod } from "@/lib/admin/money";

import { MoneyOverviewView, type Payload } from "../tabs/MoneyOverviewTab";
import type { BankState } from "./MoneyBank";

const NOW = new Date("2026-12-08T16:00:00Z");
const day = (d: number, h = 12) => `2026-12-${String(d).padStart(2, "0")}T${String(h).padStart(2, "0")}:00:00.000Z`;

const PLUS = [5200, 6100, 4800, 5900, 6600, 5400, 6240, 6200];
const SHOP = [0, 4900, 0, 2900, 0, 0, 7000, 0];

const SAMPLE: Payload = {
  period: "month",
  label: "this month",
  beforeLabel: "last month",
  since: "2026-12-01T00:00:00.000Z",
  beforeSince: "2026-11-01T00:00:00.000Z",
  months: 1,
  buckets: "day",
  cameIn: { cents: 58340, estimated: false, missing: [], shopCents: 11900, plusCents: 46440, plusSource: "revenuecat" },
  wentOut: {
    cents: 21310,
    missing: [],
    costLinesCents: 15900,
    goodsCents: 4210,
    goodsUnits: 6,
    goodsUnknownUnits: 0,
    feesCents: 1200,
    stripeNote: null,
  },
  kept: { cents: 37030, estimated: false, pctOfCameIn: 63 },
  donations: { cents: 0, recorded: false, thisMonthCents: null, goalCents: 50000 },
  chart: {
    current: PLUS.map((plus, i) => ({ shop: SHOP[i], plus, box: 0, unnamed: 0, refunds: i === 5 ? 2900 : 0 })),
    before: [4800, 5100, 6200, 4300, 7000, 5600, 4900, 6800],
    totals: { shop: 14800, plus: 46440, box: 0, unnamed: 0, refunds: 2900, net: 58340 },
    subs: "kept",
    subsFrom: "2026-11-01",
    subsFromIndex: 0,
  },
  recent: [
    { email: "maria.k@example.com", totalCents: 7000, at: day(7, 18) },
    { email: "john.s@example.com", totalCents: 2900, at: day(4, 15) },
    { email: "anna.p@example.com", totalCents: 4900, at: day(2, 20) },
  ],
  lines: {
    revenue: { paidOrders: 3, averageCents: 4933, refunds: 1, partlyRefunded: 0, openCheckouts: 2 },
    subscriptions: { paying: 31, pro: 4, comped: 3, gifted: 1, grandfathered: 2 },
    costs: { monthlyCents: 15900, lines: 7 },
  },
  unread: [],
};

const BANK: BankState = {
  kind: "read",
  bank: {
    at: "2026-12-08T15:41:00.000Z",
    windowDays: 120,
    accounts: [
      { name: "Purify Checking ••4402", kind: "checking", balance: 4285.17 },
      { name: "Purify Savings ••7719", kind: "savings", balance: 1500 },
    ],
    months: {
      "2026-12": {
        in: 812.4,
        out: 236.15,
        net: 576.25,
        byCategory: { "Store payouts": 612.4, "Shop sales": 200, Hosting: -45, Software: -71.15, "Shipping labels": -120 },
      },
    },
    recent: [
      { at: day(8, 14), amount: 412.4, who: "Google Play", category: "Store payouts", status: "sent" },
      { at: day(7, 19), amount: -25, who: "Render", category: "Hosting", status: "sent" },
      { at: day(6, 16), amount: 200, who: "Stripe", category: "Shop sales", status: "sent" },
      { at: day(5, 12), amount: -120, who: "USPS", category: "Shipping labels", status: "sent" },
      { at: day(3, 9), amount: 200, who: "Apple", category: "Store payouts", status: "sent" },
      { at: day(2, 8), amount: -71.15, who: "GitHub", category: "Software", status: "sent" },
      { at: day(1, 8), amount: -20, who: "Supabase", category: "Hosting", status: "sent" },
    ],
  },
};

const noop = () => () => {};

export function MoneyPreview({ theme }: { theme: "dark" | "light" }) {
  const [period, setPeriod] = useState<MoneyPeriod>("month");
  // False on the server and on the hydration render, true after: the samples are drawn in the browser alone.
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    const h = document.documentElement;
    const wear = () => {
      const mode = h.getAttribute("data-reading-mode");
      h.setAttribute("data-adm-theme", mode === null ? theme : mode === "parchment" ? "light" : "dark");
    };
    wear();
    const watch = new MutationObserver(wear);
    watch.observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] });
    return () => watch.disconnect();
  }, [theme]);

  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <main className="mx-auto w-full max-w-[1100px] px-4 pb-16 pt-6" data-money-preview>
        {inBrowser ? (
          <MoneyOverviewView p={SAMPLE} loading={false} failed={false} period={period} setPeriod={setPeriod} bank={BANK} now={NOW} />
        ) : null}
      </main>
    </div>
  );
}

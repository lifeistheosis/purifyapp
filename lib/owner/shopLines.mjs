// The shop report as plain lines, for `node scripts/owner-report.mjs --shop`.
// The report's shape is lib/owner/shopReport.ts; the plan is
// docs/plans/shop/shop-report.md.

const usd = (cents) => `$${(cents / 100).toFixed(2)}`;

export function shopLines(r) {
  const out = [`EIKON shop, ${r.generatedAt.slice(0, 16).replace("T", " ")} UTC`, `(${r.note})`, ""];
  out.push("Orders by month");
  for (const m of r.months) {
    const avg = m.orders ? ` · ${usd(m.averageCents)} average` : "";
    const ref = m.refunded ? ` · ${m.refunded} refunded` : "";
    out.push(`  ${m.month}: ${m.orders} paid · ${usd(m.revenueCents)}${avg}${ref}`);
  }
  const b = r.buyers;
  const share = b.repeatPct === null ? "" : ` (${b.repeatPct}%)`;
  const gap = b.medianDaysToSecond === null ? "" : ` · second order after ${b.medianDaysToSecond} days (median)`;
  out.push("", `Buyers ${b.buyers} · came back ${b.repeat}${share}${gap}`);
  const c = r.checkout30;
  const left = c.abandonedPct === null ? "" : ` (${c.abandonedPct}%)`;
  out.push(`Checkout, 30 days: ${c.started} started · ${c.paid} paid · ${c.abandoned} left${left} · ${c.open} still open`);
  out.push(`Carts with something in them: ${r.carts.touched7} this week · ${r.carts.touched30} in 30 days`);
  out.push("", `Shop visits by week (visits that opened a shop page; counted through ${r.countedThrough ?? "unknown"})`);
  for (const w of r.weeks) {
    const pct = w.sharePct === null ? "" : ` (${w.sharePct}%)`;
    out.push(`  from ${w.from}: ${w.shopVisits} of ${w.siteVisits} site visits${pct}`);
  }
  out.push("", "Products by views in 30 days (views 7 / 30 / 90 days · carts · waiting · orders · units, 30 days)");
  for (const p of r.products) {
    const stock = p.stock && p.stock !== "in_stock" ? ` [${p.stock.replace(/_/g, " ")}]` : "";
    out.push(
      `  ${p.title}${stock}: ${p.views7} / ${p.views30} / ${p.views90} · ${p.carts30} carts · ${p.waiting} waiting · ${p.orders30} orders · ${p.units30} units`,
    );
  }
  const a = r.appProductViews;
  if (a) out.push(`  In the apps, all products together (the apps' views cannot be split by product): ${a.views7} / ${a.views30} / ${a.views90}`);
  return out;
}

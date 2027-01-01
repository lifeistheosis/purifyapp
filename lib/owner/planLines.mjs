// The reading plans as plain lines, for `node scripts/owner-report.mjs`. What they count: lib/owner/planCounts.ts.

/**
 * @param {Record<string, { begun: number, finished: number }> | null | undefined} plans
 * @returns {string[]}
 */
export function planLines(plans) {
  if (plans === null) return ["Reading plans: could not read"];
  if (!plans) return ["Reading plans: missing, the live website does not send them yet"];
  const rows = Object.entries(plans).sort((a, b) => b[1].begun - a[1].begun || b[1].finished - a[1].finished || a[0].localeCompare(b[0]));
  return ["Reading plans, once for each on a device since 1.9:", ...rows.map(([id, p]) => `  ${id}: ${p.begun} begun, ${p.finished} finished`)];
}

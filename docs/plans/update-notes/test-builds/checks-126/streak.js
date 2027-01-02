// The streak's sheet in its states, with nobody signed in: n days kept up to yesterday, or up to today, at an hour
S.days = (n, today, d0 = "2027-01-02") => { const out = []; const end = Date.parse(d0 + "T12:00:00Z") - (today ? 0 : 86400000); for (let i = Math.min(n, 30) - 1; i >= 0; i--) out.push(new Date(end - i * 86400000).toISOString().slice(0, 10)); return JSON.stringify(out); };
if (S.a) await S.a.ctx.close(); const res = [];
for (const [name, n, today, hour, extra] of [["day6", 6, false, "09:20", {}], ["evening6", 6, false, "20:10", {}], ["kept7", 7, true, "13:10", {}], ["kept14", 14, true, "13:10", {}], ["kept21", 21, true, "13:10", {}], ["out", 0, false, "09:20", {}]]) {
  const a = S.a = await L.open(b, "/", { reader: null, wait: 3400, scale: 2, day: `2027-01-02T${hour}:00-05:00`, store: { ...(n ? { "purify.prayers.morning.dates": S.days(n, today) } : {}), ...extra } });
  await a.shot(`streak/${name}-today`); const m = await a.find("day streak$|^streak$|^Your streak"); if (!m.length) { res.push(`${name}: no flame in the bar: ${(await S.btn(a)).slice(0, 6).join("; ")}`); await a.ctx.close(); continue; }
  await a.t.down(m[0].x, m[0].y); await L.sleep(60); await a.t.up(0); for (const [i, t] of [250, 300, 350, 400, 500, 900, 1500].entries()) { await L.sleep(t); await a.shot(`streak/${name}-${i}`); }
  res.push(`${name}: ${(await S.words()).slice(0, 330)}`); res.push(JSON.stringify(S.err())); await a.ctx.close(); }
S.a = null; return res.join("\n");

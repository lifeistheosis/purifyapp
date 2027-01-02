// St. Anthony's day, January 17: his place on Today, a tap, and card after card by the thumb
if (S.a) await S.a.ctx.close(); const a = S.a = await L.open(b, "/", { reader: null, wait: 3600, scale: 2, day: "2027-01-17T09:20:00-05:00" }); const out = [];
out.push(await a.shot("story/00-today")); const m = (await a.find("Anthony the Great"))[0]; if (!m) return { no: "no saint", b: await S.btn(a) };
await a.t.down(m.x, m.y); await L.sleep(60); await a.t.up(0);
for (const [i, t] of [60, 120, 180, 240].entries()) { await L.sleep(i ? 60 : 60); await a.shot(`story/01-open-${t}`); }
await L.sleep(1500); await a.shot("story/10-card1"); const say = async () => a.page.evaluate(() => { const d = document.querySelector(".story"); return d ? { card: d.dataset.card, scene: d.dataset.scene ?? null, words: d.querySelector(".story-words").innerText.replace(/\s+/g, " "), n: d.querySelector("[role=img]").getAttribute("aria-label"), foot: d.querySelector(".story-foot").innerText.replace(/\s+/g, " ") } : null; });
const said = [await say()]; for (let i = 2; i <= 9; i++) { await a.t.down(330, 500); await L.sleep(60); await a.t.up(3); await L.sleep(1300); await a.shot(`story/10-card${i}`); said.push(await say()); }
return { said, err: S.err(), asked: a.asked.filter((x) => /covers|saints|icons/.test(x)) };

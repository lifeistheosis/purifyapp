// Two words of a store, or a word and the opening of a gift, handled in the same instant: every order in which their
// steps can fall. Each one keeps its fact, reads all the facts, writes the row, and reads them again; if something new
// has come, it works the row out again.
//   node at-once.mjs
const said = (facts) => [...facts].sort().join("+");
function* orders(jobs, again) {
  const stack = [{ facts: [], row: "", at: jobs.map(() => ({ step: 0, seen: [] })) }];
  while (stack.length) {
    const s = stack.pop(); let moved = false;
    jobs.forEach((job, i) => {
      if (s.at[i].step === 4) return; moved = true;
      const n = { facts: [...s.facts], row: s.row, at: s.at.map((x) => ({ ...x })) }, me = n.at[i];
      if (me.step === 0) { n.facts.push(job); me.step = 1; }
      else if (me.step === 1) { me.seen = [...n.facts]; me.step = 2; }
      else if (me.step === 2) { n.row = said(me.seen); me.step = again ? 3 : 4; }
      else if (n.facts.length > me.seen.length) { me.seen = [...n.facts]; me.step = 2; }
      else me.step = 4;
      stack.push(n);
    });
    if (!moved) yield s;
  }
}
for (const jobs of [["a renewal", "turned off"], ["a gift opened", "a renewal", "turned off"]]) for (const again of [false, true]) {
  let all = 0, wrong = 0; for (const s of orders(jobs, again)) { all++; if (s.row !== said(jobs)) wrong++; }
  console.log(`${jobs.join(", ")}, ${again ? "read again after the write" : "not read again"}: ${all} orders, ${wrong} end wrong`);
}

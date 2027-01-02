const r = {}; const at = async (a) => (await S.words(a.page)).slice(0, 90);
{ const a = S.bf_church; await a.tap("^Begin$", { wait: 1300 }); await a.tap("^Amen$", { wait: 2900 }); r.church_2 = await at(a); await a.back(1300); r.church_back = await at(a); r.church_url = (await S.at(a)).url; await a.shot("r8/bf-church"); r.calls = await a.page.evaluate(() => (window.__plugcalls ?? window.__calls ?? []).slice(-6)); }
{ const a = S.bf_walk; await a.tap("^(Begin|Next|Continue|Get started)$", { wait: 1500 }); r.walk_2 = await at(a); await a.back(1300); r.walk_back = await at(a); r.walk_url = (await S.at(a)).url; await a.shot("r8/bf-walk"); }
return r;

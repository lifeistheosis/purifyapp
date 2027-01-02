// opens the phone that is kept at hand, signed out, in Dark, as his
if (S.a) { try { await S.a.ctx.close(); } catch {} } S.a = await L.open(b, "/", { init: S.PLUGS ? S.PLUGS : undefined, wait: 3300 }); return await S.at(S.a);

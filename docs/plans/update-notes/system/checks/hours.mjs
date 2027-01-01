// hours.mjs <tag> : Today at the four times that change its first screen: the evening, a feast (January 6), Arabic, and letters a third larger, in Dark and True black. For same.mjs: take it on the "before" (APP_OUT) and on the build.
// On January 6 the cards begin at 681, so compare that one in 0,0,434,670, and the rest in 0,0,434,760.
import { launch, openApp, shot } from "./lib.mjs";
const tag = process.argv[2]; const b = await launch();
await Promise.all([["evening", { time: "20:40" }], ["feast", { day: "2027-01-06", time: "09:20" }], ["ar", { lang: "ar" }], ["letters", { letters: 1.3 }]].map(async ([n, o]) => { for (const look of ["default", "black"]) { const a = await openApp(b, "/", { look, scale: 1, reduce: true, wait: 4200, ...o }); await shot(a.page, `${tag}-${n}-${look}`); await a.ctx.close(); } }));
await b.close();

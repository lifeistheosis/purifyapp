process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs"); const [day, tag, paths] = process.argv.slice(2);
const b = await launch(); const last = JSON.stringify({ book: "john", bookName: "John", chapter: 6, verse: 27, totalVerses: 71, ts: Date.parse(day) - 9e6 });
await Promise.all(paths.split(",").flatMap((path) => ["p390", "d1440"].map(async (kind) => { const o = await open(b, { site: "round", kind, reader: "catherine", path, day, wait: 1800, over: { deviceScaleFactor: 2 }, store: { "purify:secondchance.done": "1", "purify:bible:last": last } }); await o.page.screenshot({ path: `/home/user/check/mine/out/built-${path.split("/").pop()}-${tag}-${kind}.png` }); await o.ctx.close(); })));
await b.close();

// wordpics.mjs <name> "word;word" : a picture of the answers to each word
import { L, open8, book, press } from "./hand9.mjs"; const [name, list] = process.argv.slice(2); const b = await L.launch(); const a = await open8(b, process.env.AT_ || "/discover/", { reader: process.env.READER || null }); const k = book(a, name); await L.sleep(800); await press(a, process.env.MAG || "^Search$", { page: true, wait: 1000 });
for (const w of list.split(";")) { await a.page.evaluate(() => { const i = [...document.querySelectorAll("[role=dialog] input")].at(-1); i.focus(); i.select(); }); await a.page.keyboard.press("Backspace"); await a.page.keyboard.type(w, { delay: 25 }); await L.sleep(900); await k.pic(w); }
console.log(await k.end({ cols: 6, w: 320 })); await b.close(); process.exit(0);

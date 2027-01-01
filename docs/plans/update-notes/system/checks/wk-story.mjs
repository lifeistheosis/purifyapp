// wk-story.mjs <tag> <export> <look,...> [cards, as 1,2,6,8,9] [w x h, as 434x964] [lang] : the saint's story in the iPhone's own engine (see wk.mjs for what that engine is, and is not).
// The export's folder must hold covers/scenes/ too (a copy of it, with the files of ../today/scenes/ laid in), since nothing leaves this machine: the story asks the website for them, and the page is told to take them from here.
import { spawn } from "node:child_process"; import fs from "node:fs"; import { sleep, PICS } from "./lib.mjs";
const [tag, out, looks = "default", cards = "1,2,6,8,9", size = "434x964", lang = "en"] = process.argv.slice(2); const [W, H] = size.split("x").map(Number); const K = 2, PORT = 80, DRIVER = 4489, DISPLAY = ":89"; const own = `${PICS}/wk-story`; fs.mkdirSync(`${own}/config`, { recursive: true }); fs.chmodSync(own, 0o700);
const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/proxy/i.test(k))); const env = { ...clean, http_proxy: "http://127.0.0.1:9", https_proxy: "http://127.0.0.1:9", no_proxy: "127.0.0.1,localhost", DISPLAY, GDK_SCALE: String(K), GDK_BACKEND: "x11", LIBGL_ALWAYS_SOFTWARE: "1", WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: "1", XDG_RUNTIME_DIR: own, XDG_CONFIG_HOME: `${own}/config`, GTK_THEME: "Adwaita:dark" };
const log = fs.openSync(`${own}/driver.txt`, "a"); const mine = [spawn("node", [new URL("../../../v2.1/gate-122/checks/wkserve.mjs", import.meta.url).pathname, out, String(PORT)], { stdio: ["ignore", log, log], env: { ...process.env, ...(W > H ? { TOP: "0", FOOT: "21" } : {}) } }), spawn("Xvfb", [DISPLAY, "-screen", "0", `${(W + 200) * K}x${(H + 200) * K}x24`, "-nolisten", "tcp"], { stdio: "ignore" })]; await sleep(1200); mine.push(spawn("WebKitWebDriver", [`--port=${DRIVER}`], { env, stdio: ["ignore", log, log] })); await sleep(1200);
const ask = async (m, p, body) => { const r = await fetch(`http://127.0.0.1:${DRIVER}${p}`, { method: m, headers: { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) }); const j = await r.json(); if (j.value?.error) throw new Error(`${p}: ${j.value.error} ${j.value.message}`.slice(0, 400)); return j.value; };
let at = null; try {
  const s = await ask("POST", "/session", { capabilities: { alwaysMatch: { "webkitgtk:browserOptions": { binary: "/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser", args: ["--automation"] } } } }); at = `/session/${s.sessionId}`; console.log(`${s.capabilities.browserName} ${s.capabilities.browserVersion}`);
  const run = (src, ...args) => ask("POST", `${at}/execute/sync`, { script: `return (${src}).apply(null, arguments)`, args }); await ask("POST", `${at}/timeouts`, { script: 60000, pageLoad: 60000, implicit: 0 }).catch(() => {});
  for (const look of looks.split(",")) {
    const keep = { "purify.reader.theme": look === "default" ? null : look, "purify.motion": "off", ...(lang === "en" ? {} : { "CapacitorStorage.purify_locale": lang, purify_locale: lang, "purify:locale": lang }) };
    await ask("POST", `${at}/url`, { url: `http://localhost/?wk=${encodeURIComponent(JSON.stringify(keep))}&wkday=${encodeURIComponent("2027-01-17T09:20:00-05:00")}` });
    let ow = W, oh = H; for (let i = 0; i < 4; i++) { await ask("POST", `${at}/window/rect`, { x: 0, y: 0, width: ow, height: oh }); await sleep(300); const [iw, ih] = await run("function(){return [innerWidth,innerHeight]}"); if (iw === W && ih === H) break; ow += W - iw; oh += H - ih; }
    await sleep(3200);
    const found = await run(`function(){
      var here=function(){ document.querySelectorAll(".story-scenes img, .story-scenes source").forEach(function(e){ ["src","srcset"].forEach(function(a){ var v=e.getAttribute(a); if(v&&/^https:\\/\\/[^/]+\\/covers\\//.test(v)) e.setAttribute(a, v.replace(/^https:\\/\\/[^/]+/,"")); }); }); };
      new MutationObserver(here).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src","srcset"]});
      var d=document.querySelector(".tf-saint[data-story]"); if(d){ d.scrollIntoView({block:"center"}); d.click(); } return !!d; }`);
    if (!found) { console.log(look, "no story on Today"); fs.writeFileSync(`${PICS}/${tag}-${look}-today.png`, Buffer.from(await ask("GET", `${at}/screenshot`), "base64")); continue; }
    await sleep(2600); const want = cards.split(",").map(Number);
    for (let i = 1; i <= 9; i++) {
      if (want.includes(i)) { await sleep(900); fs.writeFileSync(`${PICS}/${tag}-${look}-${i}.png`, Buffer.from(await ask("GET", `${at}/screenshot`), "base64")); console.log(look, i, JSON.stringify(await run(`function(){ var q=function(s){return document.querySelector(s)}, b=function(e){ if(!e) return null; var r=e.getBoundingClientRect(); return [r.left,r.top,r.width,r.height].map(Math.round) }; var st=q(".story-stage"), im=q(".story-scenes picture[data-on] img"); return { card:q(".story").dataset.card, scene:q(".story").dataset.scene||null, file: im?im.currentSrc.split("/").pop():null, words:b(q(".story-words")), foot:b(q(".story-foot")), over:st.scrollHeight-st.clientHeight } }`))); }
      await run(`function(){ document.dispatchEvent(new KeyboardEvent("keydown",{key:document.documentElement.dir==="rtl"?"ArrowLeft":"ArrowRight",bubbles:true})) }`); await sleep(350);
    }
  }
} catch (e) { console.log("ERR", String(e).slice(0, 400)); } finally { if (at) await ask("DELETE", at).catch(() => {}); for (const p of mine.reverse()) p.kill(); }
process.exit(0);

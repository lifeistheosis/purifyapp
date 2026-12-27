// Put at the top of the front door of the simulator's copy of the app by simulator.sh; never in a build.
// It keeps the live website's counts clean, opens the app as a reader who is past the first steps, and goes where it
// is told: to a page, or through every file of the bundle, many at once, as the web view itself is handed them.
(() => {
  const GO = "__GO__";
  const csp = document.createElement("meta");
  csp.httpEquiv = "Content-Security-Policy";
  csp.content = "connect-src 'self' capacitor: blob: data:";
  document.head.append(csp);
  for (const [k, v] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:tour": '{"2.0":"finished","2.1":"finished"}' })) localStorage.setItem(k, v);

  const say = (line) => {
    localStorage.setItem("proof:said", `PURIFY-PROOF ${line} END`);
    const p = document.createElement("pre");
    p.textContent = line;
    p.style.cssText = "position:fixed;inset:0;z-index:2147483647;margin:0;padding:80px 20px;background:#fff;color:#000;font:17px/1.4 Menlo;white-space:pre-wrap";
    document.documentElement.append(p);
  };

  if (GO !== "every file") {
    const timer = setInterval(() => {
      if (GO !== "/" && typeof window.next?.router?.push !== "function") return;
      clearInterval(timer);
      if (GO !== "/") setTimeout(() => window.next.router.push(GO), 1500);
    }, 200);
    return;
  }

  window.addEventListener("load", async () => {
    try {
      const list = await (await fetch("/proof-files.json")).json();
      const wrong = [];
      let bytes = 0;
      const start = performance.now();
      const queue = [...list];
      const one = async () => {
        for (let next = queue.pop(); next; next = queue.pop()) {
          const [address, size, sum] = next;
          try {
            const got = new Uint8Array(await (await fetch(address)).arrayBuffer());
            let h = 0x811c9dc5;
            for (let i = 0; i < got.length; i++) h = Math.imul(h ^ got[i], 0x01000193);
            bytes += got.length;
            if (got.length !== size || h >>> 0 !== sum) wrong.push(address);
          } catch (e) {
            wrong.push(`${address} (${e})`);
          }
        }
      };
      await Promise.all(Array.from({ length: 48 }, one));
      say(`The web view asked for ${list.length} files, 48 at a time: ${wrong.length} differ. ${Math.round(bytes / 1e6)} MB in ${Math.round((performance.now() - start) / 1000)} s.${wrong.length ? ` First: ${wrong.slice(0, 8).join(", ")}` : ""}`);
    } catch (e) {
      say(`stopped: ${e}`);
    }
  });
})();

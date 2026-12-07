// The editor pack on the board (2026-12-07, from the trailer chat, on his word: "allow me to open it on the editor",
// then "send the link in the ssm board"). The pack is a zip of 48 MB: the film with the news voices, and the music and
// each sound effect as its own track. The board's asset store takes no zip and nothing over 20 MiB, so the zip is kept
// as parts, each wrapped as JSON as the board's idea files are, put together again here, checked against its length
// and its checksum, and handed to the viewer with the downloads capability, which asks before it saves. Where that
// capability does not answer, the button says so and nothing else on the board is touched.
(() => {
  const box = document.getElementById("sd-pack");
  if (!box) return;
  const btn = box.querySelector("button"), state = box.querySelector(".sd-state");
  const parts = (box.getAttribute("data-parts") || "").split(",").filter((p) => /^[0-9a-f]{32}$/.test(p));
  const name = box.getAttribute("data-name") || "editor pack.zip";
  const size = parseInt(box.getAttribute("data-bytes"), 10) || 0, sum = box.getAttribute("data-sha256") || "";
  const say = (t) => { if (state) state.textContent = t; };
  const off = (t) => { if (btn) btn.disabled = true; say(t); };
  if (!btn || !parts.length) return;
  let saver = null, whole = null, busy = false;
  const unb64 = (s) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  const hex = (buf) => Array.prototype.map.call(new Uint8Array(buf), (b) => (b < 16 ? "0" : "") + b.toString(16)).join("");
  const gather = async () => {
    const got = [];
    for (let i = 0; i < parts.length; i++) {
      say("Getting it ready: part " + (i + 1) + " of " + parts.length + " ...");
      const r = await fetch("/_blob/" + parts[i]);
      if (!r.ok) throw new Error("missing");
      const j = await r.json();
      got.push(unb64(String(j.data || "")));
    }
    const blob = new Blob(got, { type: "application/zip" });
    if (size && blob.size !== size) throw new Error("length");
    if (sum && window.crypto && window.crypto.subtle) {
      say("Checking it ...");
      if (hex(await window.crypto.subtle.digest("SHA-256", await blob.arrayBuffer())) !== sum) throw new Error("checksum");
    }
    return blob;
  };
  btn.addEventListener("click", async () => {
    if (busy || !saver) return;
    busy = true;
    btn.disabled = true;
    try {
      if (!whole) whole = await gather();
      say("Ready. Say yes to the save when it asks.");
      await saver.save({ filename: name, data: whole });
      say("Saved. Unzip it and open READ ME.");
    } catch (e) {
      const code = e && e.code;
      if (!code) whole = null;
      say(code === "declined" ? "Not saved. Press again when you want it."
        : code === "rate_limited" ? "A save is already open. Answer it, then press again."
        : code === "too_large" ? "This app cannot save a file this large. Open the board in a browser."
        : code ? "This view cannot save it (" + code + "). The pack is in the trailer chat as well."
        : "The pack did not arrive whole. Press again.");
    } finally {
      busy = false;
      btn.disabled = false;
    }
  });
  // the button is live only where a file can be saved
  btn.disabled = true;
  if (window.claude && window.claude.use) {
    window.claude.use("downloads").then((d) => { if (d) { saver = d; btn.disabled = false; } else off("This view cannot save a file. The pack is in the trailer chat as well."); },
      () => off("This view cannot save a file. The pack is in the trailer chat as well."));
  } else off("This view cannot save a file. The pack is in the trailer chat as well.");
})();

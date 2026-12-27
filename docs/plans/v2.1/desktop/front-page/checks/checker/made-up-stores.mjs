// Loaded into the website's server by numbers.mjs (--import): made-up answers for the App Store's lookup and for what the
// Admin saved. Whatever carries the made-up key is answered here and never leaves this machine.
const mode = JSON.parse(process.env.MADE_UP ?? "{}"); const real = globalThis.fetch;
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const answer = async (given, wrap) => { if (given === "down") throw new TypeError("fetch failed"); if (given === "fail") return json({ message: "made-up failure" }, 500); return json(wrap(given)); };
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : (input.href ?? input.url);
  if (url.includes("itunes.apple.com/lookup")) { if (mode.appleWait) await new Promise((r) => setTimeout(r, mode.appleWait)); return answer(mode.apple, (a) => ({ resultCount: a ? 1 : 0, results: a ? [{ averageUserRating: a[0], userRatingCount: a[1] }] : [] })); }
  if (url.includes("/rest/v1/site_settings")) return answer(mode.saved, (s) => s ?? []);
  if (new Headers(init?.headers ?? input.headers).get("apikey") === "made-up") return json([]);
  return real(input, init);
};

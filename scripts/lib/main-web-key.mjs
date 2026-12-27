// The main web's public address and anon key, read from purifyapp.net's own scripts into one command's environment (his
// standing word, "yes key always"): checked to be the anon role, printed and written nowhere. For the gate's export and
// its website (scripts/gate/export.mjs, scripts/gate/website.mjs).

const SITE = "https://purifyapp.net";
/** The main web's project. */
export const REF = "avbqyvjgcrucjwevwixt";

/** The main web's public address and anon key, from its own scripts; refused unless the anon role of its project. */
export async function mainWebKey() {
  const html = await (await fetch(`${SITE}/`)).text();
  const chunks = [...new Set(html.match(/\/_next\/static\/chunks\/[^"']+\.js/g) ?? [])];
  let url = null;
  let key = null;
  for (const c of chunks) {
    const js = await (await fetch(SITE + c)).text();
    url ??= js.match(/https:\/\/[a-z0-9]{20}\.supabase\.co/)?.[0] ?? null;
    for (const jwt of js.match(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g) ?? []) {
      let p = null;
      try {
        p = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString("utf8"));
      } catch {
        continue;
      }
      if (p.role && p.role !== "anon") throw new Error(`refused: the main web's scripts carry a key with the role ${p.role}; only the anon role is read`);
      if (p.role === "anon" && p.ref === REF) key = jwt;
    }
    if (url && key) break;
  }
  if (!url || !key || !url.includes(REF)) throw new Error("the main web's public address and anon key were not found in its own scripts");
  return { url, key };
}

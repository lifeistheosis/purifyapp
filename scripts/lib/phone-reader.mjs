// A made-up reader, signed in on the phone: the session as the apps keep it, and the answer to "who is this?".
//
// A name in the phone's storage is enough for what only asks whether somebody is signed in (readLocalSessionUser), and most of
// the walk needs no more. The page of Purify Plus asks the account itself before it asks the store, so the session has to be
// the real client's: a jar of what a browser would hold as cookies, each named for the project the build was made with.
import fs from "node:fs";
import path from "node:path";

const DAY = 86_400;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");

/** The project a build asks, read out of its own files. */
export function projectOf(out) {
  const look = (dir) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name);
      const found = f.isDirectory() ? look(p) : f.name.endsWith(".js") ? (/https:\/\/([a-z0-9]{20})\.supabase\.co/.exec(fs.readFileSync(p, "utf8"))?.[1] ?? null) : null;
      if (found) return found;
    }
    return null;
  };
  return look(path.join(out, "_next/static/chunks"));
}

/** `set`: what the phone keeps. `answer(ctx)`: the account says who it is. */
export function phoneReader(out) {
  const now = Math.floor(Date.now() / 1000);
  const user = { id: "00000000-0000-4000-8000-000000000000", aud: "authenticated", role: "authenticated", email: "reader@example.com", created_at: "2026-01-01T00:00:00Z", app_metadata: {}, identities: [], user_metadata: {} };
  const token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, role: "authenticated", aud: "authenticated", iat: now, exp: now + DAY })}.walk`;
  const session = { access_token: token, refresh_token: "walk", token_type: "bearer", expires_in: DAY, expires_at: now + DAY, user };
  const jar = JSON.stringify([{ name: `sb-${projectOf(out)}-auth-token`, value: `base64-${b64(session)}` }]);
  return {
    user,
    set: { "purify.supabase.auth": jar },
    answer: (ctx) =>
      ctx.route(/\/auth\/v1\/(user|token)/, (route) => {
        const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,OPTIONS" };
        if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
        return route.fulfill({ status: 200, contentType: "application/json", headers, body: JSON.stringify(/\/user/.test(route.request().url()) ? user : session) });
      }),
  };
}

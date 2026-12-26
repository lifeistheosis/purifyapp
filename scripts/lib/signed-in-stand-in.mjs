// The website's signed-in pages on this machine, for a walk. The built website asks Supabase whose session a cookie is
// (lib/supabase/middleware.ts), and sends a reader it does not know to the sign-in page: so no walk could open the
// profile's own page. Loaded into the server, this answers for a walk's own reader, whose token is signed "walk" and
// names nobody, and leaves every other ask as it is:
//   NODE_OPTIONS="--import $PWD/scripts/lib/signed-in-stand-in.mjs" npx next start -p 3100
// It opens nothing: a page's rows are still read with that token, which Supabase refuses.
//
// WALK_NOW=2027-01-01T06:00:00Z beside it sets the server's clock, so that the day an update opens on the website can be
// walked before it comes (What's New is drawn by the server).

if (process.env.RENDER) throw new Error("A stand-in for a walk on this machine, never for the live server.");

if (process.env.WALK_NOW) {
  const Clock = Date;
  const ahead = Clock.parse(process.env.WALK_NOW) - Clock.now();
  const now = () => Clock.now() + ahead;
  // The clock itself and not a class over it: the server copies what stands on Date into the room its proxy runs in.
  globalThis.Date = new Proxy(Clock, {
    construct: (clock, at, as) => Reflect.construct(clock, at.length ? at : [now()], as),
    get: (clock, name) => (name === "now" ? now : Reflect.get(clock, name)),
  });
}

const real = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = String(input?.url ?? input);
  if (!/\/auth\/v1\/user$/.test(url)) return real(input, init);
  const token = (new Headers(init?.headers ?? input?.headers).get("authorization") ?? "").replace(/^Bearer /, "");
  if (!token.endsWith(".walk")) return real(input, init);
  const { sub, email } = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
  // Signed in with Google, so that no page asks for a password first.
  return Response.json({ id: sub, aud: "authenticated", role: "authenticated", email, app_metadata: {}, user_metadata: {}, identities: [{ provider: "google" }], created_at: "2026-01-01T00:00:00Z" });
};

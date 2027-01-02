import { NextResponse } from "next/server";
import { corsPreflight, withCors } from "@/lib/api/cors";
import { createClientFromRequest } from "@/lib/supabase/server";

/**
 * Ends every session of the caller except the one they ask from.
 *
 * The website sends its cookie, the apps a bearer (cross-origin, hence CORS).
 * Either way the accounts server is asked with the caller's own access token,
 * which is how it knows the one session to keep, and its answer is the answer:
 * `ok` is said only once it has said yes. `auth.admin.signOut` needs no
 * service key; it goes by the token it is given.
 */
export async function POST(req: Request) {
  const supabase = await createClientFromRequest(req);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return withCors(
      NextResponse.json({ error: "Not signed in." }, { status: 401 }),
      req,
    );
  }
  const token =
    /^bearer\s+(\S+)/i.exec(req.headers.get("authorization") ?? "")?.[1] ??
    (await supabase.auth.getSession()).data.session?.access_token;
  const done = token
    ? await supabase.auth.admin
        .signOut(token, "others")
        .then(({ error }) => !error)
        .catch(() => false)
    : false;
  if (!done) {
    return withCors(
      NextResponse.json(
        { error: "Couldn't revoke the other sessions." },
        { status: 500 },
      ),
      req,
    );
  }
  return withCors(NextResponse.json({ ok: true }), req);
}

export const OPTIONS = corsPreflight;

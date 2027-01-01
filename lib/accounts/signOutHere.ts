import { forgetNativeSession } from "@/lib/supabase/nativeStore";

/**
 * Signing out on this device, answered or not.
 *
 * supabase-js asks its server to end the session first, and when the server cannot be reached it says so and keeps the
 * sign-in. In the apps nothing else ends it, so a reader who signed out without a signal was brought to Today as if it
 * were done with the account still open, on a phone that may have been about to be handed on (2.1).
 *
 * So in the apps the phone forgets the sign-in by itself. Asked again with nothing kept, the library has no one to ask
 * the server about: it tells every listener of the sign-out, as it does when it is answered. The server's own half, the
 * session's ending there, is then left to its age; what this phone held of it is gone.
 *
 * On the website the server clears the cookies (app/api/auth/signout), and nothing here is forgotten for it.
 */
export async function signOutHere(
  auth: { signOut: (how: { scope: "local" }) => Promise<{ error: unknown }> },
  native: boolean,
): Promise<void> {
  const answered = await auth.signOut({ scope: "local" }).then((r) => !r.error).catch(() => false);
  if (answered || !native) return;
  forgetNativeSession();
  await auth.signOut({ scope: "local" }).catch(() => {});
}

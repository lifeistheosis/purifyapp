import { ReaderPrefsProvider } from "@/components/reader/ReaderPrefs";
import { AccountFrame } from "@/components/account/AccountFrame";
import { AccountScreenGate } from "@/components/account/AccountScreenGate";
import { AccountTopBar } from "@/components/account/AccountTopBar";

/**
 * Layout for the signed-in account sub-routes:
 *   /account/profile · /account/security · /account/notifications ·
 *   /account/data · /account/sessions · /account/eikon-box
 *
 * Lives in a `(signed)` route group so it only wraps these sub-routes, not
 * the unsigned `/account` chooser at the leaf.
 *
 * Two shapes. On the desktop, who the reader is stands at the left, held in
 * place, with the sections under it (AccountFrame). On a phone, and in the apps at any
 * width, each screen is a row of the one Settings, so it wears a bar with its
 * own name and a way back there (AccountTopBar) and the strip and the tabs
 * are not drawn: they were a second way round the same screens.
 *
 * Auth is enforced in two independent places, one per surface:
 *   - WEB: server middleware (lib/supabase/middleware via proxy.ts) bounces
 *     unsigned users off /account/* before this renders.
 *   - NATIVE: no server middleware and no build-time session, so the
 *     client-side <AccountAuthGate> resolves the WebView session at runtime
 *     (by way of <AccountScreenGate>, which leaves Notifications open to a
 *     reader with no account).
 * The old server `getUser() + redirect` was removed because in the local-first
 * static export it baked a redirect to /signin into every account page.
 */
export default function SignedAccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ReaderPrefsProvider>
      <AccountTopBar />
      <section className="px-4 md:px-8 py-6 md:pb-14 md:pt-10 bg-page min-h-[calc(100dvh-72px)]">
        <article className="mx-auto max-w-[820px] lg:max-w-[1176px] w-full">
          <AccountScreenGate>
            <AccountFrame>{children}</AccountFrame>
          </AccountScreenGate>
        </article>
      </section>
    </ReaderPrefsProvider>
  );
}

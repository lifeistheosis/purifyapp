"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { reportError } from "@/lib/errors/report";
import { forgetWriting, LEAVING_MS, mendByReload, reloadMends } from "@/lib/errors/staleReload";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // This boundary renders inside the root layout, so the provider is
  // normally present; if the crash took the provider down too, t()
  // degrades to raw keys, which is acceptable on a crash page.
  const { t } = useTranslate();
  // A part of the website's code that is no longer there, after a silent drop
  // (lib/errors/staleBuild.ts): the website is asked, and when it answers the
  // page is loaded again, once, and the wall is not shown. Asked on the first
  // draw, so the wall never flashes, and only asked: React may draw this more
  // than once before it stands, so the page is loaded again below, by the
  // screen that does (lib/errors/staleReload.ts).
  const [reloading, setReloading] = useState(() => reloadMends(error));
  useEffect(() => {
    if (!reloading) return;
    let here = true;
    let late = 0;
    void mendByReload(error, () => here).then((going) => {
      if (!here) return;
      // The website does not answer, or the reader had written something on this page: say so, and Try again gives the
      // page back. Or the page is on its way: still here after that, it has not come, and the same is said.
      if (!going) setReloading(false);
      else late = window.setTimeout(() => setReloading(false), LEAVING_MS);
    });
    return () => {
      here = false;
      window.clearTimeout(late);
    };
  }, [error, reloading]);

  useEffect(() => {
    // The errors list (admin A10): the screen that failed, once. Not a stale
    // part being mended by the reload: only one that the reload did not mend.
    if (reloading) return;
    reportError({ source: "screen", message: error });
    if (process.env.NODE_ENV === "development") {
      // Surface in dev so the developer can see what blew up without
      // shipping logs to production.

      console.error("[error.tsx]", error);
    }
  }, [error, reloading]);

  if (reloading) return <main className="min-h-screen bg-night" aria-busy="true" />;
  return (
    <main className="min-h-screen bg-night flex items-center justify-center px-5 py-16">
      <div className="mx-auto max-w-[640px] w-full text-center">
        <p className="font-sans text-caption font-semibold text-paper/55 mb-6">
          {t("error.eyebrow")}
        </p>
        <h1 className="font-serif text-display-sm md:text-display text-paper leading-[1.1]">
          {t("error.h1")}
        </h1>
        <p className="mt-5 font-sans text-body text-paper/65 max-w-[480px] mx-auto leading-[1.6]">
          {t("error.body")}
        </p>
        {error.digest && (
          <p className="mt-4 font-sans text-eyebrow text-paper/45 tabular-nums">
            {t("error.ref", { digest: error.digest })}
          </p>
        )}
        <div className="mt-10 flex items-center justify-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => {
              // The page is drawn afresh: what was written on it went with it, and this screen has said so.
              forgetWriting();
              reset();
            }}
            className="rounded-pill border border-gold/55 bg-gold/15 hover:bg-gold/25 px-5 h-[44px] font-sans text-ui font-semibold text-paper transition-colors"
          >
            {t("error.tryAgain")}
          </button>
          <Link
            href="/"
            className="rounded-pill border border-paper/15 bg-paper/[0.04] hover:bg-paper/10 px-5 h-[44px] inline-flex items-center font-sans text-ui font-medium text-paper/85 transition-colors"
          >
            {t("error.returnHome")}
          </Link>
        </div>
      </div>
    </main>
  );
}

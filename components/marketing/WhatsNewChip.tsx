"use client";

// The hero "What's new" chip. While the current release is unseen the word
// New stands first on its line, plain and white as on every new thing in the
// app (his word of 2026-12-26, note 56; components/library/NewMarks.tsx): it
// was a filled badge with a halo breathing behind it. It clears the moment the
// reader opens the changelog (here on click, and again on the /whats-new page
// itself). The seen state is the version string in localStorage, read through
// useSyncExternalStore so there is no hydration flash; the word returns on its
// own the next time we ship a bump.

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useAccountHeard } from "@/lib/library/newMarks";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import {
  subscribeSeen,
  getSeenSnapshot,
  getServerSeenSnapshot,
  markWhatsNewSeen,
} from "@/lib/whatsNew/seenStore";

// The chip's tagline tracks the newest patch so it never drifts from the
// version string beside it. The page hands both over as props (app/page.tsx
// reads the newest patch readers are told of on the server). Until 1.9 this file imported
// lib/changelog itself, and because it is a client component every patch
// note ever written (data/changelog/patches.json, 175 KB) rode in the
// scripts the front door loads, on the website and at every start of the
// apps, to show one title (docs/1.9-build/notes/optimization-fable.md,
// item 8). lib/whatsNew/__tests__/notesStayOffTheClient.test.ts holds it.
export function WhatsNewChip({ version, tagline }: { version: string; tagline: string }) {
  const { t } = useTranslate();
  const seenVersion = useSyncExternalStore(
    subscribeSeen,
    getSeenSnapshot,
    getServerSeenSnapshot,
  );
  // Hold the word back until the component has mounted on the client. The
  // server can't read localStorage, so an SSR render of the word would show
  // it to *everyone* on first paint and then yank it away once hydration
  // learns the reader has already seen this release, the split-second "New"
  // flash. Gating on `mounted` means the first paint never carries it;
  // it then appears (and stays) only for readers who genuinely haven't opened
  // the current version. No flash, no flicker.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // 0-delay defer keeps the state flip out of the effect body proper,
    // matching the existing pattern in InstallPrompt etc.
    // (react-hooks/set-state-in-effect).
    const tm = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(tm);
  }, []);
  const heard = useAccountHeard();
  const isUnseen = mounted && heard && seenVersion !== version;

  return (
    <Link
      href="/whats-new"
      onClick={() => markWhatsNewSeen(version)}
      style={{ animationDelay: "120ms" }}
      className="hero-copy-in group inline-flex items-center gap-2 rounded-pill border border-paper/20 bg-paper/[0.06] px-3 py-1.5 mb-7 hover:bg-paper/10 hover:border-paper/35 transition-colors duration-150"
    >
      <span className="font-sans text-caption sm:text-detail text-paper/85 group-hover:text-paper transition-colors">
        {isUnseen && (
          <>
            <span data-new-mark="" className="font-semibold text-paper">
              {t("library.new")}
            </span>
            {" · "}
          </>
        )}
        {version} · {tagline}
      </span>
      <ChevronRight size={14} aria-hidden className="shrink-0 text-paper/55 transition-colors group-hover:text-paper rtl:-scale-x-100" />
    </Link>
  );
}

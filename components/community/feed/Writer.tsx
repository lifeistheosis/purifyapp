"use client";

import { useContext, type ReactNode } from "react";

import { ClergySeal } from "@/components/community/ClergySeal";
import { SupporterMark } from "@/components/community/SupporterMark";
import { SupporterMarkButton } from "@/components/community/SupporterMarkButton";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import type { CommunityPost, CommunityReply } from "@/lib/community/types";
import { prefetchProfile } from "@/lib/profile/cache";
import { nameColorClass } from "@/lib/profile/nameColor";
import type { ProfileSeed } from "@/lib/profile/publicProfile";
import { READERS_WORDS } from "@/components/community/readersWords";

import { ProfileOpenerContext } from "./contexts";

/** What the feed knows of a post's or a reply's writer, for their profile to open with. Null from before profiles. */
export function writerSeed(of: CommunityPost | CommunityReply): ProfileSeed | null {
  return of.author_handle
    ? {
        handle: of.author_handle,
        name: of.author_name,
        avatar: of.author_avatar,
        verified: of.author_verified,
        tier: of.author_mark ?? null,
        decoration: of.author_decoration ?? null,
        clergy: of.author_clergy ?? null,
        nameColor: of.author_name_color ?? null,
        // Undefined when the server did not say (an older one sends no author_status): the card
        // keeps the line's place then (lib/profile/openedFirst.ts, statusWay).
        status: of.author_status,
        colors: of.author_colors,
      }
    : null;
}

/**
 * An author's name and picture, as the way into their profile.
 *
 * A post or reply from before profiles has no @handle, and then this is the
 * plain row it always was. `decorative` is for a picture beside a name that
 * opens the same profile: one stop for the keyboard and the screen reader,
 * not two.
 */
export function AuthorButton({
  seed,
  decorative = false,
  className,
  smallBecause,
  children,
}: {
  seed: ProfileSeed | null;
  decorative?: boolean;
  className?: string;
  /**
   * Why this button may stay under 44px, named on it for checkMock
   * (data-mock-allow), where a larger reach would cover words a reader taps.
   */
  smallBecause?: string;
  children: ReactNode;
}) {
  const opener = useContext(ProfileOpenerContext);
  if (!seed || !opener) return <span className={className}>{children}</span>;
  return (
    <button
      type="button"
      onClick={() => opener.open(seed.handle, seed)}
      // The profile starts loading as the finger lands, before the tap ends.
      onPointerDown={() => prefetchProfile(seed.handle)}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") opener.hover(seed.handle, seed, e.currentTarget);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") opener.leave();
      }}
      tabIndex={decorative ? -1 : undefined}
      aria-hidden={decorative ? true : undefined}
      {...(smallBecause ? { "data-mock-allow": "target", "data-mock-why": smallBecause } : {})}
      className={cn("group text-start", className)}
    >
      {children}
    </button>
  );
}

/**
 * A writer's name with what stands beside it, in the order their standing has:
 * the clergy's seal, the tick, and last the Plus cross, which is support and
 * not standing. The cross is outside the name's button: a tap on it says what
 * it means, and a tap on the name opens the profile. `still` is the same with
 * nothing to tap, over a post that is being written.
 */
export function WriterName({
  of,
  seed,
  seal = 15,
  still = false,
  className,
}: {
  of: Pick<CommunityPost | CommunityReply, "author_name" | "author_name_color" | "author_clergy" | "author_verified" | "author_mark">;
  seed: ProfileSeed | null;
  seal?: number;
  still?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("flex min-w-0 max-w-full items-center gap-1", className)}>
      <AuthorButton
        seed={seed}
        smallBecause="a 44px reach here would cover the line under the name; the picture beside it is the 44px way to the profile"
        className="relative z-[1] inline-flex min-w-0 items-center gap-1"
      >
        <span
          {...READERS_WORDS}
          className={cn("truncate font-semibold", nameColorClass(of.author_name_color), seed && "decoration-quiet underline-offset-2 group-hover:underline")}
        >
          {of.author_name}
        </span>
        <ClergySeal mark={of.author_clergy} size={seal} />
        {of.author_verified ? <VerifiedBadge size={seal} /> : null}
      </AuthorButton>
      {still ? (
        <SupporterMark tier={of.author_mark} size={seal} />
      ) : of.author_mark ? (
        <span className="relative z-[1] inline-flex shrink-0">
          <SupporterMarkButton tier={of.author_mark} size={seal} />
        </span>
      ) : null}
    </span>
  );
}

/**
 * The verified badge.
 *
 * shrink-0 beside a truncating name: without it the check is the thing that
 * gets squeezed out on a narrow screen, which is exactly backwards, since the
 * name is already readable when truncated and a half-drawn tick is not.
 *
 * aria-label rather than a decorative hidden icon. Whether an account is
 * verified is information, not ornament, and a screen reader should say so.
 *
 * Grey from 1.8, in the house greys beside a name (the owner's pick of r3-02
 * drew the marks so, an open question built as drawn): the clergy seal is
 * the white one, lit (ClergySeal), the tick a quiet grey under it, and the
 * Plus cross silver (SupporterMark). The disc's grey is mixed from the page's
 * own ink and ground (app/globals.css, .verified-tick), so it is grey on
 * every palette, Parchment included.
 */
function VerifiedBadge({ size = 15 }: { size?: number }) {
  const { t } = useTranslate();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="verified-tick shrink-0"
      role="img"
      aria-label={t("community.verified")}
    >
      <path
        className="verified-tick-disc"
        d="M12 1.6l2.36 1.64 2.84-.44 1.2 2.62 2.6 1.24-.46 2.84L22.4 12l-1.86 2.46.46 2.84-2.6 1.24-1.2 2.62-2.84-.44L12 22.4l-2.36-1.64-2.84.44-1.2-2.62-2.6-1.24.46-2.84L1.6 12l1.86-2.46-.46-2.84 2.6-1.24 1.2-2.62 2.84.44L12 1.6z"
      />
      <path
        d="M7.6 12.3l2.9 2.9 5.9-6.1"
        fill="none"
        stroke="var(--on)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

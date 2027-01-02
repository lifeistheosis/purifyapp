"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { CommunityPost } from "@/lib/community/types";
import type { ProfileSeed } from "@/lib/profile/publicProfile";

/** The reader, as the feed names them. Null while signed out. */
export type Me = { id: string; name: string; avatar: string | null } | null;

/**
 * How anything in the feed opens a profile: a name, a picture, an @mention.
 * Given once by the screen, so a memoised card needs no new props and every
 * way in shares the prefetch and the hover card.
 */
export type ProfileOpener = {
  open: (handle: string, seed?: ProfileSeed) => void;
  hover: (handle: string, seed: ProfileSeed, el: HTMLElement) => void;
  leave: () => void;
};
export const ProfileOpenerContext = createContext<ProfileOpener | null>(null);

/**
 * How a card opens its post's page. `answering` is the reader who pressed the
 * replies: they came to read or write one, so the page opens at them.
 */
export type PostOpener = (post: CommunityPost, answering?: boolean) => void;
export const PostOpenerContext = createContext<PostOpener>(() => {});

/**
 * Whether the reader is Purify's staff (a moderator or an admin), and whether
 * they are the owner. It comes with the reader's own read, and is asked for
 * only by what shows them something more: a post's menu, the saint of the
 * day's calendar, a tagged post.
 */
export type Standing = { staff: boolean; owner: boolean };
export const NO_STANDING: Standing = { staff: false, owner: false };
export const StandingContext = createContext<Standing>(NO_STANDING);

/** A part of a card that is drawn again by itself when the reader's standing comes. */
export function ForStaff({ children }: { children: (who: Standing) => ReactNode }) {
  return children(useContext(StandingContext));
}

/** Says one plain line at the foot of the screen, in the app's own toast: a save that failed, a thing done. `go` is the way to what it speaks of. */
export type Say = (line: string, go?: { label: string; href: string }) => void;
export const SayContext = createContext<Say>(() => {});

/**
 * What a like and the candle do for a reader who is signed out (2.1, note 45):
 * say that it takes an account, with the way there. They did nothing and said
 * nothing (the check of Android 130, find 4). Given the post it was pressed
 * on, for the way back. Null while somebody is signed in, and until it is
 * known who reads.
 */
export const SignInAskContext = createContext<((postId?: string) => void) | null>(null);

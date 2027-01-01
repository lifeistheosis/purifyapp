"use client";
// What the bell's one list is made of, besides the inbox and the orders it already read (2.1; the plan is
// docs/plans/v2.1/notifications-revamp/): the updates, the YouTube videos, new pieces in the shop and the reader's
// own prayer reminders, each said as a FeedItem (./feed.ts).

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api/client";
import { christmasSeason, giftSeasonYear } from "@/lib/gifts/season";
import type { KeptNotifications } from "@/lib/notifications/kept";
import { prayerDoor } from "@/lib/prayers/prayerDoor";
import { productHref } from "@/lib/shop/productHref";
import { bannerOf } from "@/lib/whatsNew/banner";
import { toldVersion } from "@/lib/whatsNew/opens";
import { RELEASE_INDEX } from "@/lib/whatsNew/releaseIndex";
import { featureRelease } from "@/lib/whatsNew/version";

import type { FeedItem } from "./feed";

/** How many updates before this build's stand in the list. */
export const PAST_UPDATES = 2;

/** "2.0" against "2.1", by their numbers: below 0 when `a` is the older. */
function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/**
 * This build's release, pinned, and the ones before it as history: "when we move to version 2.1, the version 2.0
 * gets unpinned and it gets put down on the list" (his word, 2026-12-18). Never a release newer than the build's
 * own: the website may know of one the app has not been given yet. Nor one before its day (lib/whatsNew/opens.ts).
 */
export function releaseItems(fresh: boolean): { pinned: FeedItem | null; past: FeedItem[] } {
  const own = featureRelease(toldVersion());
  const banner = bannerOf(own);
  const rows = RELEASE_INDEX.filter((r) => compareVersions(r.version, own) <= 0);
  const mine = rows.find((r) => r.version === own) ?? null;
  const pinned: FeedItem | null = mine
    ? {
        key: `update:${mine.version}`,
        kind: "update",
        at: `${mine.date}T12:00:00Z`,
        href: "/whats-new",
        fresh,
        title: mine.title,
        detail: mine.version,
        picture: banner ? { src: banner.avif, alt: banner.alt } : null,
      }
    : null;
  // The two feature releases before it: a patch is part of its release, and a long run of old updates the reader
  // never had would crowd the list.
  const past = rows
    .filter((r) => r !== mine && /^\d+\.\d+$/.test(r.version))
    .slice(0, PAST_UPDATES)
    .map<FeedItem>((r) => ({
      key: `update:${r.version}`,
      kind: "update",
      at: `${r.date}T12:00:00Z`,
      href: "/whats-new",
      fresh: false,
      title: r.title,
      detail: r.version,
    }));
  return { pinned, past };
}

/** The reader's prayer reminders, for their own day alone, so they never crowd the history. */
export function reminderItems(kept: KeptNotifications | null, now: Date): FeedItem[] {
  if (kept?.reminders?.kind !== "subscribed") return [];
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const out: FeedItem[] = [];
  for (const which of ["morning", "evening"] as const) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(kept.reminders.times[which] ?? "");
    if (!m) continue;
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number(m[1]), Number(m[2]));
    out.push({
      key: `reminder:${day}:${which}`,
      kind: "reminder",
      at: at.toISOString(),
      href: prayerDoor(which),
      fresh: false,
      title: which,
    });
  }
  return out;
}

export type Video = { id: string; title: string; published: string; picture: string };
export type NewPiece = { slug: string; name: string; published: string };

/** Read once an open, shared by every bell on the screen; nothing when signed out of the network. */
function shared<T>(path: string, pick: (json: unknown) => T[]) {
  let promise: Promise<T[]> | null = null;
  let value: T[] = [];
  return function useShared(): T[] {
    const [list, setList] = useState<T[]>(value);
    useEffect(() => {
      let alive = true;
      promise ??= apiFetch(path)
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => (value = json ? pick(json) : []))
        .catch(() => (value = []));
      void promise.then((v) => alive && setList(v));
      return () => {
        alive = false;
      };
    }, []);
    return list;
  };
}

const isString = (v: unknown): v is string => typeof v === "string" && v.length > 0;

/** Purify's newest YouTube videos, read by the website from the channel's own public feed. */
export const useVideos = shared<Video>("/api/notifications/videos?v=1", (json) => {
  const list = (json as { videos?: unknown }).videos;
  return Array.isArray(list)
    ? list.filter((v): v is Video => !!v && isString(v.id) && isString(v.title) && isString(v.published) && isString(v.picture))
    : [];
});

/** Pieces new in the shop, newest first. */
export const useNewPieces = shared<NewPiece>("/api/shop/new?v=1", (json) => {
  const list = (json as { pieces?: unknown }).pieces;
  return Array.isArray(list)
    ? list.filter((p): p is NewPiece => !!p && isString(p.slug) && isString(p.name) && isString(p.published))
    : [];
});

/** The newest video pinned beside the update; the ones before it in the list. */
export function videoItems(videos: readonly Video[], seenAt: string | null): { pinned: FeedItem | null; past: FeedItem[] } {
  const sorted = [...videos].sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
  const items = sorted.map<FeedItem>((v) => ({
    key: `video:${v.id}`,
    kind: "video",
    at: v.published,
    href: `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`,
    fresh: !seenAt || Date.parse(v.published) > Date.parse(seenAt),
    title: v.title,
    picture: { src: v.picture, alt: v.title },
  }));
  return { pinned: items[0] ?? null, past: items.slice(1) };
}

export function pieceItems(pieces: readonly NewPiece[], native: boolean, seenAt: string | null): FeedItem[] {
  return pieces.map((p) => ({
    key: `shop:${p.slug}`,
    kind: "shop",
    at: p.published,
    href: productHref(p, native),
    fresh: !seenAt || Date.parse(p.published) > Date.parse(seenAt),
    title: p.name,
  }));
}

/**
 * The gift of Plus in the bell, in its Christmas season, on the website alone (2.1, suggestions round 1, item 1; his
 * word of 2026-12-18: "that could also show up in the notifications"). One row a season, named by the season's year
 * so a reader who swiped it away does not meet it again until the next Christmas; it stands from December 18, the
 * day it was asked for, each year. Never in the apps: a door from inside them to a card payment for a digital good
 * breaks the stores' rules.
 */
export function giftItems(now: Date, native: boolean): FeedItem[] {
  if (native || !christmasSeason(now)) return [];
  const year = giftSeasonYear(now);
  const at = `${year}-12-18T12:00:00.000Z`;
  if (Date.parse(at) > now.getTime()) return [];
  return [{ key: `gift:${year}`, kind: "gift", at, href: "/give", fresh: false }];
}

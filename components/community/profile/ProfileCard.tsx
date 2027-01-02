"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { ClergySeal } from "@/components/community/ClergySeal";
import { SocialLinkIcon } from "@/components/community/profile/SocialLinkIcon";
import { READERS_WORDS } from "@/components/community/readersWords";
import { SymbolText } from "@/components/community/SymbolText";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PictureCreditNote } from "@/components/saints/PictureCredit";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { Book } from "@/components/ui/icons/Book";
import { Calendar } from "@/components/ui/icons/Calendar";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Church } from "@/components/ui/icons/Church";
import { Cross } from "@/components/ui/icons/Cross";
import { Lock } from "@/components/ui/icons/Lock";
import { Share } from "@/components/ui/icons/Share";
import { openedByTap } from "@/components/ui/openedByTap";
import { apiFetch } from "@/lib/api/client";
import { getBook, localBookNames, referenceIn } from "@/lib/bible/books";
import { cn } from "@/lib/cn";
import { exported } from "@/lib/errors/exported";
import { clergyLabelKey } from "@/lib/profile/clergy";
import { recordDate } from "@/lib/profile/dates";
import type { PublicProfile } from "@/lib/profile/publicProfile";
import { networkName } from "@/lib/profile/socialLinks";
import type { PictureWords } from "@/lib/share/verseCard";

// Words as a picture, loaded on the first Share: a profile carries no canvas
// for a reader who never shares (components/today/VerseCardActions.tsx).
const PictureSheet = openedByTap(() => import("@/components/share/PictureSheet").then((m) => exported(m, "PictureSheet")));

/**
 * What stands under a profile's head (ProfileHead.tsx), on the sheet, on the shared page and on the Plus page's try
 * window (N41): the reader's own words first, then the saint who prays for them with his icon at a size that can be
 * looked at, the verse in the letters Scripture is read in, and the rest as rows of one group. No streak (a count of
 * days kept, shown to everyone, runs against "on prayer, no figures").
 *
 * Every color is the card's own (app/pieces.css), so in a reader's theme all of it is that theme's.
 */

/** Follow, and Following once it is so: as wide as the wider of the two, so nothing beside it moves. */
export function followClass(following: boolean): string {
  return cn("ui-quiet min-w-[124px]", !following && "ui-on");
}

/**
 * What arrives after its loading lines fades in on the house curve instead of appearing in one frame (build 95 note 13).
 * Opacity only, filling backwards, so it keeps no stacking context once it is there. With motion off it is simply there.
 */
export const ARRIVE = "pf-fade";

/** A name day or a prayer request: the first card under the head, with the one thing to do about it. */
export function ProfileMoment({ icon, title, detail, count, action }: { icon: ReactNode; title: string; detail?: string; count: string | null; action: ReactNode }) {
  return (
    <div className="ui-card flex flex-wrap items-center gap-x-4 gap-y-3 text-start">
      <span className="inline-flex shrink-0 text-ink" aria-hidden="true">
        {icon}
      </span>
      <span className="min-w-[9rem] flex-1">
        <span className="ui-text block font-semibold">{title}</span>
        {detail ? <span className="ui-line block break-words">{detail}</span> : null}
        {count ? <span className="ui-caption block">{count}</span> : null}
      </span>
      {action}
    </div>
  );
}

/** The patron saint's icon and his name day, from the library in brief; null until it is read. */
function usePatron(slug: string, locale: string): { icon: string | null; nameDay: string | null } | null {
  const [got, setGot] = useState<{ key: string; icon: string | null; nameDay: string | null } | null>(null);
  const key = `${slug} ${locale}`;
  useEffect(() => {
    let live = true;
    void import("@/lib/profile/patron").then((m) => {
      const facts = m.patronFacts(slug);
      // Held together: a date is never parted at a line's end (lib/profile/dayWords.ts).
      if (live) setGot({ key, icon: facts?.icon ?? null, nameDay: facts?.feast ? m.feastLabel(facts.feast, locale).replace(/ /g, "\u00a0") : null });
    });
    return () => {
      live = false;
    };
  }, [slug, locale, key]);
  return got && got.key === key ? got : null;
}

/**
 * The patron saint: his icon, only when its rights are settled (lib/saints/iconRights.ts; any other saint stands with the
 * cross, never a stand-in face), his name, and the name day. It opens his page.
 */
export function PatronCard({ patron, onNavigate }: { patron: { slug: string; name: string }; onNavigate?: () => void }) {
  const { t, locale } = useTranslate();
  const facts = usePatron(patron.slug, locale);
  return (
    <Link href={`/saints/${patron.slug}`} onClick={onNavigate} prefetch={false} data-profile-patron={patron.slug} className="press-card ui-card pf-saint text-start">
      <span className="pf-icon">
        {facts?.icon ? (
          <ArrivingImage src={facts.icon} className="absolute inset-0 h-full w-full object-cover object-[50%_20%]" decoding="async" />
        ) : facts ? (
          <Cross size={26} aria-hidden />
        ) : null}
      </span>
      <PictureCreditNote src={facts?.icon} />
      <span className="pf-saint-words">
        <span className="ui-caption block">{t("profile.patronSaint")}</span>
        <span className="ui-heading mt-1 block">{patron.name}</span>
        {/* Its line is kept while the name day is read, so nothing moves when it comes. */}
        <span className="ui-line mt-1 block min-h-[1.4em]">{facts?.nameDay ? t("profile.patronNameDay", { date: facts.nameDay }) : null}</span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-quiet rtl:-scale-x-100" />
    </Link>
  );
}

/** A verse's words, by its stored reference ("john/1/5"), kept for the visit. */
const VERSES = new Map<string, Promise<string | null>>();
function verseWords(ref: string): Promise<string | null> {
  const known = VERSES.get(ref);
  if (known) return known;
  const [book, chapter, verse] = ref.split("/");
  const asked = apiFetch(`/api/bible/verse?book=${encodeURIComponent(book)}&chapter=${Number(chapter)}&verse=${Number(verse)}`)
    .then((r) => (r.ok ? (r.json() as Promise<{ verses?: { text: string }[] }>) : null))
    .then((j) => j?.verses?.map((v) => v.text).join(" ") || null)
    .catch(() => null);
  VERSES.set(ref, asked);
  // A miss is not kept: a phone that had no signal for one ask may have it for the next.
  void asked.then((text) => {
    if (text === null && VERSES.get(ref) === asked) VERSES.delete(ref);
  });
  return asked;
}

export function useVerseWords(ref: string): { ref: string; text: string | null } | null {
  const [got, setGot] = useState<{ ref: string; text: string | null } | null>(null);
  useEffect(() => {
    let live = true;
    void verseWords(ref).then((text) => {
      if (live) setGot({ ref, text });
    });
    return () => {
      live = false;
    };
  }, [ref]);
  return got && got.ref === ref ? got : null;
}

/**
 * The favourite verse: the words whole, as the Bible in Purify has them, with the reference and the edition; Open goes to
 * the verse, and Share makes a picture of it (components/share/PictureSheet.tsx). `onPicture` hears the picture sheet
 * open and close, so the profile under it stays open while it does.
 */
export function VerseCard({
  verse,
  onNavigate,
  onPicture,
}: {
  verse: { ref: string; label: string; href: string };
  onNavigate?: () => void;
  onPicture?: (open: boolean) => void;
}) {
  const { t } = useTranslate();
  const book = verse.ref.split("/")[0];
  const words = useVerseWords(verse.ref);
  const reference = referenceIn(verse.label, book, localBookNames(t));
  // Brenton's Septuagint for the Old Testament, the King James for the rest,
  // named as the Verse of the Day names it.
  const edition = t(getBook(book)?.source === "brenton-lxx-pd" ? "reading.collection.brenton" : "reading.collection.kjv");
  const [sharing, setSharing] = useState(false);
  // Mounted on the first Share and kept, so it can close as it opened.
  const [made, setMade] = useState(false);
  // A card taken away with its picture sheet up says the sheet is down.
  const sharingNow = useRef({ sharing, onPicture });
  useEffect(() => {
    sharingNow.current = { sharing, onPicture };
  });
  useEffect(
    () => () => {
      if (sharingNow.current.sharing) sharingNow.current.onPicture?.(false);
    },
    [],
  );
  const picture = useMemo<PictureWords | null>(
    () => (words?.text ? { text: words.text, reference, note: edition } : null),
    [words, reference, edition],
  );
  return (
    <div data-profile-verse={verse.ref} className="ui-card text-start">
      <p className="ui-caption">{t("profile.favoriteVerse")}</p>
      {words === null || words.text ? (
        words?.text ? (
          <p dir="auto" className={cn("pf-verse mt-2", ARRIVE)}>{words.text}</p>
        ) : (
          // The words are on their way: three of their own lines held for them, what most verses take, so nothing under them moves.
          <span aria-hidden className="pf-verse pf-verse-held mt-2 block">
            <span />
            <span />
            <span />
          </span>
        )
      ) : null}
      <div className="-mb-2 -me-3 mt-2 flex items-center">
        <p className="ui-line flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
          <span className="font-semibold text-ink">{reference}</span>
          <span>{edition}</span>
        </p>
        <Link href={verse.href} onClick={onNavigate} prefetch={false} aria-label={t("today.verse.openChapter")} className="ui-icon tap-press shrink-0">
          <Book size={20} />
        </Link>
        {picture ? (
          <button
            type="button"
            aria-label={t("today.verse.shareAsPicture")}
            onClick={() => {
              setMade(true);
              setSharing(true);
              onPicture?.(true);
            }}
            className="ui-icon tap-press shrink-0"
          >
            <Share size={20} />
          </button>
        ) : null}
      </div>
      {made && picture ? (
        <PictureSheet
          open={sharing}
          onClose={() => {
            setSharing(false);
            onPicture?.(false);
          }}
          words={picture}
          title={t("picture.title")}
          name={reference}
          caption={`${reference}\n${edition}`}
          layer="over-player"
        />
      ) : null}
    </div>
  );
}

/** One row of the group: what it is in its icon, the fact, and its name under it. */
function Fact({ icon, name, children }: { icon: ReactNode; name: string; children: ReactNode }) {
  return (
    <div className="ui-row">
      {icon}
      <span className="ui-words">
        {children}
        <small>{name}</small>
      </span>
    </div>
  );
}

/** About: the reader's words, their saint, their verse, and the rest as rows. A private profile says so and no more. */
export function ProfileAbout({
  profile,
  onNavigate,
  onPicture,
}: {
  profile: Pick<PublicProfile, "bio" | "patronSaint" | "favoriteVerse" | "joinedAt" | "private"> &
    Partial<Pick<PublicProfile, "parish" | "nowReading" | "clergy" | "links">>;
  /** Called before following a link out of the profile, so an overlay can close. */
  onNavigate?: () => void;
  onPicture?: (open: boolean) => void;
}) {
  const { t, locale } = useTranslate();
  if (profile.private) {
    return (
      <div className="ui-card flex items-center gap-4">
        <Lock size={22} aria-hidden className="shrink-0 text-quiet" />
        <p className="ui-text min-w-0">{t("profile.privateNotice")}</p>
      </div>
    );
  }
  const since = profile.joinedAt ? recordDate(profile.joinedAt, locale, { month: "long", day: "numeric", year: "numeric" }) : null;
  const reading = profile.nowReading;
  const clergy = profile.clergy;
  // Where they serve, without saying the parish twice when the profile's own
  // parish line already says it.
  const sameParish = clergy?.parish && profile.parish && clergy.parish.trim().toLowerCase() === profile.parish.trim().toLowerCase();
  const clergyWhere = clergy ? [sameParish ? null : clergy.parish, clergy.jurisdiction].filter(Boolean).join(" · ") : "";
  const links = profile.links ?? [];
  return (
    <>
      {profile.bio ? (
        <div className="pb-2 text-start">
          <p role="heading" aria-level={3} className="ui-caption">
            {t("profile.aboutMe")}
          </p>
          {/* Theirs, and said so for the check (../readersWords.ts): a long dash a reader typed is not the app's. */}
          <p dir="auto" {...READERS_WORDS} className="ui-text mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
            <SymbolText text={profile.bio} />
          </p>
        </div>
      ) : null}
      {profile.patronSaint ? <PatronCard patron={profile.patronSaint} onNavigate={onNavigate} /> : null}
      {profile.favoriteVerse ? <VerseCard verse={profile.favoriteVerse} onNavigate={onNavigate} onPicture={onPicture} /> : null}
      {clergy || reading || profile.parish || since ? (
        <div className="ui-group">
          {clergy ? (
            // Who they are to the Church, said once, plainly: the seal's name, then where they serve when they shared it.
            <div className="ui-row">
              <ClergySeal mark={clergy.rank ?? "clergy"} size={24} />
              <span className="ui-words">
                {t(clergyLabelKey(clergy.rank ?? "clergy"))}
                {clergyWhere ? <small {...READERS_WORDS}>{clergyWhere}</small> : null}
              </span>
            </div>
          ) : null}
          {reading ? (
            <Link href={reading.href} onClick={onNavigate} className="ui-row">
              <Book size={24} />
              <span className="ui-words">
                {reading.label}
                <small>{t("profile.nowReading")}</small>
              </span>
              <ChevronRight size={18} className="rtl:-scale-x-100" />
            </Link>
          ) : null}
          {profile.parish ? (
            <Fact icon={<Church size={24} />} name={t("profile.parish")}>
              <span {...READERS_WORDS} className="min-w-0 [overflow-wrap:anywhere]">{profile.parish}</span>
            </Fact>
          ) : null}
          {since ? (
            <Fact icon={<Calendar size={24} />} name={t("profile.memberSince")}>
              {since}
            </Fact>
          ) : null}
        </div>
      ) : null}
      {links.length > 0 ? (
        <ul aria-label={t("profile.links")} className="ui-group">
          {links.map((l) => (
            <li key={l.href} className="contents">
              <a
                href={l.href}
                target="_blank"
                // A reader's own link: never vouched for, never handed the page it came from.
                rel="noopener noreferrer nofollow ugc"
                className="ui-row"
              >
                <SocialLinkIcon kind={l.kind} size={24} />
                {/* Read whole, where it leads: an address cut short hides where a tap goes, so it wraps, at any character. */}
                <span className="ui-words">
                  <span dir="auto" className="min-w-0 [overflow-wrap:anywhere]">{l.label}</span>
                  <small>{l.kind === "website" ? t("profile.linkWebsite") : networkName(l.kind)}</small>
                </span>
                <ChevronRight size={18} className="rtl:-scale-x-100" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

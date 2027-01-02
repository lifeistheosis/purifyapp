"use client";

// The users' Vault (update notes, N86: "something like an inventory system where they can keep track of all that stuff"), his
// name for it, and on the screen Your Vault: everything a reader has earned, read and kept, in one place that is theirs alone.
//
// It is what its name says, a vault, and it is built of their own days. In the great arch stands one thing, the newest they
// have; the rest wait under it, each in a niche of its own. A tap takes one out: it goes up into the arch, and the one that
// stood there goes back to its niche. There a medal can be turned over, a book opened again, a look put on. What their own
// practice can still bring stands at the end of its row, faint, and says how it comes.
//
// Then the doors to what they keep (./Doors.tsx), and their figures. Never a zero, never how much is missing, no rank; and not
// one word of which prayers they said (docs/plans/update-notes/community/account/README.md, 6).

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { EarnMarks } from "@/components/reader/EarnMarks";
import { EarnSheet } from "@/components/reader/EarnSheet";
import { useEarnedPalettes } from "@/components/reader/useEarnedPalettes";
import { usePalettePick } from "@/components/reader/usePalettePick";
import { WrappedDoor } from "@/components/wrapped/WrappedDoor";
import { cn } from "@/lib/cn";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import { recordDate } from "@/lib/profile/dates";
import type { EarnedPalettes } from "@/lib/reader/earned";
import type { ReadingTheme } from "@/lib/reader/readingModes";
import { cardHref } from "@/lib/reading/select";
import { canMoveInPage, movePage, partsAfter } from "@/lib/ui/inPageMove";
import { useAfterOpening } from "@/lib/ui/useRowsNow";
import { ARCH_STONES } from "@/lib/usersVault/arch";
import { sawStones, stonesSeen } from "@/lib/usersVault/store";
import { heldOn, newest, type Shelf, type Thing } from "@/lib/usersVault/things";

import { Arch } from "./Arch";
import { Doors } from "./Doors";
import { Figures } from "./Figures";
import { InNiche, Treasure } from "./Treasure";
import { useThingWords } from "./useThingWords";
import { useUsersVault, type UsersVault } from "./useUsersVault";

const SHELVES: readonly { shelf: Shelf; name: string }[] = [
  { shelf: "badges", name: "profile.badgesLabel" },
  { shelf: "read", name: "vaultNew.readShelf" },
  { shelf: "looks", name: "vaultNew.looksShelf" },
];

/** A way to begin what is not theirs yet, where there is one to open. */
const BEGIN: Readonly<Partial<Record<string, string>>> = { "badge:psalter": "/plans/psalter", "badge:gospels": "/plans/gospels" };

const SMALL = "ui-quiet ui-small tap-press hit-44";

/** From this width the niches stand beside the arch, all of them in the first look. */
const BESIDE = "(min-width: 768px)";

export function VaultPage() {
  const { t, tn } = useTranslate();
  const vault = useUsersVault(true);
  const words = useThingWords(vault.rows);
  const [picked, setPicked] = useState<string | null>(null);
  const [turned, setTurned] = useState(false);
  const arch = useRef<HTMLDivElement>(null);
  const said = useRef<HTMLDivElement>(null);

  // On a phone the page opens with what its first look shows, the arch and the first row under it; what lies further down is
  // drawn the moment after, so that the tap is answered at once on an older phone too. A step back has all of it from the start.
  const opened = useAfterOpening();
  const [beside] = useState(() => typeof window !== "undefined" && window.matchMedia(BESIDE).matches);
  const whole = opened || beside;

  // Nothing is taken out before it is known what there is: on a first visit that is the account's answer.
  const known = vault.ready && !vault.waiting;
  const first = useMemo(() => (known ? newest(vault.all) : null), [known, vault.all]);
  const out = known ? (vault.all.find((x) => x.key === picked) ?? first) : null;

  // How many stones they have seen laid, looked up once: the page shows the others going in.
  const seen = useMemo(() => (vault.ready ? stonesSeen(vault.of) : 0), [vault.ready, vault.of]);
  const laid = useCallback(() => {
    if (known && vault.days) sawStones(vault.of, vault.days);
  }, [known, vault.of, vault.days]);

  const take = (thing: Thing) => {
    if (!out || thing.key === out.key) return;
    const show = () => {
      setPicked(thing.key);
      setTurned(false);
    };
    // The thing itself and nothing round it: one shape in both places, so the small one and the large are one all the way.
    const treasure = () => arch.current?.querySelector("[data-thing]") ?? null;
    const niche = (key: string) => document.querySelector(`[data-niche="${CSS.escape(key)}"] [data-thing]`);
    const box = arch.current?.getBoundingClientRect();
    const away = !!box && (box.top < 56 || box.bottom > window.innerHeight);
    const come = () => {
      if (away && box) window.scrollTo({ top: Math.max(0, window.scrollY + box.top - 120), behavior: "instant" as ScrollBehavior });
    };
    const from = niche(thing.key), was = treasure();
    if (!canMoveInPage() || !from || !was) {
      show();
      come();
      return;
    }
    movePage(
      () => {
        show();
        queueMicrotask(come);
      },
      {
        glides: [from, was, ...(away ? [] : partsAfter(said.current))],
        lands: () => [treasure(), niche(out.key)],
        // Where the arch is out of sight the page goes up to it: another screen of words, and the thing goes with the reader.
        ...(away ? { rest: "through", ground: getComputedStyle(document.documentElement).getPropertyValue("--page") } : { rest: "carried", grows: [said.current] }),
      },
    );
  };

  const line = !known ? null : vault.days >= ARCH_STONES ? tn("vaultNew.closed", vault.days) : vault.days ? tn("vaultNew.days", vault.days) : t("vaultNew.daysNone");
  return (
    <>
      <header className="mb-4">
        <h1 id="vault-title" className="text-title leading-[1.12] text-ink">
          {t("vaultNew.title")}
        </h1>
        <p className="ui-line mt-1 min-h-[21px]">{line}</p>
      </header>

      {/* The browser does not hold a niche in its place when what is said above it grows a line: it would undo the way up to the arch. */}
      <div data-users-vault="" aria-busy={!known} className="gap-x-10 [overflow-anchor:none] md:grid md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] md:items-start lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div className="md:sticky md:top-24">
          <div ref={arch}>
            <Arch days={known ? vault.days : 0} seen={known ? seen : 0} onLaid={laid} carryInto="users-vault" className="mx-auto w-full max-w-[26rem]">
              {out ? <InArch key={out.key} thing={out} vault={vault} turned={turned} onTurn={() => setTurned((v) => !v)} /> : null}
            </Arch>
          </div>
          {/* As tall for a thing of one line as for one of two, so the niches stay where they are when another is taken out. */}
          <div ref={said} aria-live="polite" className="mx-auto mt-4 min-h-[calc(142px*var(--letters,1))] max-w-[24rem] text-center">
            {out ? <Said thing={out} vault={vault} words={words(out)} turned={turned} onTurn={() => setTurned((v) => !v)} /> : null}
          </div>
        </div>

        <div className="mt-7 md:mt-0">
          {known
            ? SHELVES.filter(({ shelf }) => vault.all.some((x) => x.shelf === shelf)).slice(0, whole ? undefined : 1).map(({ shelf, name }, i) => {
                const here = vault.all.filter((x) => x.shelf === shelf);
                const held = heldOn(vault.all, shelf);
                return (
                  <section key={shelf} aria-labelledby={`vault-${shelf}`} className={cn(i > 0 && "mt-7")}>
                    <h2 id={`vault-${shelf}`} className="ui-heading flex items-baseline justify-between gap-3">
                      <span>{t(name)}</span>
                      {held ? <span className="ui-line tabular-nums">{held}</span> : null}
                    </h2>
                    {/* Never so many in a row that one is smaller than a finger. */}
                    <ul className="mt-3 grid grid-cols-5 gap-2.5 lg:grid-cols-6">
                      {here.map((thing) => (
                        <li key={thing.key} className="min-w-0">
                          <Niche thing={thing} vault={vault} name={words(thing).name} empty={thing.key === out?.key} onTake={() => take(thing)} />
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })
            : null}
          {known && whole ? (
            <>
              <Figures best={vault.best} className="mt-8" />
              <WrappedDoor className="mt-8" />
              <Doors vault={vault} className="mt-8" />
              <Foot vault={vault} className="mt-8" />
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}

/** A niche: an arch of its own, and in it the thing, until it is taken out. */
function Niche({ thing, vault, name, empty, onTake }: { thing: Thing; vault: UsersVault; name: string; empty: boolean; onTake: () => void }) {
  const { t } = useTranslate();
  return (
    <button
      type="button"
      data-niche={thing.key}
      aria-pressed={empty}
      aria-label={thing.ahead ? `${name}. ${t("profile.badgeToEarn")}` : name}
      onClick={onTake}
      className={cn("press-card grid aspect-[68/84] w-full place-items-center overflow-hidden rounded-[50%_50%_0_0/40.5%_40.5%_0_0] bg-card", empty && "shadow-[inset_0_0_0_1.5px_var(--line)]")}
    >
      {empty ? null : <InNiche thing={thing} rows={vault.rows} />}
    </button>
  );
}

/** The engraving: their own first name, and the month it came. */
function useEngraved(thing: Thing, first: string) {
  const { locale } = useTranslate();
  if (thing.kind !== "badge" || thing.ahead) return null;
  const date = thing.day ? recordDate(thing.day, locale, { month: "long", year: "numeric" }) : null;
  return first || date ? { name: first, date } : null;
}

/** Where a thing opens, if it is one that does. */
const opensAt = (thing: Thing): string | null => (thing.kind === "book" ? cardHref({ key: thing.book }) : thing.kind === "plan" ? `/plans/${thing.plan}` : thing.kind === "walk" ? `/walkthroughs/${thing.walk}` : (BEGIN[thing.key] ?? null));

/** The thing in the arch. Touched, it does what the button under it says: this is the same thing for a finger, not for a screen reader. */
function InArch({ thing, vault, turned, onTurn }: { thing: Thing; vault: UsersVault; turned: boolean; onTurn: () => void }) {
  const back = useEngraved(thing, vault.first);
  const it = <Treasure thing={thing} rows={vault.rows} back={back ?? undefined} turned={turned} />;
  const inside = "grid size-full place-items-center";
  const to = thing.kind === "badge" ? null : opensAt(thing);
  return (
    <span data-treasure={thing.key} className={inside}>
      {to ? (
        <Link href={to} aria-hidden tabIndex={-1} className={inside}>
          {it}
        </Link>
      ) : back ? (
        <span aria-hidden onClick={onTurn} className={cn(inside, "cursor-pointer")}>
          {it}
        </span>
      ) : (
        it
      )}
    </span>
  );
}

/** What is said under the arch: its name, what it is, when it came, and the one thing to do with it. */
function Said({ thing, vault, words, turned, onTurn }: { thing: Thing; vault: UsersVault; words: ReturnType<ReturnType<typeof useThingWords>>; turned: boolean; onTurn: () => void }) {
  const { t } = useTranslate();
  const back = useEngraved(thing, vault.first);
  const to = opensAt(thing);
  return (
    <>
      <h2 className="ui-heading text-balance" {...(words.english ? { lang: "en", dir: "ltr" } : {})}>
        {words.name}
      </h2>
      {words.line ? <p className="ui-line mt-1 text-pretty" {...(thing.kind === "book" ? { lang: "en", dir: "ltr" } : {})}>{words.line}</p> : null}
      {words.when ? <p className="ui-caption mt-1">{words.when}</p> : null}
      <div className="mt-3 flex min-h-9 justify-center">
        {back ? (
          <button type="button" aria-pressed={turned} onClick={onTurn} className={SMALL}>
            {t("vaultNew.turn")}
          </button>
        ) : to ? (
          <Link href={to} className={SMALL}>
            {t(thing.kind === "book" ? "vaultNew.again" : thing.kind === "walk" ? "walk.again" : "vaultNew.plan")}
          </Link>
        ) : thing.kind === "look" ? (
          <LookAction thing={thing} />
        ) : null}
      </div>
    </>
  );
}

/** A look is put on, or says what is left to read for it. */
function LookAction({ thing }: { thing: Extract<Thing, { kind: "look" }> }) {
  const { t } = useTranslate();
  const { pick, worn, locked } = usePalettePick();
  const earned = useEarnedPalettes();
  const [goal, setGoal] = useState<keyof EarnedPalettes | null>(null);
  const id = thing.look as keyof EarnedPalettes;
  if (thing.ahead)
    return (
      <div className="grid justify-items-center gap-3">
        <EarnMarks goal={id} progress={earned[id]} />
        <button type="button" onClick={() => setGoal(id)} className={SMALL}>
          {t("vaultNew.left")}
        </button>
        <EarnSheet goal={goal} locked={locked} onClose={() => setGoal(null)} />
      </div>
    );
  if (worn === thing.look) return <p className="ui-line self-center">{t("earn.wearing")}</p>;
  return (
    <button type="button" onClick={() => pick(thing.look as ReadingTheme)} className={SMALL}>
      {t("earn.wear")}
    </button>
  );
}

/** Where all this is kept, and for whom. What a phone alone holds is said once, plainly, and nothing is asked for it. */
function Foot({ vault, className }: { vault: UsersVault; className?: string }) {
  const { t } = useTranslate();
  const plus = usePlusFeatures();
  return (
    <div data-vault-foot="" className={className}>
      {vault.of ? null : (
        <div className="ui-card mb-5">
          <p className="ui-text text-pretty">{t("vaultNew.signIn")}</p>
          <Link href="/signin?next=/vault" className={cn(SMALL, "mt-4")}>
            {t("common.signIn")}
          </Link>
        </div>
      )}
      <p className="ui-caption text-pretty">
        {vault.of && plus === false ? <>{t("vaultNew.phone")} </> : null}
        {t("vaultNew.private")}
      </p>
    </div>
  );
}

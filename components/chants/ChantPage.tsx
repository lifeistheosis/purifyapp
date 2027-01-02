"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { NewOnPage } from "@/components/library/NewMarks";
import { BarSwitch } from "@/components/ui/BarSwitch";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ShareButton } from "@/components/ui/ShareButton";
import { withCleared } from "@/lib/chants/cleared";
import { useClearedWords } from "@/lib/chants/clearedClient";
import type { ChantDoor } from "@/lib/chants/doors";
import { firstVersion } from "@/lib/chants/firstVersion";
import { foldToSinging, holdIcon } from "@/lib/chants/fold";
import { languageIn } from "@/lib/chants/languageNames";
import { useChantAvailability } from "@/lib/chants/live";
import { recordingTail, sameRecording } from "@/lib/chants/media";
import { chantTitleKey, kindKey } from "@/lib/chants/names";
import { STEP_PLAY, chantCarry, openedInLanguage, openedToPlay } from "@/lib/chants/neighbours";
import { playChant, rememberChantWords, warmTiming } from "@/lib/chants/play";
import { baseLanguage } from "@/lib/chants/shelves";
import type { Chant, ChantIndexRow, ChantVariant } from "@/lib/chants/types";
import { warmChantWords } from "@/lib/chants/wordFaces";
import { useWordsPrefs } from "@/lib/chants/wordsPrefs";
import { useOwnPlayer } from "@/lib/player/pagePlayer";
import { openNowPlaying } from "@/lib/player/sheet";
import { usePersistentAudio } from "@/lib/prayers/persistentAudioStore";
import { movePage } from "@/lib/ui/inPageMove";
import { useOpenKept } from "@/lib/ui/openKept";

import { ChantAbout } from "./ChantAbout";
import { openChantDoor, useChantDoor } from "./ChantDoors";
import { ChantIcon } from "./ChantIcon";
import { ChantDock, useChantPlay } from "./ChantPlay";
import { ChantVersions } from "./ChantVersions";
import { ChantWords } from "./ChantWords";

import "./chant-page.css";

/** The address does not change under a page in a way it reads, nor does the page leave the device. */
const noChange = () => () => {};
const onTheDevice = () => true;
const inThePageHtml = () => false;

/** A page has come in and stands still: its switch is over, and its picture with it. */
const ARRIVED_MS = 600;

/**
 * One chant's page (2.2, N49: "i want a better music player system also. what shows, how it shows it, the visual aspect").
 * One page for every chant (his note 15 of 2026-10-16), in two states.
 *
 * Opened, it is a page to look at and read: the chant's icon whole, with nothing written on it, its name under it, who
 * sings it, and the words, all of them, in the page itself. One button at the foot, Play.
 *
 * Begun, it is made for the singing. The icon goes to the corner with the name beside it, the words come up into the
 * room it leaves and follow the voice, and Play grows into the player: where it is, back, pause, on, again. It is one
 * movement, each part from where it stood to where it now stands, and the page stays so until the reader leaves it: a
 * pause moves nothing. A page opened while its chant plays is folded as it arrives.
 *
 * Words and About switch what is shown below them, the open one kept in the address so Back finds it (lib/chants/
 * doors.ts). The language it is sung in stands beside them where there is more than one, and opens the list of them.
 *
 * On a tablet, and on a phone on its side, the icon stays whole at the start, with the player under it, and the words
 * have the rest. A computer has the player across the window's foot, as a music app does (his choice B, 2026-12-12).
 */
export function ChantPage({ chant, row, related }: { chant: Chant; row: ChantIndexRow; related: ChantIndexRow[] }) {
  const { t, locale } = useTranslate();
  const title = t(chantTitleKey(chant.key));
  const [chosen, setChosen] = useState<string | null>(null);
  // Each version as it is shown: with its words as sung where their clearance is switched on in the admin (build 86
  // note 78), read at run time; otherwise, and with no signal, the words the app carries.
  const cleared = useClearedWords();
  const variants = useMemo(() => withCleared(chant, cleared).variants, [chant, cleared]);
  // Kept for the player: its own previous and next hand over these words too.
  useEffect(() => rememberChantWords(chant.slug, variants), [chant.slug, variants]);
  // Until the reader chooses, the page shows the version playing, if one of this chant's is, lit where the singing has
  // got to (1.8, the player's way to this page).
  const { src: playingSrc } = usePersistentAudio();
  const playingHere = playingSrc ? variants.find((v) => sameRecording(playingSrc, v.audio.src)) : undefined;
  // Opened in a language (2.1: the Chants home's choice, or Next and Previous carrying the language playing): its version
  // in that language, after the one playing, until the reader chooses. Read from the address on the device; the website's
  // first frame, drawn without one, has none.
  const openedLang = useSyncExternalStore(noChange, () => openedInLanguage(window.location.search), () => null);
  const inLanguage = openedLang ? variants.find((v) => baseLanguage(v.language) === openedLang) : undefined;
  const variant = variants.find((v) => v.id === chosen) ?? playingHere ?? inLanguage ?? firstVersion(variants, locale);
  const indexVariant = row.variants.find((v) => v.id === variant.id) ?? row.variants[0];
  const play = useChantPlay({
    slug: chant.slug,
    title,
    variant: indexVariant,
    lines: variant.lines,
    timing: variant.clearedTiming,
    cover: chant.cover,
    open: false,
  });
  // A chant opened by the player's previous or next plays as it arrives, once, and the address loses its "play" so a
  // reload does not start it again (lib/chants/neighbours.ts).
  const stepped = useRef(false);
  useEffect(() => {
    if (stepped.current || !openedToPlay(window.location.search)) return;
    // Opened in a language: its version first (the effect below), then it plays.
    const lang = openedInLanguage(window.location.search);
    if (lang && baseLanguage(variant.language) !== lang && variants.some((v) => baseLanguage(v.language) === lang)) return;
    if (play.availability !== "playable" || play.loaded) return;
    stepped.current = true;
    play.toggle();
    const url = new URL(window.location.href);
    url.searchParams.delete(STEP_PLAY);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, [play, variant, variants]);

  // Begun: one of its versions is in the player, or is about to be (opened to play). The first markup is the website's
  // and the apps' alike, at rest, so a page woken from its HTML folds after it.
  const screen = useRef<HTMLDivElement>(null);
  const onDevice = useSyncExternalStore(noChange, onTheDevice, inThePageHtml);
  const here = play.loaded || Boolean(playingHere);
  const [begun, setBegun] = useState(() => onDevice && (here || openedToPlay(window.location.search)));
  // Folded in the tap itself, before the recording is asked for, so the tap is answered at once; and by the recording, where
  // it was begun from elsewhere (the phone's own buttons, a version chosen in the player).
  const begin = () => {
    foldToSinging(screen.current, () => setBegun(true));
    play.toggle();
  };
  useEffect(() => {
    if (!begun && here) queueMicrotask(() => foldToSinging(screen.current, () => setBegun(true)));
  }, [begun, here]);
  // The icon's flight is made ready once the page has arrived.
  useEffect(() => {
    if (begun) return;
    const id = window.setTimeout(() => holdIcon(screen.current), ARRIVED_MS);
    return () => window.clearTimeout(id);
  }, [begun]);

  const availabilityFor = useChantAvailability();
  const prefs = useWordsPrefs();
  const door = useChantDoor();
  const part: ChantDoor = door === "about" ? "about" : "words";
  const [listing, setListing] = useState(false);

  // While it sings, About scrolls in its own box and not the page, so its place is kept by hand for the way back from the
  // psalm or the chant it led to.
  const about = useRef<HTMLDivElement>(null);
  const { begin: aboutAt, keep: keepAbout } = useOpenKept("about", 0);
  const aboutPlaced = useRef(false);
  useLayoutEffect(() => {
    if (!begun || part !== "about" || aboutPlaced.current) return;
    aboutPlaced.current = true;
    if (aboutAt) about.current?.scrollTo({ top: aboutAt, behavior: "instant" });
  }, [begun, part, aboutAt]);

  // The timed words, asked for as the page opens, so they light at once.
  useEffect(() => warmTiming(indexVariant), [indexVariant]);
  // The faces of the chants beside it, which may be in another script (lib/chants/wordFaces.ts).
  useEffect(() => warmChantWords(), []);

  // The dock is this chant's player here: while what the mini player would show is one of these recordings, it steps
  // aside; streamed, or from its copy on the phone (1.9), whose address ends as the recording's own does.
  useOwnPlayer(row.variants.flatMap((v) => [v.audio.src, recordingTail(v.audio.src) ?? ""]));

  const sungBy = (v: ChantVariant) => (v.performer ? t("chants.sungBy", { name: v.performer }) : t("chants.performerUnknown"));
  const factsOf = (v: ChantVariant) =>
    [t(kindKey(chant.kind)), chant.tone ? t("chants.tone", { n: chant.tone }) : null, v.setting ?? null].filter(Boolean).join(" · ");
  const sings = sungBy(variant);
  const facts = factsOf(variant);
  const language = languageIn(variant.language, [row], locale);

  /**
   * Choose a version: its words on the page. While the version shown is playing, the recording switches with it (round 9
   * A: "switch the language of the recording below"), from its start.
   */
  const choose = (id: string) => {
    if (id === variant.id) return;
    const wasPlaying = play.playing;
    const next = variants.find((v) => v.id === id);
    const nextIndex = row.variants.find((v) => v.id === id);
    movePage(() => {
      setChosen(id);
      if (part !== "words") openChantDoor("words");
    });
    if (!wasPlaying || !next || !nextIndex || availabilityFor(chant.slug, nextIndex) !== "playable") return;
    playChant({ slug: chant.slug, title, variant: nextIndex, lines: next.lines, timing: next.clearedTiming, cover: chant.cover, prefs, open: false });
  };

  const openDoor = (next: ChantDoor) => {
    if (next !== part) movePage(() => openChantDoor(next));
  };

  const panel = (id: ChantDoor) => ({
    id: `chant-panel-${id}`,
    role: "tabpanel" as const,
    "aria-labelledby": `chant-tab-${id}`,
    hidden: part !== id,
  });

  return (
    <section className="chant-page">
      <div ref={screen} className="chant-screen" data-begun={begun ? "" : undefined}>
        <div className="chant-side">
          <header className="chant-head">
            {/* Whole, and carried from where it was pressed: the Chants home's icon, or its tile on the wall. In its corner
                a finger on it opens the full player, and it goes up into it; the player's own button says so to a keyboard
                and a screen reader (ChantPlay.tsx, .dock-open). */}
            <ChantIcon cover={chant.cover} size="whole" first carryInto={chantCarry(chant.slug)} smallOfWhatPlays={begun} className="chant-picture">
              {play.loaded ? <button type="button" tabIndex={-1} aria-hidden onClick={() => openNowPlaying()} className="chant-picture-opens" /> : null}
            </ChantIcon>
            <div data-chant-control="name" className="chant-said">
              {/* New in the library, until the reader has been here (build 102 note 5). */}
              <NewOnPage className="chant-new" />
              <h1 id="chant-name" className="text-heading text-ink">
                <span data-chant-name>{title}</span>
              </h1>
              {chant.originalTitle ? (
                <p dir="auto" className="chant-original">
                  {chant.originalTitle}
                </p>
              ) : null}
              {/* The lines of its other versions stand in the same place, unseen: the page is as tall whichever is chosen,
                  and nothing under them moves as the language changes. */}
              <div className="chant-by-room">
                <div>
                  <p className="ui-line chant-by">{sings}</p>
                  <p className="ui-line chant-facts">{facts}</p>
                </div>
                {variants
                  .filter((v) => v.id !== variant.id)
                  .map((v) => (
                    <div key={v.id} aria-hidden className="chant-by-other">
                      <p className="ui-line">{sungBy(v)}</p>
                      <p className="ui-line">{factsOf(v)}</p>
                    </div>
                  ))}
              </div>
            </div>
          </header>
          <ChantDock
            slug={chant.slug}
            variant={indexVariant}
            play={play}
            begun={begun}
            onBegin={begin}
            label={`${title} (${variant.label})`}
            now={{ cover: chant.cover, title, by: sings }}
          />
        </div>

        <div className="chant-main">
          <div className="chant-row">
            <BarSwitch
              label={title}
              items={[
                { id: "words", label: t("chants.tab.words") },
                { id: "about", label: t("chants.tab.about") },
              ]}
              selected={part}
              onSelect={openDoor}
              idBase="chant"
            />
            <div className="chant-row-end">
              {row.variants.length > 1 ? (
                <button type="button" onClick={() => setListing(true)} aria-haspopup="dialog" aria-expanded={listing} className="chant-language tap-press">
                  <span>{language}</span>
                  <ChevronDown size={16} className="shrink-0 text-quiet" />
                </button>
              ) : (
                <span className="chant-language text-quiet">{language}</span>
              )}
              {/* Share on a computer, which has no bar, as one quiet action in the row (his note of 2026-12-12: the ringed
                  circle alone under the name "just looks off"); the phone's is in the bar. */}
              <ShareButton titleKey={chantTitleKey(chant.key)} quiet className="hidden md:grid native-md-hidden" />
            </div>
          </div>

          <div {...panel("words")} className="chant-panel">
            <ChantWords variant={variant} indexVariant={indexVariant} active={part === "words"} />
          </div>

          {/* In the page's first markup, hidden, so a search engine reads it. */}
          <div {...panel("about")} ref={about} onScroll={(e) => keepAbout(e.currentTarget.scrollTop)} className="chant-panel">
            <ChantAbout chant={chant} variant={variant} related={related} />
          </div>
        </div>
      </div>

      <ChantVersions
        open={listing || door === "versions"}
        onClose={() => {
          setListing(false);
          // A link to a chant's versions (#versions) opens the list, and is a link to its words once it is shut.
          if (door === "versions") openChantDoor("words");
        }}
        slug={chant.slug}
        variants={row.variants}
        selected={variant.id}
        onChoose={choose}
      />
    </section>
  );
}

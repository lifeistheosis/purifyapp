"use client";

import { useEffect, useRef, useState } from "react";

import { NightReadingRow } from "@/components/reader/NightReadingRow";
import { BIBLE_START_SIZE, FocusGlyph, useReaderPrefs } from "@/components/reader/ReaderPrefs";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Letters } from "@/components/reader/settings/Letters";
import { Looks } from "@/components/reader/settings/Looks";
import { PageInSight } from "@/components/reader/settings/PageInSight";
import { VoiceRow } from "@/components/reader/voices/VoiceRow";
import { Tile, Tiles } from "@/components/reader/settings/Tiles";
import { restOf } from "@/components/reader/settings/rest";
import { useLive } from "@/components/reader/settings/useLive";
import { Book } from "@/components/ui/icons/Book";
import { Bookmark } from "@/components/ui/icons/Bookmark";
import { Search } from "@/components/ui/icons/Search";
import { Sheet } from "@/components/ui/Sheet";
import { useInterlinear } from "@/lib/bible/interlinear";
import { warmInterlinear } from "@/lib/bible/warmInterlinear";
import { useBookmarks } from "@/lib/bookmarks";
import { isNativeClient } from "@/lib/platform/native";
import { paragraphsIn } from "@/lib/reader/flowDefault";
import { setKeepScrolling, setParagraphs, useReadingFlow } from "@/lib/reader/readingFlow";
import { openSearch } from "@/lib/search/open";
import { softTick } from "@/lib/ui/softTick";
import { textShown } from "@/lib/voices/voices";

import { SettingsRow, ToggleRow } from "./ReaderSettingsMenu";
import { TranslationList, useTranslationChoice } from "./TranslationList";

import "@/components/reader/settings/settings.css";

/**
 * The reader's one sheet, under the three dots (notes 23 and 67, 2.1). The
 * chapter over it stands in full light and is its preview: a size, a face, a
 * space between the lines or a look is seen on the words the moment it is
 * tapped, and a tap on the chapter closes it.
 *
 *  - First what a reader does with the chapter, four tiles: Focus (just the
 *    text), the one search turned to the Bible, the version, which opens its
 *    own list, and the chapter's bookmark.
 *  - Then how it looks: the size, the face and the spacing, and every look.
 *  - And who reads the chapter aloud (N35), and the Greek beside the English,
 *    where the chapter has it.
 *
 * That is as high as it opens (`restOf`). Pulled up it has the rest: Night
 * reading, paragraphs, the next chapter by itself, and the way to Settings,
 * where Candlelight at night is chosen.
 *
 * Until 2.1 it was two sheets. The first was a list (Reader settings, the
 * search, the version, the Greek, the bookmark), and its first row closed it
 * to open the second, which stood over the chapter and left nothing to see a
 * change on: the size was three taps away and Focus four. The sound under the
 * words left it too: its button is in the pill at the chapter's foot.
 */
export function ReaderSheet({
  open,
  onClose,
  book,
  bookName,
  chapter,
  showInterlinear,
  configuredLicensed,
}: {
  open: boolean;
  onClose: () => void;
  /** The book's slug. */
  book: string;
  /** The book's English name: the bookmark's label, as the computer's Save writes it. */
  bookName: string;
  chapter: number;
  /** The Greek can stand beside this chapter's verses. */
  showInterlinear: boolean;
  /** Licensed translations that are set up. */
  configuredLicensed: readonly string[];
}) {
  const { t } = useTranslate();
  const [translations, setTranslations] = useState(false);
  const { testament, list, current, choose, shown, chooseBible, label } = useTranslationChoice(book, configuredLicensed);
  const { on: greek, toggle: toggleGreek } = useInterlinear();
  // The Greek the switch below would draw, read once this sheet has risen, and
  // its faces fetched, so a reader who turns it on finds them here (build 102
  // note 7, lib/bible/warmInterlinear.ts). Already on, or no switch here: nothing.
  const webGreek = shown?.id === "en-web";
  useEffect(() => {
    if (!open || !showInterlinear || greek) return;
    return warmInterlinear(book, chapter, webGreek, isNativeClient());
  }, [open, showInterlinear, greek, book, chapter, webGreek]);
  const bookmarks = useBookmarks();
  const saved = bookmarks.isBookmarked({ kind: "bible-chapter", book, chapter });
  const { toggleFocus } = useReaderPrefs();
  const flow = useReadingFlow();
  // The book's own way where the reader never chose (round 6 item 2): the switch shows what the page shows.
  const paragraphs = paragraphsIn(flow.paragraphs, book);
  // Focus was chosen here: the page stays at the words, where the sheet brought it.
  const stay = useRef(false);
  useEffect(() => {
    if (open) stay.current = false;
  }, [open]);

  function focus() {
    stay.current = true;
    onClose();
    toggleFocus();
  }

  function toggleSaved() {
    bookmarks.toggle({ kind: "bible-chapter", book, bookName, chapter, label: `${bookName} ${chapter}` });
    // Saving the chapter is felt in the phone apps. Removing it is not.
    if (!saved) softTick();
  }

  return (
    <>
      <Sheet open={open} onClose={onClose} title={`${t(`bible.books.${book}`)} ${chapter}`} rest={restOf} clear panelClassName="rs-sheet" bodyClassName="rs-body">
        <Body>
          <PageInSight open={open} rest={restOf} stay={stay} />
          <Tiles>
            <Tile name="focus" icon={<FocusGlyph size={22} />} word={t("ui.focus")} label={t("bible.focusReading")} onClick={focus} />
            <Tile
              name="search"
              icon={<Search size={22} />}
              word={t("common.search")}
              label={t("bible.searchAria")}
              opens
              onClick={() => {
                onClose();
                openSearch("bible");
              }}
            />
            {/* This sheet goes first, so one never opens over another. */}
            <Tile
              name="version"
              icon={<Book size={22} />}
              word={label}
              label={t("bible.switchTranslationCurrentAria", { name: label })}
              opens
              onClick={() => {
                onClose();
                setTranslations(true);
              }}
            />
            <Tile name="bookmark" icon={<Bookmark size={22} filled={saved} />} word={t("prayers.reader.bookmark")} label={t("bible.bookmarkThisChapter")} on={saved} onClick={toggleSaved} />
          </Tiles>
          <Letters startSize={BIBLE_START_SIZE} />
          <div data-rs-rest="">
            <Looks />
          </div>
          <div className="ui-group">
            <VoiceRow at={{ book, chapter, text: !shown && current.licensed ? null : textShown(shown) }} onLeave={onClose} />
            {showInterlinear ? (
              <div data-rs-rest="">
                <ToggleRow on={greek} label={t("bible.interlinearGreek")} onClick={toggleGreek} />
              </div>
            ) : null}
            <NightReadingRow
              startSize={BIBLE_START_SIZE}
              onFocused={() => {
                stay.current = true;
                onClose();
              }}
            />
            {/* 1.7: the verses run as paragraphs, like a printed Bible. */}
            <ToggleRow on={paragraphs} label={t("bible.paragraphs.setting")} onClick={() => setParagraphs(!paragraphs)} />
            {/* 1.7: the next chapter opens when the reader scrolls past the end. */}
            <ToggleRow on={flow.keepScrolling} label={t("bible.keepScrolling.setting")} onClick={() => setKeepScrolling(!flow.keepScrolling)} />
            <SettingsRow onLeave={onClose} />
          </div>
          <p className="ui-caption">{t("bible.readerPrefsNote")}</p>
        </Body>
      </Sheet>

      <Sheet open={translations} onClose={() => setTranslations(false)} title={t("bible.translationLabel")}>
        <TranslationList
          testament={testament}
          list={list}
          current={current}
          configured={configuredLicensed}
          onChoose={(tr) => {
            setTranslations(false);
            choose(tr);
          }}
          book={book}
          shown={shown}
          onChooseBible={(bible) => {
            setTranslations(false);
            chooseBible(bible);
          }}
        />
      </Sheet>
    </>
  );
}

/** What the sheet holds. It is made as the sheet rises, so a choice read from the device stands where it is at once, and glides only when it is changed. */
function Body({ children }: { children: React.ReactNode }) {
  const live = useLive();
  return (
    <div data-rs="" data-live={live ? "" : undefined}>
      {children}
    </div>
  );
}

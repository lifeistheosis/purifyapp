"use client";

import { useLayoutEffect, useRef } from "react";

import { SavedBookMark } from "@/components/bible/SavedBookMark";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { bibleCanon } from "@/lib/bible/books";
import { booksAt } from "@/lib/bible/booksAt";
import { scrollBehavior } from "@/lib/ui/motion";

/** The room a book's group takes at the top, where its name stays (picker.css, .bp-of): two lines of it in Russian. */
const over = (book: HTMLElement) => book.closest(".bp-group")?.querySelector<HTMLElement>(".bp-of")?.offsetHeight ?? 0;

/**
 * Every book, in the Church's order, the Old Testament and then the New in one list: no switch between them, his note 65. A group's
 * name stays at the top while its books pass, so the reader knows where they are in the list. The picked book lies on a tab that
 * goes over to the next one as it is picked, and opens into the chapters beside it.
 */
export function BookList({ picked, onPick }: { picked: string; onPick: (slug: string) => void }) {
  const { t } = useTranslate();
  const pane = useRef<HTMLElement | null>(null);
  const tab = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const box = pane.current;
    const mark = tab.current;
    const row = box?.querySelector<HTMLElement>("[data-open-book]");
    if (!box || !mark || !row) return;
    const lay = () => {
      mark.style.height = `${row.offsetHeight}px`;
      mark.style.transform = `translateY(${row.offsetTop}px)`;
    };
    lay();
    if (mark.dataset.laid === undefined) {
      // As the list is first drawn: the picked book a third of the way down it, a whole book first under the group's name, and the
      // tab simply there.
      box.scrollTop = booksAt({
        tops: [...box.querySelectorAll<HTMLElement>("[data-book]")].map((b) => b.offsetTop - over(b)),
        least: row.offsetTop - (box.clientHeight - row.offsetHeight) * 0.34,
        most: box.scrollHeight - box.clientHeight,
      });
      void mark.offsetHeight;
      mark.dataset.laid = "";
    } else {
      // A book half under its group's name comes out from under it, and the one before it goes wholly under.
      row.style.scrollMarginBlockStart = `${over(row)}px`;
      row.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
    }
    const wider = new ResizeObserver(lay);
    wider.observe(row);
    return () => wider.disconnect();
  }, [picked]);

  return (
    <nav ref={pane} aria-label={t("bible.allBooks")} data-books-sheet="" className="bp-books">
      <span ref={tab} aria-hidden className="bp-tab" />
      {bibleCanon().map(({ testament, categories }) => (
        <section key={testament} aria-labelledby={`bp-${testament}`}>
          <h3 id={`bp-${testament}`} className="bp-testament">
            {t(testament === "OT" ? "bible.oldTestamentShort" : "bible.newTestamentShort")}
          </h3>
          {categories.map((group) => (
            <div key={group.label} className="bp-group">
              {/* Acts and Revelation are each a group of one book, whose name says it. */}
              {group.books.length > 1 ? <p className="bp-of">{t(`bible.category.${group.label.toLowerCase().replace(/ /g, "-")}`)}</p> : null}
              <ul>
                {group.books.map((b) => (
                  <li key={b.slug}>
                    <button
                      type="button"
                      data-book={b.slug}
                      data-open-book={b.slug === picked ? "" : undefined}
                      aria-current={b.slug === picked ? "true" : undefined}
                      onClick={() => onPick(b.slug)}
                      className="bp-book"
                    >
                      {t(`bible.books.${b.slug}`)}
                      <SavedBookMark book={b.slug} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </nav>
  );
}

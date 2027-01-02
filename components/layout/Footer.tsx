"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowUpLeft } from "@/components/ui/icons/ArrowUpLeft";
import { Instagram } from "@/components/ui/icons/Instagram";
import { Discord } from "@/components/ui/icons/Discord";
import { TikTok } from "@/components/ui/icons/TikTok";
import { Reddit } from "@/components/ui/icons/Reddit";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { LocaleSwitcher } from "@/components/i18n/LocaleSwitcher";
import { websiteHref } from "@/lib/nav/websiteHref";
import { shopEnabled } from "@/lib/shop/flags";
import { walkthroughsEnabled } from "@/lib/walkthroughs/flags";
import { toldVersion } from "@/lib/whatsNew/opens";
import { COPYRIGHT_LINE } from "@/lib/legal/entity";
import { TEST_WEB_LABEL, isTestWeb } from "@/lib/testWeb";

type LinkItem = { label: string; href: string; external?: boolean };

/** The foot's column names. It stands on the front page, which keeps what it was drawn with: 700, and no closer. */
const COLUMN = "text-caption tracking-normal [--heading-weight:700]";

/**
 * The version in the last line is the one a reader has been told of: the one before this until this version's day
 * (lib/whatsNew/opens.ts), since the website carries a version days before it says so. The page as sent says the one
 * before, whenever it was drawn, and the reader's own clock settles it, so the two never disagree as it wakes.
 */
const never = () => () => {};
const told = () => toldVersion();
const before = () => toldVersion(0);

export function Footer() {
 const { t } = useTranslate();
 const version = useSyncExternalStore(never, told, before);

 const cols: { heading: string; links: LinkItem[] }[] = [
  {
   heading: t("footer.bible"),
   // One link to the books, and the column's other places real ones (2.1, the fifty, 45, his yes of
   // 2026-12-14): the Old Testament, the New Testament and Search all opened /bible.
   links: [
    { label: t("bible.allBooks"), href: "/bible" },
    { label: t("plans.title"), href: "/plans" },
    ...(walkthroughsEnabled() ? [{ label: t("walk.hubTitle"), href: "/walkthroughs" }] : []),
   ],
  },
  // Each place once (2.1, his yes of 2026-12-14 to the minimalist batch, 7): Saints, the Fathers and
  // Writings were three links to /saints, and This month, Pascha and the Fasts three to /calendar. The
  // saints go in this column; the calendar keeps Today, the calendar and the Fast, three places.
  // It is headed Discover, whose places these are, since Reading became the Library (N87): headed "The
  // Library", it held a link named Library.
  {
   heading: t("nav.discover"),
   links: [
    { label: t("footer.saints"), href: "/saints" },
    { label: t("nav.reading"), href: "/reading" },
    // Theology, Orthodox History, Chants, Community and Get help (his note 5 of 2026-12-23): five places the menu has
    // and the footer had not.
    { label: t("nav.discoverMenu.theology"), href: "/theology" },
    { label: t("nav.discoverMenu.history"), href: "/history" },
    { label: t("discover.tile.councils"), href: "/councils" },
    { label: t("discover.tile.topics"), href: "/topics" },
    { label: t("discover.tile.heresies"), href: "/heresies" },
    // Marketplace entry, dark until the shop flag flips. The ownership
    // disclosure rides in the footer bottom line beside it.
    ...(shopEnabled() ? [{ label: t("nav.shop"), href: "/shop" }] : []),
    { label: t("common.seeAll"), href: "/discover" },
   ],
  },
  {
   // Not "The Calendar": the calendar itself is the second link under it, and a thing stands once.
   heading: t("onboard.day1.churchYear.title"),
   links: [
    // Today is the Today screen, as the bar's Today is (his word, 2026-11-29: "the today button sends
    // you to the calendar rather then the today screen").
    { label: t("nav.today"), href: "/prayers/today" },
    { label: t("nav.calendar"), href: "/calendar" },
    { label: t("today.fastEyebrow"), href: "/fasting" },
   ],
  },
  {
   heading: t("nav.prayers"),
   links: [
    { label: t("prayers.rule.morning.title"), href: "/prayers/morning" },
    { label: t("prayers.rule.evening.title"), href: "/prayers/evening" },
    { label: t("prayers.jesusPrayer"), href: "/prayers/learning/jesus-prayer" },
    { label: t("ui.learnToPray"), href: "/prayers/learning" },
    { label: t("chants.title"), href: "/chants" },
   ],
  },
  {
   heading: t("footer.about"),
   links: [
    { label: t("nav.about"), href: "/about" },
    { label: "Purify Plus", href: "/pricing" },
    { label: t("nav.community"), href: "/community" },
    { label: t("footer.privacy"), href: "/privacy" },
    { label: t("terms.eyebrow"), href: "/terms" },
    { label: t("footer.faq"), href: "/faq" },
    // The way to write to us, by its own name: "Support" means giving to Purify, and nothing here said how to be helped.
    { label: t("nav.getHelp"), href: websiteHref("/support/contact") },
    { label: t("nav.supportPurify"), href: "/support" },
    { label: t("nav.whatsNew"), href: "/whats-new" },
    { label: t("nav.account"), href: "/account" },
   ],
  },
 ];

 return (
  <footer data-site-foot="" className="bg-night border-t border-white/8">
   <div className="mx-auto max-w-[1240px] px-5 md:px-8 pt-6 pb-10 md:py-20">
    {/* Phones: the groups as headings in two columns that open on a
        tap, so the whole footer fits one screen (the owner, 2026-09-30: "too
        cluttered", "make sure each section fits"). The same links as the
        columns below. */}
    <div className="grid grid-cols-2 items-start gap-x-5 md:hidden">
     {cols.map((col) => (
      <details key={col.heading} className="group border-b border-white/8">
       <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
        <h4 className={`${COLUMN} text-paper/60`}>
         {col.heading}
        </h4>
        <svg
         aria-hidden
         viewBox="0 0 16 16"
         className="h-3.5 w-3.5 shrink-0 text-paper/45 transition-transform duration-200 ease-house group-open:rotate-180 motion-reduce:transition-none"
        >
         <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
       </summary>
       <ul className="flex flex-col pb-2">
        {col.links.map((l) => (
         <li key={l.href + l.label}>
          <Link
           href={l.href}
           target={l.external ? "_blank" : undefined}
           rel={l.external ? "noopener noreferrer" : undefined}
           className="flex min-h-11 w-full items-center font-sans text-ui text-paper/75 hover:text-paper transition-colors duration-150"
          >
           {l.label}
          </Link>
         </li>
        ))}
       </ul>
      </details>
     ))}
    </div>
    <div className="hidden md:grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10">
     {cols.map((col) => (
      <div key={col.heading}>
       <h4 className={`${COLUMN} mb-5 text-paper/55`}>
        {col.heading}
       </h4>
       {/* 44 to a finger, a tablet's (the arbiter's word of 2026-11-11:
           every control); a mouse keeps the columns as they were. */}
       <ul className="flex flex-col pointer-fine:gap-3">
        {col.links.map((l) => (
         <li key={l.href + l.label}>
          <Link
           href={l.href}
           target={l.external ? "_blank" : undefined}
           rel={l.external ? "noopener noreferrer" : undefined}
           className="hit-44 inline-flex min-h-11 items-center font-sans text-ui text-paper/75 hover:text-paper transition-colors duration-150 pointer-fine:min-h-0"
          >
           {l.label}
           {l.external && (
            <ArrowUpLeft size={13} aria-hidden className="ms-1 shrink-0 -scale-x-100 text-paper/40 rtl:scale-x-100" />
           )}
          </Link>
         </li>
        ))}
       </ul>
      </div>
     ))}
    </div>
    {/* Community strip: on a computer's window (lg) one row, the places to find us at the
        start and the language at the end (his word, 2026-11-29: "see what can be optimized
        in this section"), where three lines stood one under another in the middle. The row
        needs about 770px; narrower, a tablet and a phone keep them stacked and centred. */}
    <div className="mt-6 md:mt-12 md:pt-6 md:border-t md:border-white/8 flex flex-col items-center gap-3 md:gap-4 lg:flex-row lg:justify-between lg:gap-6">
     <div className="flex flex-col items-center gap-3 md:gap-4 lg:flex-row">
     <p className="font-sans text-caption text-paper/45">
      {t("footer.findUs")}
     </p>
     {/* Wraps on narrow phones: unwrapped, the four pills run 560px wide
         and force horizontal page scroll at 360px viewports. On a phone
         they are the four marks alone, in one row; each keeps its name
         for a screen reader in aria-label. A handle is read from the left in
         every language: in Arabic and Urdu its @ went to the end. */}
     <div className="flex flex-wrap items-center justify-center gap-3 px-4 lg:justify-start lg:px-0 [&>a]:max-md:h-11 [&>a]:max-md:w-11 [&>a]:max-md:justify-center [&>a]:max-md:px-0 [&>a]:max-md:py-0 [&>a>span]:max-md:hidden">
      <a
       href="https://discord.gg/VzBYYUsNJ6"
       target="_blank"
       rel="noopener noreferrer"
       aria-label="Discord"
       className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-link/35 bg-link/[0.06] px-4 py-2 font-sans text-detail text-link hover:bg-link/[0.12] hover:border-link/55 hover:text-paper transition-colors"
      >
       <Discord size={14} />
       <span>{t("footer.discord")}</span>
      </a>
      <a
       href="https://instagram.com/purifymylife"
       target="_blank"
       rel="noopener noreferrer"
       aria-label="Instagram"
       className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-social-ig/40 bg-social-ig/[0.07] px-4 py-2 font-sans text-detail text-social-ig hover:bg-social-ig/[0.13] hover:border-social-ig/65 hover:text-paper transition-colors"
      >
       <Instagram size={14} />
       <span dir="ltr">@purifymylife</span>
      </a>
      <a
       href="https://www.tiktok.com/@purify.app"
       target="_blank"
       rel="noopener noreferrer"
       aria-label="TikTok"
       className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-paper/30 bg-paper/[0.06] px-4 py-2 font-sans text-detail text-paper/85 hover:bg-paper/[0.12] hover:border-paper/50 hover:text-paper transition-colors"
      >
       <TikTok size={14} />
       <span dir="ltr">@purify.app</span>
      </a>
      <a
       href="https://www.reddit.com/user/purifymylife"
       target="_blank"
       rel="noopener noreferrer"
       aria-label="Reddit"
       className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-social-reddit/40 bg-social-reddit/[0.07] px-4 py-2 font-sans text-detail text-social-reddit hover:bg-social-reddit/[0.13] hover:border-social-reddit/65 hover:text-paper transition-colors"
      >
       <Reddit size={14} />
       <span dir="ltr">@purifymylife</span>
      </a>
     </div>
     </div>
     {/* Locale switcher: under the community strip on a phone and a tablet, at the row's
         end on a computer, findable but not competing for attention. */}
     <div className="md:mt-2 lg:mt-0">
      <LocaleSwitcher />
     </div>
    </div>
    <div className="mt-6 pt-5 md:mt-8 md:pt-6 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-2 md:gap-4">
     {/* The header already carries the name on a phone. The name alone is the link, 44 tall
         to a finger; the empty third of the row beside it is not. */}
     <div className="sm:flex-1 max-md:hidden">
      <Link
       href="/"
       className="hit-44 inline-flex items-center font-sans text-lede font-bold tracking-[-0.01em] text-paper"
      >
       Purify
      </Link>
     </div>
     <p className="font-sans text-ui text-paper/65 text-center">
      {t("footer.glory")}
     </p>
     <p className="font-sans text-caption text-paper/45 text-center sm:flex-1 sm:text-end">
      {COPYRIGHT_LINE} · {version}{isTestWeb() ? ` · ${TEST_WEB_LABEL}` : ""} · {t("footer.copyright")}
     </p>
    </div>
   </div>
  </footer>
 );
}

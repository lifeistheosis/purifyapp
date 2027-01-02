import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { TraditionsPage } from "@/components/reading/TraditionsPage";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { buildRoom } from "@/lib/reading/cards";
import { traditionRows } from "@/lib/reading/select";

export const metadata = {
  title: "By tradition",
  description: "The Fathers' works by where they were written: the Greek and the Latin Fathers, Egypt, Antioch, Syria, Russia, and the desert.",
};

export const revalidate = 3600;

/** The Library by tradition (N24): the shelves that stood at the foot of its front page, on a page of their own. */
export default function ReadingTraditionsPage() {
  const shelves = traditionRows(buildRoom(IS_STATIC_EXPORT)).map((r) => ({
    id: r.id,
    total: r.total,
    cards: r.cards.map(({ key, title, author, minutes, selections, cover }) => ({ key, title, author, minutes, selections, cover })),
  }));
  return (
    <>
      <MobileTopBar titleKey="libraryNew.traditions" back backFallback="/reading" />
      <TraditionsPage shelves={shelves} />
    </>
  );
}

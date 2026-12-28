// "Come with me on Sunday" (2.1; his list of 2026-12-23, docs/plans/v2.1/talk-2026-12-23.md, 7): an invitation a reader
// sends a friend, a picture and the way to what a first Liturgy is like.
//
// Nothing new is drawn and hardly a word is new. The picture is made by the app's own picture maker
// (components/share/PictureSheet.tsx), over the small church with its lit door that heads Find a parish; what a visitor
// is told is the guide's own first promise, and the link opens that guide (/start/first-liturgy).

import { shareLink } from "@/lib/site";
import { formatDay, sundaysFrom } from "@/lib/start/liturgyPlan";
import { portraitLook, type PictureStyle, type PictureWords } from "@/lib/share/verseCard";

/** The church, its door lit, as the picture opens; the reader may choose another look, or a photo of their own parish. */
export const INVITE_LOOK = portraitLook("/art/parish.v2.webp", 0.5);

/** The words are a friend's and not a reading's, so they open in the app's own letter. */
export const INVITE_STYLE: Partial<PictureStyle> = { font: "sans", shape: "post" };

/** The Sunday meant: the one coming, and on a Sunday the next, for the invitation is sent on the way home. */
export function inviteSunday(today: string): string {
  const { first, second, todayIsSunday } = sundaysFrom(today);
  return todayIsSunday ? second : first;
}

/** What is drawn, and what goes with it: the picture's words, and the message with the guide's address. */
export function invitation(t: (key: string) => string, locale: string, today: string): { words: PictureWords; caption: string } {
  return {
    words: { text: t("invite.title"), reference: formatDay(inviteSunday(today), locale), note: t("invite.what"), lang: locale },
    caption: `${t("invite.title")}\n${t("start.liturgy.intro.calm")}\n${shareLink("/start/first-liturgy")}`,
  };
}

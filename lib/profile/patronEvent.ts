/**
 * The reader's patron saint was saved on this device: chosen, changed or
 * cleared in You (components/profile/PatronSaintPicker.tsx) or on the
 * Community profile (components/community/profile/ProfileEditor.tsx). Both
 * write the one column, profiles.patron_saint.
 *
 * The home screen widgets' sync (components/native/WidgetBridgeSync.tsx)
 * listens, so the My saint widget shows the saint as soon as it is saved, and
 * so does Today's name day card (components/today/NameDayCard.tsx).
 * Without it the widget heard of a new patron only when the app next came
 * back to the front a minute or more after it last asked the server, so a
 * reader who chose a saint and went to the home screen still read "Choose
 * your saint in Purify" (the owner's note 85, build 86).
 *
 * A file of its own because the sync is mounted in the root frame, around
 * every page, and must not load the profile screens' code to hear this.
 */

export const PATRON_EVENT = "purify:patron";

/**
 * Where a reader chooses their patron saint, and the picker's name there
 * (build 89, note 17): the reader's own page under You, the picker brought
 * into view. The My saint widget opens it when no saint is chosen
 * (lib/widget/open.ts, "patron"); Settings has the same picker in a row of
 * its own (components/settings/PatronRow.tsx).
 */
export const PATRON_ANCHOR = "patron";
export const PATRON_HOME = `/account/profile#${PATRON_ANCHOR}`;

/**
 * Where Today keeps the day's patron (components/today/NameDayCard.tsx), so
 * that it asks the website once a day and not on every open. A patron saved
 * is newer than that answer, so announcing one forgets it, whether or not
 * Today is on the screen: the card asks again when it next shows, and while it
 * shows it takes the saved patron from the event at once.
 */
export const TODAY_PATRON_KEY = "purify:nameday.patron";

/** Heard when Today has found whether the day is the reader's name day, kept with the patron as `on` (./useNameDayToday.ts). */
export const NAME_DAY_EVENT = "purify:nameday";

/** What the server saved: the saint's slug, or null when the reader cleared it. */
export type PatronChange = { slug: string | null };

/** Tell the app that the patron saved is now this one. */
export function announcePatron(slug: string | null): void {
  try {
    window.localStorage.removeItem(TODAY_PATRON_KEY);
  } catch {
    // No storage (a private window, a test): Today has nothing kept to forget.
  }
  try {
    window.dispatchEvent(new CustomEvent<PatronChange>(PATRON_EVENT, { detail: { slug } }));
  } catch {
    // No window (a test, a server render): there is no widget to tell.
  }
}

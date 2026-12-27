/**
 * What Today calls a reader: the first word of their name. A word that ends in a full stop takes the next one with it, so
 * a priest is "Fr. John" and never "Fr."; and the last loses its full stop, since the greeting ends in its own. Said once,
 * for the page (./useFirstName.ts) and for the script before it (./firstPaint.ts), which is handed this very pattern.
 */
export const FIRST_NAME = /^(?:\S+\.\s+)*\S*?[^\s.](?=\.*(?:\s|$))/;

export const firstNameOf = (name: string): string => FIRST_NAME.exec(name.trim())?.[0] ?? "";

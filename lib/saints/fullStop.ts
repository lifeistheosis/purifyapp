/**
 * A saint's name as the app writes it, "St. John Chrysostom", where it may stand as "St John Chrysostom": in a line a reader
 * gathered before, or in an older file. For a name alone, and only as it is shown: what is kept stays as it was kept, and the
 * words of a printed book and its title have their own writing.
 */
export const withFullStop = (name: string): string => name.replace(/\b(Sts?) (?=\p{Lu})/gu, "$1. ");

// The chapters a Bible numbered as most Bibles are (the KJV's way: the World
// English Bible, and the downloaded Bibles whose Psalms count the Hebrew way)
// numbers apart from the app's own Septuagint: some verse of the chapter
// stands elsewhere in the app, or not at all. Made from data/bible/kjv-to-lxx.json
// (lib/bible/verseMap.ts), and held to it by lib/bible/__tests__/numberedApart.test.ts;
// small, so a page can ask it on the reader's device, where the 62 KB map is
// never sent.
//
// 2.0 (suggestions.md, item 29): beside such a chapter the Fathers' notes,
// which follow the app's numbering, would stand at the wrong verses, or on
// the wrong psalm altogether (the World English Bible's Psalm 51 is the app's
// Psalm 50), so the study rail is not drawn there.

export const NUMBERED_APART: Readonly<Record<string, readonly number[]>> = {
  "1-chronicles": [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 24, 28],
  "1-kings": [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 14, 15, 17, 20, 21, 22],
  "1-samuel": [5, 7, 12, 13, 14, 17, 19, 20, 23, 24],
  "2-chronicles": [3, 27, 32, 35],
  "2-kings": [5],
  "2-samuel": [11, 23],
  "amos": [6, 7, 8],
  "daniel": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  "deuteronomy": [14, 23, 24, 27, 31],
  "ecclesiastes": [5, 6, 7],
  "esther": [1, 3, 4, 5, 9, 10],
  "exodus": [6, 16, 20, 21, 25, 28, 29, 35, 36, 37, 38, 39, 40],
  "ezekiel": [1, 3, 7, 10, 11, 20, 27, 32, 33, 34, 40, 41, 48],
  "ezra": [2, 10],
  "genesis": [2, 5, 8, 10, 11, 20, 22, 25, 27, 35, 36, 37, 41, 47, 49, 50],
  "haggai": [2],
  "hosea": [6, 13, 14],
  "isaiah": [2, 3, 8, 13, 14, 25, 37, 38, 40, 56],
  "jeremiah": [2, 5, 7, 8, 10, 11, 16, 17, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52],
  "job": [6, 11, 16, 17, 23, 24, 30, 32, 33, 34, 35, 36, 39, 40, 41, 42],
  "jonah": [1, 2],
  "joshua": [4, 5, 6, 8, 10, 12, 13, 14, 15, 18, 19, 20, 21, 22],
  "lamentations": [3],
  "leviticus": [6, 7, 8, 11, 13, 23, 26],
  "malachi": [4],
  "nehemiah": [4, 7, 10, 11, 12],
  "numbers": [1, 5, 9, 12, 13, 21, 26, 27, 28, 29, 30, 33],
  "obadiah": [1],
  "proverbs": [4, 7, 13, 15, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 30],
  "psalms": [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 149],
  "song-of-solomon": [6],
  "zechariah": [3],
  "zephaniah": [2, 3],
};

/** Whether `book` `chapter`, numbered the KJV's way, numbers apart from the app's. */
export function numberedApart(book: string, chapter: number): boolean {
  return NUMBERED_APART[book]?.includes(chapter) ?? false;
}

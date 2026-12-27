// A made-up life on the device: what a reader of some months has kept. Every word is made up.
export function life({ days = 6, long = false } = {}) {
  const now = Date.now(); const back = (d) => now - d * 86_400_000; const iso = (d) => new Date(back(d)).toISOString();
  const key = (d) => new Date(back(d) - 5 * 3600_000).toISOString().slice(0, 10);
  const many = long ? Array.from({ length: 40 }, (_, i) => ({ id: `m${i}`, addedAt: back(10 + i), label: `Psalms 118:${i + 1}`, kind: "bible-verse", book: "psalms", bookName: "Psalms", chapter: 118, verse: i + 1 })) : [];
  return {
    "purify.prayers.morning.dates": JSON.stringify(Array.from({ length: days }, (_, i) => key(days - 1 - i))),
    "purify.prayers.recents": JSON.stringify([{ id: "morning", title: "Morning Prayers", href: "/prayers/morning", at: back(0.1) }]),
    "purify:bible:last": JSON.stringify({ book: "john", bookName: "John", chapter: 6, verse: 27, totalVerses: 71, ts: back(0.05) }),
    "purify:reading-history": JSON.stringify([{ kind: "work", href: "/saints/athanasius-the-great/on-the-incarnation", label: "On the Incarnation", saintSlug: "athanasius-the-great", at: back(1) }]),
    "purify:reading-progress": JSON.stringify({ "athanasius-the-great/on-the-incarnation": { n: 1, i: 0, of: 1, f: 0.42, at: back(1) } }),
    "purify:bookmarks": JSON.stringify([
      { id: "d1", addedAt: back(3), label: "John 1:5", kind: "bible-verse", book: "john", bookName: "John", chapter: 1, verse: 5 },
      { id: "d2", addedAt: back(1), label: "Matthew 11:28", kind: "bible-verse", book: "matthew", bookName: "Matthew", chapter: 11, verse: 28 },
      { id: "d3", addedAt: back(4), label: "St. Mary of Egypt", kind: "saint", saintSlug: "mary-of-egypt", saintName: "St. Mary of Egypt" },
      { id: "d4", addedAt: back(6), label: "On the Priesthood, Book III", kind: "writing-section", saintSlug: "john-chrysostom", saintName: "St. John Chrysostom", workSlug: "on-the-priesthood", workTitle: "On the Priesthood", sectionN: 3 },
      ...many,
    ]),
    "purify:bible:psalms:50:12": JSON.stringify({ highlighted: true, color: "blue", at: iso(2), hlAt: iso(2) }),
    "purify:journal": JSON.stringify([
      { id: "j1", kind: "reflection", body: "A quiet morning.", createdAt: iso(1), updatedAt: iso(1) },
      { id: "j2", kind: "prayer", body: "For my father.", createdAt: iso(5), updatedAt: iso(5) },
    ]),
  };
}

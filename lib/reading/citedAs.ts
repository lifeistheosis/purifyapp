/**
 * What a copy of a paragraph carries under it, where its part of the work has a source of its own (N24, his yes of December
 * 26, 2026: the citation "moves to About this book, and goes with every copy"): "St. Andrew the First-Called, The
 * First-Called, The first to follow, John 1:35-42 (KJV)". A source that names the work already is the whole of it, and one
 * that names the part says it once.
 */
export function citedAs(author: string, title: string, part: string, source: string): string {
  if (source.includes(title)) return source;
  return [author, title, source.includes(part) ? null : part, source].filter(Boolean).join(", ");
}

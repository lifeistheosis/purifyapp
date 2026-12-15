// The posts' slide designs: each one the app's own picture editor (Share, the picture: lib/share/drawVerseCard.ts and
// lib/share/verseCard.ts), set for one moment of a story. His words, 2026-12-15: "use the designs we use on the photo
// editor on purify", then "we dont need a first capitalization on every screen. and i need every screen to be different.
// to tell a unqirue story. with good designs", then "always include a photo in the cover with a hook tittle".
//
//   SCENE        the cover: a large picture standing whole above the hook in capitals (the editor's icon look).
//   COVER_PLATE  the cover where the app has only a small icon: the Page, the icon at its own sharp size, the hook in capitals.
//   PLATE        the editor's Page: running head, a picture on its plate, the words, who, one quiet line.
//   TITLE        words alone in bold capitals, centred.
//   TITLE_LEFT   words alone in bold capitals, set left.
//   LEFT         words alone in sentence case, set left: a quiet beat.
//   FRAME        the editor's Portrait with no face: a hairline frame, the cross between rules, capitals.
//   LIGHT        the soft light from above (the editor's Light look): a moment of grace or a miracle.
//   FIRE         the Portrait on the editor's Fire ground: only where the story has fire.
//   SEAL         the editor's Seal: words someone said, in marks, beside a medallion. Only for words said.
//   FACE         the editor's Portrait with the saint's face, where the app has his large portrait (a Father's cover).
//   END          the editor's Page with the cross where a picture would stand: where the whole story is.
//
// No design stands twice in one post (week files refuse it), and every post opens on SCENE or COVER_PLATE.
export const DESIGNS = ["SCENE", "COVER_PLATE", "PLATE", "TITLE", "TITLE_LEFT", "LEFT", "FRAME", "LIGHT", "FIRE", "SEAL", "FACE", "END"];
export const COVERS = ["SCENE", "COVER_PLATE"];
/** Pictures kept with the kit (pictures/), larger public-domain copies the app does not carry; see pictures/SOURCES.md. */
export const KIT = "https://purifyapp.net/__kit/";
/** The website's own pictures (public/), as the apps fetch them. */
export const SITE = "https://purifyapp.net";

const icon = (src) => ({ src, point: [0.5, 0.3], looks: "ahead", fallback: null });

export function slide(d, o) {
  const shape = o.shape;
  const verse = (look, font, extra = {}) => ({
    kind: "verse",
    words: { text: o.text, reference: o.ref ?? "" },
    style: { look, font, size: 2, align: "center", cross: false, reference: Boolean(o.ref), shape, ...extra },
  });
  const quote = (look, layout, subject, extra = {}) => ({
    kind: "quote",
    slug: o.slug,
    words: { text: o.text, reference: subject.name },
    subject: { ring: o.ring ?? subject.name, ...subject },
    style: { font: "sans", look, layout, shape, ...extra },
  });
  // One quiet line, in the place each layout gives it: under who on a Portrait (byline), the work under a saying
  // (source), the Page's line (pageSource). Given twice, the Portrait prints it twice.
  const by = o.quiet ? { byline: o.quiet } : {};
  const work = o.quiet ? { source: o.quiet } : {};
  const page = o.quiet ? { source: o.quiet, pageSource: o.quiet } : {};
  switch (d) {
    case "SCENE": return verse(`portrait:${o.focus ?? 0.35}:${o.picture}`, "caps");
    case "COVER_PLATE": return quote("night", "page", { name: o.who, pageHead: o.head, pageRight: o.day, face: icon(o.picture) }, { font: "caps" });
    case "PLATE": return quote("night", "page", { name: o.who, pageHead: o.head, pageRight: o.day, face: icon(o.picture), ...page });
    case "TITLE": return verse("plain", "caps", { size: 3 });
    case "TITLE_LEFT": return verse("plain", "caps", { align: "left" });
    case "LEFT": return verse("plain", "sans", { align: "left" });
    case "LIGHT": return verse("light", "sans", { cross: true });
    case "FRAME": return quote("night", "portrait", { name: o.who, face: null, ...by });
    case "FIRE": return quote("fire", "portrait", { name: o.who, face: null, ...by });
    case "SEAL": return quote("night", "seal", { name: o.who, face: o.picture ? icon(o.picture) : null, ...work });
    case "FACE": return quote("night", "portrait", { name: o.who, ...work });
    case "END": return quote("night", "page", {
      name: "Purify: Orthodox Hub", pageHead: o.head, pageRight: o.day, face: null,
      source: "Out now on iOS and Android", pageSource: "Out now on iOS and Android",
    });
  }
  throw new Error("no design " + d);
}

// Names held on one line by a no-break space ("Leo VI" never breaks after "Leo"); draw.mjs keeps it through the editor.
const HOLD = ["Leo VI", "Catherine II", "24 September", "St Herman", "St Chrysogonus", "St John", "Basil II"];
export const hold = (t) => t && HOLD.reduce((acc, n) => acc.split(n).join(n.replace(/ /g, " ")), t);

/**
 * A week's posts as jobs for draw.mjs: { slug: [{ head, day, end }, [[design, options], ...]] }. The last slide (END)
 * is added to each. Refuses a post that does not open on a cover, or that uses one design twice.
 */
export function jobsOf(week, only = null) {
  const jobs = [];
  for (const [slug, [post, slides]] of Object.entries(week)) {
    if (only && !only.includes(slug)) continue;
    const all = [...slides, ["END", { text: post.end }]];
    const designs = all.map(([d]) => d);
    if (!COVERS.includes(designs[0])) throw new Error(`${slug}: the cover is ${designs[0]}, not a picture with its hook`);
    if (new Set(designs).size !== designs.length) throw new Error(`${slug}: a design stands twice (${designs.join(", ")})`);
    all.forEach(([d, o], i) => {
      for (const shape of ["post", "story"]) {
        const j = slide(d, { head: post.head, day: post.day, ...o, text: hold(o.text), shape, who: o.who ?? o.ref });
        jobs.push({ name: `${slug}/${shape}-${String(i + 1).padStart(2, "0")}-${d.toLowerCase()}`, ...j });
      }
    });
  }
  return jobs;
}

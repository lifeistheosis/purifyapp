// The posts' slide designs: each one the app's own picture editor (Share, the picture: lib/share/drawVerseCard.ts and
// lib/share/verseCard.ts), set for one moment of a story. His words, 2026-12-15, in order: "use the designs we use on
// the photo editor on purify"; "we dont need a first capitalization on every screen. and i need every screen to be
// different. to tell a unqirue story. with good designs"; "always include a photo in the cover with a hook tittle";
// "make every photo has a image/art".
//
// Every design carries art: the saint's own icon or painting (whole, or a close detail of it), or a picture the app
// already has of the person or place the line names.
//
//   SCENE        a picture standing whole above the words in capitals (the editor's icon look): the cover.
//   SCENE_LEFT   the same, the words in sentence case, set left.
//   BLEED        the words over the whole picture, shaded so they read (the editor's picture look): large pictures only.
//   COVER_PLATE  the cover where the app has only a small icon: the Page, the icon at its own sharp size, the hook in capitals.
//   PLATE        the editor's Page: running head, the picture on its plate, the words, who, one quiet line.
//   PLATE_CAPS   the Page with the words in capitals.
//   PLATE_FIRE   the Page on the editor's Fire ground: only where the story has fire.
//   FACE         the editor's Portrait: the picture large and silvered beside the words: large pictures only.
//   FIRE         the Portrait on the Fire ground: only where the story has fire.
//   SEAL         the editor's Seal: words someone said, in marks, beside a medallion of the picture. Only for words said.
//   END          the Page with the saint's icon: where the whole story is.
//
// Every post opens on a cover with its hook, every slide has art, and no two slides in a row share a design.
export const ART = ["SCENE", "SCENE_LEFT", "BLEED", "COVER_PLATE", "PLATE", "PLATE_CAPS", "PLATE_FIRE", "FACE", "FIRE", "SEAL", "END"];
export const COVERS = ["SCENE", "COVER_PLATE", "BLEED"];
/** Pictures kept with the kit (pictures/), larger copies and details of public-domain works; see pictures/SOURCES.md. */
export const KIT = "https://purifyapp.net/__kit/";
/** The website's own pictures (public/), as the apps fetch them. */
export const SITE = "https://purifyapp.net";

const APP_LINE = "Out now on iOS and Android";

export function slide(d, o) {
  const shape = o.shape;
  const face = o.picture ? { src: o.picture, point: o.point ?? [0.5, 0.3], looks: o.looks ?? "ahead", fallback: null } : undefined;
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
  // One quiet line, in the place each layout gives it: under who on a Portrait (byline), a work cited under a saying
  // (source), the Page's line (pageSource). Given twice, the Portrait prints it twice.
  const by = o.quiet ? { byline: o.quiet } : {};
  const cite = o.cite ? { source: o.cite } : {};
  const page = o.quiet ? { source: o.quiet, pageSource: o.quiet } : {};
  const head = { pageHead: o.head, pageRight: o.day };
  switch (d) {
    case "SCENE": return verse(`portrait:${o.focus ?? 0.35}:${o.picture}`, "caps");
    case "SCENE_LEFT": return verse(`portrait:${o.focus ?? 0.35}:${o.picture}`, "sans", { align: "left" });
    case "BLEED": return verse(`picture:0.5:${o.focus ?? 0.3}:${o.picture}`, "caps");
    case "COVER_PLATE": return quote("night", "page", { name: o.who, ...head, face }, { font: "caps" });
    case "PLATE": return quote("night", "page", { name: o.who, ...head, face, ...page });
    case "PLATE_CAPS": return quote("night", "page", { name: o.who, ...head, face, ...page }, { font: "caps" });
    case "PLATE_FIRE": return quote("fire", "page", { name: o.who, ...head, face, ...page });
    // With no picture of its own, a Portrait stands beside the saint's own face from the app (`slug`).
    case "FACE": return quote("night", "portrait", { name: o.who, ...(face ? { face } : {}), ...by, ...cite });
    case "FIRE": return quote("fire", "portrait", { name: o.who, ...(face ? { face } : {}), ...by, ...cite });
    case "SEAL": return quote("night", "seal", { name: o.who, face: face ?? null, ...cite });
    case "END": return quote("night", "page", { name: "Purify: Orthodox Hub", ...head, face, source: APP_LINE, pageSource: APP_LINE });
  }
  throw new Error("no design " + d);
}

// Names held on one line by a no-break space ("Leo VI" never breaks after "Leo"); draw.mjs keeps it through the editor.
const HOLD = ["Leo VI", "Catherine II", "24 September", "St Herman", "St Chrysogonus", "St John", "Basil II"];
export const hold = (t) => t && HOLD.reduce((acc, n) => acc.split(n).join(n.replace(/ /g, " ")), t);

/**
 * A week's posts as jobs for draw.mjs: { slug: [{ head, day, end, endPicture }, [[design, options], ...]] }. The last
 * slide (END, the saint's icon and where the whole story is) is added to each. A slide's `story` options (a design, a
 * picture) stand in its Story: a wide painting is a thin strip at the top of a tall Story, so there it goes on the Page.
 * Refuses a post that does not open on a cover, a slide with no art, and two slides in a row in one design, in either shape.
 */
export function jobsOf(week, only = null) {
  const jobs = [];
  for (const [slug, [post, slides]] of Object.entries(week)) {
    if (only && !only.includes(slug)) continue;
    const all = [...slides, ["END", { text: post.end, picture: post.endPicture }]];
    for (const shape of ["post", "story"]) {
      const these = all.map(([d, o]) => (shape === "story" && o.story ? [o.story.design ?? d, { ...o, ...o.story }] : [d, o]));
      const designs = these.map(([d]) => d);
      if (!COVERS.includes(designs[0])) throw new Error(`${slug} (${shape}): the cover is ${designs[0]}, not a picture with its hook`);
      these.forEach(([d, o], i) => {
        if (!ART.includes(d)) throw new Error(`${slug} (${shape}), slide ${i + 1}: ${d} carries no art`);
        if (!o.picture && !(d === "FACE" && o.slug)) throw new Error(`${slug} (${shape}), slide ${i + 1}: no picture`);
        if (i && designs[i - 1] === d) throw new Error(`${slug} (${shape}), slides ${i} and ${i + 1}: both ${d}`);
      });
      these.forEach(([d, o], i) => {
        const j = slide(d, { head: post.head, day: post.day, ...o, text: hold(o.text), shape, who: o.who ?? o.ref });
        jobs.push({ name: `${slug}/${shape}-${String(i + 1).padStart(2, "0")}-${d.toLowerCase()}`, ...j });
      });
    }
  }
  return jobs;
}

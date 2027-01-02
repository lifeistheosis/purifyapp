import type { SectionKey, SectionMedia } from "./sections";

/**
 * Section pictures no screen shows today, with their records. The files stay in public/sections, at the addresses the
 * website has always had them at, and the app leaves them out of its own files (scripts/lib/unshown-pictures.mjs).
 * No module a page loads may read this one: a picture shown again moves back to ./sections.ts, and off that list.
 */
export const KEPT_SECTION_MEDIA: Partial<Record<SectionKey, SectionMedia>> = {
  discover: {
    src: "/sections/discover.jpg",
    alt: "A miniature from the Menologion of Basil II on a gold ground: the Theotokos and Joseph bringing the Child to the temple.",
    work: "Menologion of Basil II, the Circumcision of Christ (f. 287)",
    artist: "Byzantine illuminators of the Menologion of Basil II",
    workDate: "c. 985",
    source: "File:Menologion of Basil 047.jpg",
    license: "Public domain",
    evidenceUrl:
      "https://commons.wikimedia.org/wiki/File%3AMenologion_of_Basil_047.jpg",
  },
  reading: {
    src: "/sections/reading.jpg",
    alt: "The Evangelist Luke at his writing desk with scroll, inkwell and pens, from the Ostromir Gospels.",
    work: "Ostromir Gospels, the Evangelist Luke",
    artist: "Anonymous",
    workDate: "1056",
    source: "File:Ostromir luke.jpg",
    license: "Public domain",
    evidenceUrl: "https://commons.wikimedia.org/wiki/File%3AOstromir_luke.jpg",
  },
};

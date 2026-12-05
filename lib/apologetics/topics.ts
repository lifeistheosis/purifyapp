// Apologetics, the reasoned defense of the faith. A companion to /theology
// (which argues within the faith, from the Fathers) aimed outward: at the
// questions an enquirer or an objector brings. Each entry is an in-house
// framing essay in the Orthodox register, with Scripture and, as the
// editorial team assembles them, a verbatim patristic florilegium.
//
// From 2.0 the list is read from data/apologetics on the server (every page
// that shows it is built there). The body is read at request time from the
// same file (./load.ts).

import "server-only";

import fs from "node:fs";
import path from "node:path";

export type ApologeticsGroup = "existence" | "christ" | "authority" | "worship" | "salvation";

export type ApologeticsTopicMeta = {
  slug: string;
  title: string;
  subtitle?: string;
  group: ApologeticsGroup;
  /** Short blurb shown in the hub index. */
  summary: string;
  /** Coming but not yet seeded. Surfaces honestly. */
  planned?: boolean;
  estimatedMinutes?: number;
};

export const APOLOGETICS_GROUP_ORDER: ApologeticsGroup[] = [
  "existence",
  "christ",
  "authority",
  "worship",
  "salvation",
];

export const APOLOGETICS_GROUP_LABEL: Record<
  ApologeticsGroup,
  { en: string; subtitle: string }
> = {
  existence: {
    en: "That God is",
    subtitle:
      "The reasoned ground for belief in God against the denials of the age.",
  },
  // 2.0, 2026-12-05: three groups for the answers added then (docs/plans/v2.0/study-content.md).
  christ: {
    en: "Christ and the Gospels",
    subtitle: "Whether the Gospels tell the truth about Jesus, and whether he rose.",
  },
  authority: {
    en: "Scripture, Tradition, and the Church",
    subtitle:
      "Where the Christian faith is kept, and by what authority it is known.",
  },
  worship: {
    en: "The Church at prayer",
    subtitle: "The objections brought against her icons, her saints and her Mysteries.",
  },
  salvation: {
    en: "How we are saved",
    subtitle: "Faith, grace and works, as the Church has always held them together.",
  },
};

/**
 * Every answer, read from data/apologetics/<slug>.json (2.0). Until 2.0 this
 * list was written here by hand beside the files; now an answer is one file
 * and nothing here changes. Its card stands in the file: `title`,
 * `subtitle`, `group` (one of the groups above), `summary`,
 * `estimatedMinutes` and `order` (its place within its group, lower first).
 * lib/apologetics/__tests__/data.test.ts holds the folder's shape.
 */
export const APOLOGETICS_TOPICS: ApologeticsTopicMeta[] = readAnswers();

function readAnswers(): ApologeticsTopicMeta[] {
  const dir = path.join(process.cwd(), "data", "apologetics");
  if (!fs.existsSync(dir)) return [];
  const read = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((file) => {
      const f = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as AnswerFileHead;
      if (`${f.slug}.json` !== file) throw new Error(`data/apologetics/${file}: its slug is "${f.slug}", so the file must be ${f.slug}.json`);
      if (!APOLOGETICS_GROUP_ORDER.includes(f.group)) throw new Error(`data/apologetics/${file}: "${f.group}" is not a group of the page`);
      if (typeof f.order !== "number") throw new Error(`data/apologetics/${file}: needs an "order", its place in its group`);
      return { f, order: f.order };
    })
    .sort((a, b) => a.order - b.order || a.f.slug.localeCompare(b.f.slug));
  return read.map(({ f }) => ({
    slug: f.slug,
    title: f.title,
    ...(f.subtitle ? { subtitle: f.subtitle } : {}),
    group: f.group,
    summary: f.summary,
    ...(f.planned ? { planned: true } : {}),
    ...(typeof f.estimatedMinutes === "number" ? { estimatedMinutes: f.estimatedMinutes } : {}),
  }));
}

/** The head of an answer's file: what its card is drawn from. */
type AnswerFileHead = {
  slug: string;
  title: string;
  subtitle?: string;
  group: ApologeticsGroup;
  summary: string;
  estimatedMinutes?: number;
  order?: number;
  planned?: boolean;
};

export function getApologeticsMeta(
  slug: string,
): ApologeticsTopicMeta | undefined {
  return APOLOGETICS_TOPICS.find((t) => t.slug === slug);
}

export function apologeticsByGroup(
  g: ApologeticsGroup,
): ApologeticsTopicMeta[] {
  return APOLOGETICS_TOPICS.filter((t) => t.group === g);
}

export function apologeticsParams(): { slug: string }[] {
  return APOLOGETICS_TOPICS.filter((t) => !t.planned).map((t) => ({
    slug: t.slug,
  }));
}

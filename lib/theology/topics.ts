// Theology, the deep-study surface. /topics is a thin reference index
// (definition + deep-links into saint works); /theology is the long-form
// companion: framing essay, full patristic florilegium, councils cited,
// scripture cross-refs, and links to the saint profiles for every Father
// who speaks on the doctrine.
//
// The doctrinal source material started in the Purify Discord's
// dogma-exegesis forum (Trinity, Filioque, Theotokos, Theosis, original
// sin, papacy, the textual case for 1 John 5:7 and Mark 16:9-20). The
// editorial team (the Discord author plus reviewers) brings each thread
// here as a long-form study, with every patristic citation kept verbatim
// from public-domain sources (NPNF, ANF, CCEL) and sourced.
//
// From 2.0 the list is read from data/theology on the server (every page that
// shows it is built there and hands its client what it shows). The topic's
// body is read at request time from the same file (./load.ts).

import "server-only";

import fs from "node:fs";
import path from "node:path";

export const THEOLOGY_GROUPS = ["trinity", "christology", "mariology", "soteriology", "ecclesiology", "liturgics", "textual"] as const;

export type TheologyGroup = (typeof THEOLOGY_GROUPS)[number];

export type TheologyTopicMeta = {
  slug: string;
  title: string;
  subtitle?: string;
  group: TheologyGroup;
  /** Short blurb shown in the hub index. */
  summary: string;
  /** Mark a topic that's coming but not yet seeded. Surfaces honestly. */
  planned?: boolean;
  /** Approximate read time in minutes for the long-form study. */
  estimatedMinutes?: number;
  /** The subject on Theology's map, for a study the 1.8 map does not list (lib/theology/subjectsFilled.ts). */
  subject?: string;
};

/**
 * Every study, read from data/theology/<slug>.json (2.0). Until 2.0 this
 * list was written here by hand beside the files; now a study is one file
 * and nothing here changes. The card fields stand in the file: `title`,
 * `subtitle`, `group`, `indexSummary` (the hub's blurb, where it is longer
 * than the study's own `summary`), `estimatedMinutes`, `order` (its place
 * in the hub, lower first) and `subject` for a study the 1.8 map does not
 * list. lib/theology/__tests__/data.test.ts holds the folder's shape.
 */
export const THEOLOGY_TOPICS: TheologyTopicMeta[] = readStudies();

function readStudies(): TheologyTopicMeta[] {
  const dir = path.join(process.cwd(), "data", "theology");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((file) => {
      const f = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as StudyFileHead;
      if (`${f.slug}.json` !== file) throw new Error(`data/theology/${file}: its slug is "${f.slug}", so the file must be ${f.slug}.json`);
      if (!THEOLOGY_GROUPS.includes(f.group)) throw new Error(`data/theology/${file}: "${f.group}" is not a group of the hub`);
      if (typeof f.order !== "number") throw new Error(`data/theology/${file}: needs an "order", its place in the hub`);
      const meta: TheologyTopicMeta & { order: number } = {
        slug: f.slug,
        title: f.title,
        ...(f.subtitle ? { subtitle: f.subtitle } : {}),
        group: f.group,
        summary: f.indexSummary ?? f.summary,
        ...(f.planned ? { planned: true } : {}),
        ...(typeof f.estimatedMinutes === "number" ? { estimatedMinutes: f.estimatedMinutes } : {}),
        ...(f.subject ? { subject: f.subject } : {}),
        order: f.order,
      };
      return meta;
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))
    .map((m) => {
      const meta: TheologyTopicMeta & { order?: number } = { ...m };
      delete meta.order;
      return meta;
    });
}

/** The head of a study's file: what the hub's card is drawn from. */
type StudyFileHead = {
  slug: string;
  title: string;
  subtitle?: string;
  group: TheologyGroup;
  summary: string;
  indexSummary?: string;
  estimatedMinutes?: number;
  order?: number;
  planned?: boolean;
  subject?: string;
};

export function getTopicMeta(slug: string): TheologyTopicMeta | undefined {
  return THEOLOGY_TOPICS.find((t) => t.slug === slug);
}

export function topicParams(): { topic: string }[] {
  return THEOLOGY_TOPICS.filter((t) => !t.planned).map((t) => ({
    topic: t.slug,
  }));
}

// A man's page as plain data (lib/history/lineViews.ts makes it, components/history/line/Man.tsx draws it), and the file the apps
// read a Church's men from.

import type { ChurchId } from "./churches";
import type { LinePicture, SaintPicture } from "./linePictures";

/** When he served, as the list gives it. */
export interface Years {
  served: readonly string[];
  /** The years it gives for him and others together. */
  within?: string;
  /** He who serves today: the year he began. */
  since?: number;
}
export interface NearView extends Years {
  name: string;
  href: string;
  icon?: SaintPicture;
}
export interface DoorView {
  id: ChurchId;
  name: string;
  /** The Church is named after a land (churches.ts). */
  land?: true;
  first: string;
  last: string;
  until?: string;
}
export interface ManView extends Years {
  id: string;
  name: string;
  /** Before Metrophanes I in Constantinople: the Church's tradition. */
  tradition: boolean;
  judged?: string;
  facts: { when: string; what: string; text: string; event?: { slug: string; title: string; picture?: LinePicture } }[];
  before?: NearView;
  after?: NearView;
  door: DoorView;
  sources: readonly { label: string; url: string }[];
}

/** One Church's men, as the apps carry them: what is the same for all of them stands once. */
export interface MenFile {
  door: DoorView;
  sources: ManView["sources"];
  men: Record<string, Omit<ManView, "door" | "sources"> & { sources?: ManView["sources"] }>;
}
export const menFile = (see: string) => `/history-data/${see}.json`;

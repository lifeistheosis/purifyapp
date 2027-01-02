"use client";

import { notFound, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { ChurchId } from "@/lib/history/churches";
import type { LinePicture } from "@/lib/history/linePictures";
import { menFile, type MenFile } from "@/lib/history/man";
import { onRouteCommitted } from "@/lib/ui/scrollReset";

import { Man } from "./Man";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Each Church's file, asked for once. */
const asked = new Map<ChurchId, Promise<MenFile>>();
const inHand = new Map<ChurchId, MenFile>();
function menOf(see: ChurchId): Promise<MenFile> {
  const known = asked.get(see);
  if (known) return known;
  const file = fetch(menFile(see)).then(async (r) => {
    if (!r.ok) throw new Error(`${r.status}`);
    const men = (await r.json()) as MenFile;
    inHand.set(see, men);
    return men;
  });
  file.catch(() => asked.delete(see));
  asked.set(see, file);
  return file;
}

/** Who the query names, and his Church's file once it is read from the bundle. */
export function useAskedMan(see: ChurchId) {
  const who = useSearchParams().get("who") ?? "";
  const [file, setFile] = useState(() => inHand.get(see));
  useEffect(() => {
    let here = true;
    menOf(see).then((men) => here && setFile(men), () => {});
    return () => {
      here = false;
    };
  }, [see]);
  return { who, file, man: file?.men[who] };
}

/** The page's ground until he is read. */
export const ManWaiting = () => <section className="history-page line-page line-man history-line min-h-dvh" />;

/**
 * A man's page in the apps (app/(app)/history/apostolic-succession/[church]/man): who he is stands in the query, and he is read
 * from the file the bundle carries for his Church (app/history-data/). The page itself is the website's (Man.tsx), under a bar of
 * its own (ManBar.tsx). Christ's picture is handed in by the server: only there is it known where the apps ask for it.
 */
export function ManFromQuery({ see, christ }: { see: ChurchId; christ: LinePicture }) {
  const { who, file, man } = useAskedMan(see);

  // From one man to the next only the query changes, so the page's own start is asked for here (as ProductDetailFromQuery does).
  const first = useRef(true);
  useIsoLayoutEffect(() => {
    if (first.current) first.current = false;
    else onRouteCommitted();
  }, [who]);

  if (!file) return <ManWaiting />;
  if (!man) notFound();
  return <Man key={who} man={{ door: file.door, sources: file.sources, ...man }} christ={christ} />;
}

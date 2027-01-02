"use client";

// A gathered line made into a picture to share (components/share/PictureSheet.tsx): its words, and who said them. A Father's
// portrait is the first look offered, as a doctrine's page offers it (components/theology/PassageTools.tsx): a portrait's
// rights are recorded. An icon the app carries is never sent out as a picture of his words.

import { useMemo } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { openedByTap } from "@/components/ui/openedByTap";
import { exported } from "@/lib/errors/exported";
import type { FlorilegiumItem, FlorilegiumItemInput } from "@/lib/florilegium/florilegium";
import { plainPictureUrl } from "@/lib/media/streamed";
import { useIsNative } from "@/lib/platform/native";
import { portraitLook, type Look } from "@/lib/share/verseCard";
import { SAINT_FACES, coverFile } from "@/lib/today/saintFaces";

import { sourceOf } from "./LineBand";

// Loaded on the tap: a page carries no canvas for a reader who never shares.
const PictureSheet = openedByTap(() => import("@/components/share/PictureSheet").then((m) => exported(m, "PictureSheet")));

export function LinePicture({ item, onClose }: { item: FlorilegiumItem | FlorilegiumItemInput | null; onClose: () => void }) {
  return item ? <Made key={item.text} item={item} onClose={onClose} /> : null;
}

function Made({ item, onClose }: { item: FlorilegiumItem | FlorilegiumItemInput; onClose: () => void }) {
  const { t } = useTranslate();
  const native = useIsNative();
  const { name, work } = sourceOf(item);
  const father = item.kind === "father";
  // The same object while the line is the same: the sheet draws its preview again when it changes.
  const words = useMemo(() => ({ text: item.text, reference: name, ...(father ? { lang: "en" } : {}), ...(work ? { note: work } : {}) }), [item.text, name, work, father]);
  const slug = father ? item.saintSlug : undefined;
  const y = slug ? SAINT_FACES[slug] : undefined;
  const lead: Look | undefined = useMemo(() => (slug && y !== undefined ? portraitLook(plainPictureUrl(coverFile(slug), native), y / 100) : undefined), [slug, y, native]);
  return (
    <PictureSheet
      open
      onClose={onClose}
      words={words}
      title={name}
      name={name}
      caption={work ? `${name}\n${work}` : name}
      referenceLabel={name}
      lead={lead}
      // Not his name: it stands over the sheet already, and under a small tile a long one breaks inside a word.
      leadLabel={lead ? t("picture.layout.portrait") : undefined}
    />
  );
}

"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { parted } from "@/lib/discover/parted";

/** A door's name in the reader's language, with the place where a word wider than its window parts (lib/discover/parted.ts). */
export function DoorName({ k }: { k: string }) {
  const { t } = useTranslate();
  return <>{parted(t(k))}</>;
}

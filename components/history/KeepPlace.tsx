"use client";

import { useEffect } from "react";

import { keepPlace } from "@/lib/history/scroll";

/** Keeps the event being read as the reader's place in Orthodox History, which Today leads back to. It draws nothing. */
export function KeepPlace({ slug }: { slug: string }) {
  useEffect(() => keepPlace(slug), [slug]);
  return null;
}

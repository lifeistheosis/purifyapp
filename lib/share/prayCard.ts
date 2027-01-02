"use client";

// The picture that asks others to pray (2.1, N46; his Yes of 2026-12-26: "I want it to be shareable"): an icon whole, "Pray with
// me" under it, one line, and the app's name at the foot. It names nobody: whoever it is for is told by the one who sends it, or
// by the page the link opens.

import type { HeadIcon } from "@/lib/prayers/headIcon";

import { loadPicture } from "./drawVerseCard";
import { FOOT, GROUND, INK, MAX_ENLARGE, PICTURE_WIDTH } from "./verseCard";

export const PRAY_CARD = {
  width: PICTURE_WIDTH,
  height: 1350,
  /** Where the icon stands, and the most it may be. */
  icon: { top: 90, height: 860, width: 900, corner: 36 },
  title: { gap: 68, size: 76, least: 48, width: 900 },
  line: { gap: 30, size: 36, height: 48, width: 860, most: 2 },
  quiet: "#a8a8a4",
} as const;

/** The icon's own shape, as large as its place lets it be and as it stays sharp, in the middle. The words follow it. */
export function iconBox({ width, height }: Pick<HeadIcon, "width" | "height">): { x: number; y: number; w: number; h: number } {
  const { top, height: most, width: wide } = PRAY_CARD.icon;
  const scale = Math.min(most / height, wide / width, MAX_ENLARGE);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  return { x: Math.round((PRAY_CARD.width - w) / 2), y: top + Math.round((most - h) / 2), w, h };
}

/** Words broken into lines no wider than `width`; what does not fit the last of them is left out, whole words at a time. */
export function inLines(text: string, width: number, most: number, measure: (text: string) => number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines.at(-1);
    if (last !== undefined && measure(`${last} ${word}`) <= width) lines[lines.length - 1] = `${last} ${word}`;
    else if (lines.length === most) break;
    else lines.push(word);
  }
  return lines;
}

export type PrayCard = {
  icon: HeadIcon;
  title: string;
  line: string;
  /** The page's own letters, as the browser has them. */
  family: string;
  dir: "ltr" | "rtl";
};

/** Null where it cannot be drawn: then the link goes alone. */
export async function prayCard({ icon, title, line, family, dir }: PrayCard): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = PRAY_CARD.width;
  canvas.height = PRAY_CARD.height;
  const ctx = canvas.getContext("2d");
  const [picture] = await Promise.all([
    loadPicture(icon.src),
    document.fonts.load(`600 ${PRAY_CARD.title.size}px ${family}`, title).catch(() => []),
    document.fonts.load(`400 ${PRAY_CARD.line.size}px ${family}`, line).catch(() => []),
  ]);
  if (!ctx || !picture) return null;
  ctx.fillStyle = GROUND;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const { x, y, w, h } = iconBox(icon);
  const r = PRAY_CARD.icon.corner;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.clip();
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(picture.source, x, y, w, h);
  ctx.restore();

  ctx.direction = dir;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const middle = canvas.width / 2;
  const letters = (weight: number, size: number) => {
    ctx.font = `${weight} ${size}px ${family}`;
  };
  let size: number = PRAY_CARD.title.size;
  letters(600, size);
  while (size > PRAY_CARD.title.least && ctx.measureText(title).width > PRAY_CARD.title.width) letters(600, (size -= 2));
  ctx.fillStyle = INK;
  const top = y + h + PRAY_CARD.title.gap;
  ctx.fillText(title, middle, top);

  letters(400, PRAY_CARD.line.size);
  ctx.fillStyle = PRAY_CARD.quiet;
  const under = top + size + PRAY_CARD.line.gap;
  inLines(line, PRAY_CARD.line.width, PRAY_CARD.line.most, (text) => ctx.measureText(text).width).forEach((words, i) => ctx.fillText(words, middle, under + i * PRAY_CARD.line.height));

  letters(600, FOOT.size);
  ctx.direction = "ltr";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(FOOT.text, middle, canvas.height - FOOT.bottom);
  return new Promise((done) => canvas.toBlob(done, "image/png"));
}

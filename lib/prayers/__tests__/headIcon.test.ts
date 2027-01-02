import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { listAkathists } from "@/lib/prayers/akathists";
import { bookPlates } from "@/lib/prayers/plates";
import { STAGE, headIcon, headSize, wholeIcons } from "@/lib/prayers/headIcon";
import { listHours } from "@/lib/prayers/hours";
import { readerRules } from "@/lib/prayers/rules";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

/** A picture's own pixels, read from the file. */
function pixels(src: string): { width: number; height: number } {
  const b = readFileSync(join(process.cwd(), "public", src));
  if (src.endsWith(".webp")) {
    const kind = b.toString("latin1", 12, 16);
    if (kind === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (kind === "VP8L") return { width: (b.readUInt32LE(21) & 0x3fff) + 1, height: ((b.readUInt32LE(21) >> 14) & 0x3fff) + 1 };
    return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
  }
  for (let i = 2; i < b.length; ) {
    if (b[i] !== 0xff) i++;
    else if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    else i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`no frame in ${src}`);
}

const ids = [
  ...readerRules().map((r) => r.id),
  ...listHours().map((h) => h.slug),
  ...listAkathists().map((a) => `akathist-${a.slug}`),
  "names", "mine-morning", "mine-evening", "mine",
];

describe("the icon at the head of a prayer's page", () => {
  it("is there for every prayer, whole, in the pixels its file has", () => {
    expect(ids.length).toBeGreaterThan(25);
    for (const id of ids) {
      const icon = headIcon(id);
      expect({ width: icon.width, height: icon.height }, `${id}: ${icon.src}`).toEqual(pixels(icon.src));
    }
  });

  it("is its own for every row of the prayer book, so no two of them open under one icon, and none was cut for nothing", () => {
    const rows = bookPlates().map(([id]) => headIcon(id === "akathist" ? "akathist-theotokos" : id).src);
    expect(new Set(rows).size).toBe(rows.length);
    expect(readdirSync(join(process.cwd(), "public/icons/prayer/whole")).sort()).toEqual(wholeIcons().map((id) => `${id}.v1.webp`).sort());
    for (const id of wholeIcons()) expect(ids).toContain(id);
  });

  it("has one size for all: as much of the page for a narrow icon as for a broad one, and never past its own pixels", () => {
    for (const id of ids) {
      const icon = headIcon(id);
      const { w, h } = headSize(icon);
      expect(h, id).toBeLessThanOrEqual(STAGE);
      expect(w, id).toBeGreaterThan(130);
      expect(Math.abs(w / h - icon.width / icon.height), id).toBeLessThan(0.01);
      // Drawn at most 1.3 pixels to the step on a phone of 2.7: under one and a half times what the file holds.
      expect((w * 1.3 * 2.7) / icon.width, id).toBeLessThan(1.45);
    }
  });
});

describe("nothing lies on an icon", () => {
  it("no word and no button, on a prayer's page, on Your rule or on the names'", () => {
    for (const file of ["service/ServiceHeader.tsx", "mine/RuleHead.tsx", "Diptychs.tsx"]) {
      const src = read(`components/prayers/${file}`);
      const stage = src.slice(src.indexOf('className="prayer-stage"'));
      const inside = stage.slice(0, stage.indexOf("</div>"));
      expect(inside, file).toContain("<StageIcon");
      expect(inside, file).not.toMatch(/<(button|p|h1|span|Link|a)\b|\{t\(/);
    }
    for (const page of ["morning", "evening", "[planId]", "hours/[id]", "akathists/[slug]", "personal/[part]", "personal", "names"]) {
      // The bar over the page is the page's own ground: it is never laid clear over the icon.
      expect(read(`app/(app)/prayers/${page}/page.tsx`), page).toMatch(/<MobileTopBar\b/);
      expect(read(`app/(app)/prayers/${page}/page.tsx`), page).not.toMatch(/\boverlay\b/);
    }
  });
});

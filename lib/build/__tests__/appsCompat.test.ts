// The website runs ahead of the store builds (his word, 2026-11-28: "keep the website public
// on v2.0 and drop mobile in announcement update batches"), and must never fail them ("always
// ensure the public silent v2.0 on the website doesnt interfere with the mobiles live version
// (chants not loading etc ...)"). scripts/apps-compat.mjs holds every push to main to the
// store builds' own commits; these prove it refuses what would fail them.

import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

import * as compat from "../../../scripts/apps-compat.mjs";

type Check = { lines: string[]; problems: string[] };
const { check, routeFor, streamedRoots, corsOrigins, promptNumbers, linkedApps } = compat as {
  check: (o: { web: string; builds: unknown[]; cwd: string }) => Check;
  routeFor: (asked: string, routes: string[]) => string | null;
  streamedRoots: (s: string) => string[];
  corsOrigins: (s: string) => string[];
  promptNumbers: (s: string) => { android: number; ios: number };
  linkedApps: (s: string) => string[];
};

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "apps-compat-"));
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));
const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], { cwd: dir, encoding: "utf8" }).trim();
const write = (file: string, text: string) => {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
};
const commit = (message: string) => {
  git("add", "-A");
  git("commit", "-q", "--allow-empty", "-m", message);
  return git("rev-parse", "HEAD");
};

// A store build's commit: it streams chants from the website and asks one route.
git("init", "-q");
write("lib/media/streamed.ts", 'export const STREAMED_ROOTS = ["/audio/chants/", "/bibles/"] as const;\n');
// A Bible the app downloads, as scripts/bibles/build.mjs writes one, and the lines of the app's own code (1.9 and 2.0)
// that ask for its list fresh and hold each book against it.
const STORE = `const manifest = readManifest(await fetchText(manifestUrl(id, native), fetcher, signal, "no-cache", reach), id);
const ok = file.bible === id && file.book === entry.book && file.hash === entry.hash && Array.isArray(file.chapters);
if (!checkBook(text, id, entry)) text = await fetchText(url, fetcher, signal, "reload", reach);
`;
type Verse = [number | string, string];
const mark = (change: (verses: Verse[]) => void = () => {}): Verse[][] => {
  const verses = Array.from({ length: 20 }, (_, i): Verse => [i + 1, `The words of verse ${i + 1}.`]);
  change(verses);
  return [verses];
};
const writeBible = (chapters: Verse[][], { version = "", hash = "", chaptersSaid = chapters.length } = {}) => {
  const h = hash || crypto.createHash("sha256").update(JSON.stringify(chapters) + "{}").digest("hex").slice(0, 12);
  const book = `{"bible":"pt","book":"mark","hash":"${h}","chapters":${JSON.stringify(chapters)}}\n`;
  write("public/bibles/pt/mark.json", book);
  write("public/bibles/pt/index.json", `${JSON.stringify({ bible: "pt", version: version || h, bytes: book.length, books: [{ book: "mark", chapters: chaptersSaid, bytes: Buffer.byteLength(book), hash: h }] })}\n`);
  return h;
};
write("lib/bible/downloads/store.ts", STORE);
const firstHash = writeBible(mark());
write("public/audio/chants/anthem/en.json", '{"lines":[]}\n');
write("app/api/chants/cleared/route.ts", "export async function GET() {}\n");
write("app/api/saints/[slug]/route.ts", "export async function GET() {}\n");
write("components/Chants.tsx", 'fetch("/api/chants/cleared"); fetch(`/api/saints/${slug}`);\n');
// Two more ways both apps in readers' hands ask: the site's own address before it, in a variable and in full.
write("app/api/packs/route.ts", "export async function GET() {}\n");
write("app/api/download/[name]/route.ts", "export async function GET() {}\n");
write("lib/packs/sync.ts", 'const res = await fetchImpl(`${site}/api/packs`, { signal });\n');
write("lib/credits/gpl.ts", '// See https://purifyapp.net/api/download/bible.\nexport const FILES = "https://purifyapp.net/api/download/bible";\n');
write("lib/api/cors.ts", 'const ALLOWED = ["capacitor://localhost", "https://localhost"];\n');
write("lib/appUpdate/release.ts", "export const CURRENT_RELEASE = {\n  androidVersionCode: 0,\n  iosBuildNumber: 0,\n};\n");
const store = commit("the store build");
const build = { version: "t", commit: store, android: 101, ios: 39 };

const after = (change: () => void) => {
  git("checkout", "-q", store);
  change();
  return commit("the website");
};

describe("the live apps' guard", () => {
  it("lets through a website that still serves the store build", () => {
    const web = after(() => write("app/api/new/route.ts", "export async function GET() {}\n"));
    expect(check({ web, builds: [build], cwd: dir }).problems).toEqual([]);
  });

  it("refuses a website that lost a chants file the app streams", () => {
    const web = after(() => fs.rmSync(path.join(dir, "public/audio/chants/anthem/en.json")));
    expect(check({ web, builds: [build], cwd: dir }).problems.join("\n")).toContain("missing public/audio/chants/anthem/en.json");
  });

  it("refuses one that changed it under the app", () => {
    const web = after(() => write("public/audio/chants/anthem/en.json", '{"verses":[]}\n'));
    expect(check({ web, builds: [build], cwd: dir }).problems.join("\n")).toContain("changed public/audio/chants/anthem/en.json");
  });

  // His Portuguese Bible of 1911 was full of misprints (docs/plans/update-notes/reader/bibles.md), and both apps hold each
  // book against the website's list. So its words may be mended, and nothing else of it may change.
  const mended = (vs: Verse[]) => {
    vs[3][1] = "The mended words of verse 4.";
  };
  it("lets a Bible's words be mended, its list with them", () => {
    const web = after(() => void writeBible(mark(mended)));
    const said = check({ web, builds: [build], cwd: dir });
    expect(said.problems).toEqual([]);
    expect(said.lines.join("\n")).toContain("a Bible mended: pt, 1 verses in 1 books");
  });

  it.each<[string, () => void]>([
    ["the list still names the old book", () => (writeBible(mark()), write("public/bibles/pt/mark.json", fs.readFileSync(path.join(dir, "public/bibles/pt/mark.json"), "utf8").replace("verse 4.", "verse four.")))],
    ["the hash is not true to the words", () => void writeBible(mark(mended), { hash: firstHash, version: "another" })],
    ["the list keeps its old version, so half a download would be finished with other words", () => void writeBible(mark(mended), { version: firstHash })],
    ["the list counts other chapters", () => void writeBible(mark(mended), { chaptersSaid: 2 })],
    ["a verse has another number", () => void writeBible(mark((vs) => void (vs[3][0] = "3a")))],
    ["a verse is gone", () => void writeBible(mark((vs) => void vs.splice(3, 1)))],
    ["a verse has lost its words", () => void writeBible(mark((vs) => void (vs[3][1] = "")))],
    ["more than one verse in ten is another", () => void writeBible(mark((vs) => vs.slice(0, 3).forEach((v) => void (v[1] = "Other words."))))],
    ["the book does not read", () => write("public/bibles/pt/mark.json", "<html>")],
  ])("refuses a changed Bible when %s", (_, change) => {
    expect(check({ web: after(change), builds: [build], cwd: dir }).problems.join("\n")).toContain("changed public/bibles/pt/mark.json");
  });

  it("refuses a mended Bible under an app that does not hold each book against the list", () => {
    git("checkout", "-q", store);
    write("lib/bible/downloads/store.ts", STORE.replace("file.hash === entry.hash && ", ""));
    const trusting = { ...build, commit: commit("a store build that keeps what it is given") };
    writeBible(mark(mended));
    expect(check({ web: commit("the website"), builds: [trusting], cwd: dir }).problems.join("\n")).toContain("changed public/bibles/pt/mark.json");
  });

  it("refuses one with no route for an address the app asks", () => {
    const web = after(() => fs.rmSync(path.join(dir, "app/api/chants"), { recursive: true }));
    expect(check({ web, builds: [build], cwd: dir }).problems.join("\n")).toContain("no route answers /api/chants/cleared");
  });

  // docs/plans/v2.1/apps-routes.md: the check looked for a quote right before /api/, so the packs, which both apps ask
  // for at every start, and the way back from a sign-in were in neither of its lists.
  it("sees an address with the site's own before it, in a variable or in full", () => {
    const web = after(() => {
      fs.rmSync(path.join(dir, "app/api/packs"), { recursive: true });
      fs.rmSync(path.join(dir, "app/api/download"), { recursive: true });
    });
    const problems = check({ web, builds: [build], cwd: dir }).problems.join("\n");
    expect(problems).toContain("no route answers /api/packs");
    expect(problems).toContain("no route answers /api/download/bible");

    const changed = after(() => write("app/api/packs/route.ts", "export async function GET() { return 1; }\n"));
    const said = check({ web: changed, builds: [build], cwd: dir });
    expect(said.problems).toEqual([]);
    expect(said.lines.join("\n")).toContain("/api/packs");
  });

  it("refuses a narrower CORS list, and an update prompt above what the store serves", () => {
    const web = after(() => {
      write("lib/api/cors.ts", 'const ALLOWED = ["https://localhost"];\n');
      write("lib/appUpdate/release.ts", "export const CURRENT_RELEASE = {\n  androidVersionCode: 102,\n  iosBuildNumber: 0,\n};\n");
    });
    const problems = check({ web, builds: [build], cwd: dir }).problems.join("\n");
    expect(problems).toContain("no longer allows capacitor://localhost");
    expect(problems).toContain("Android build 102, above the 101 the store serves");
  });

  it("reads routes as the website serves them", () => {
    const routes = ["/api/saints/[slug]", "/api/admin/health", "/api/community/posts"];
    expect(routeFor("/api/saints/:p", routes)).toBe("/api/saints/[slug]");
    expect(routeFor("/api/admin", routes)).toBe("/api/admin/health");
    expect(routeFor("/api/community/posts?limit=20", routes)).toBe("/api/community/posts");
    expect(routeFor("/api/gone", routes)).toBeNull();
    expect(streamedRoots('export const STREAMED_ROOTS = ["/audio/chants/", "/covers/"] as const;')).toEqual(["/audio/chants/", "/covers/"]);
    expect(corsOrigins('["capacitor://localhost", "https://purifyapp.net"]')).toEqual(["capacitor://localhost", "https://purifyapp.net"]);
    expect(promptNumbers("  androidVersionCode: 7,\n  iosBuildNumber: 3,")).toEqual({ android: 7, ios: 3 });
    expect(linkedApps('[{"target":{"namespace":"android_app","package_name":"net.purifyapp.admin"}}]')).toEqual(["android_app:net.purifyapp.admin"]);
  });

  it("knows the store builds in readers' hands, and the push guard holds main to them", () => {
    const record = JSON.parse(fs.readFileSync("data/release/live-apps.json", "utf8")) as { builds: { commit: string; android: number; ios: number }[] };
    expect(record.builds.length).toBeGreaterThan(0);
    for (const b of record.builds) {
      expect(b.commit).toMatch(/^[0-9a-f]{40}$/);
      expect(Number.isInteger(b.android) && Number.isInteger(b.ios)).toBe(true);
    }
    expect(fs.readFileSync("scripts/push-guard.mjs", "utf8")).toMatch(/if \(!appsStillServed\(updates, root\)\) return 1;/);
  });
});

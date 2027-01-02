// A video handed from the app to the phone (Purify Wrapped, N85): what is sent across, and what is done where the phone
// says no. The plugins are played here; what the phone itself does with them is seen on a phone.

import { beforeEach, describe, expect, it, vi } from "vitest";

type Call = Record<string, unknown> & { did: string };
const calls: Call[] = [];
let platform = "android";
let refuses: (did: string, args: Record<string, unknown>) => boolean = () => false;
/** What the phone says when it refuses. */
let why = "refused";
const plugin = (did: string) => async (args: Record<string, unknown>) => {
  calls.push({ did, ...args });
  if (refuses(did, args)) throw new Error(`'${did}' failed with: ${why}`);
  return { uri: `file:///cache/${String(args.path ?? args.to)}` };
};
vi.mock("@/lib/platform/native", () => ({ nativePlatform: () => platform, isNativeClient: () => platform !== "web" }));
vi.mock("@capacitor/filesystem", () => ({
  Directory: { Cache: "CACHE", ExternalStorage: "EXTERNAL_STORAGE" },
  Filesystem: { writeFile: plugin("write"), appendFile: plugin("append"), mkdir: plugin("mkdir"), copy: plugin("copy"), deleteFile: plugin("delete") },
}));
// A browser's download: in the apps' web view the same click is made, and nothing is written.
const downloads: string[] = [];
vi.mock("@/lib/ui/downloadFile", () => ({ downloadFile: (_: Blob, name: string) => downloads.push(name) > 0 }));
vi.mock("@capacitor/share", () => ({ Share: { share: plugin("share") } }));
// Node has no FileReader. This one reads as a browser's does.
vi.stubGlobal(
  "FileReader",
  class {
    result = "";
    onload = () => {};
    readAsDataURL(blob: Blob) {
      void blob.arrayBuffer().then((b) => {
        this.result = `data:;base64,${Buffer.from(b).toString("base64")}`;
        this.onload();
      });
    }
  },
);

const MB = 1024 * 1024;
const film = () => new Blob([new Uint8Array(2 * MB).map((_, i) => i % 251)], { type: "video/mp4" });
const load = async () => ({ ...(await import("../toPhone")), ...(await import("../shareImage")) });
const did = () => calls.map((c) => c.did);

beforeEach(() => {
  vi.resetModules();
  calls.length = 0;
  downloads.length = 0;
  platform = "android";
  refuses = () => false;
  why = "refused";
});

describe("a file into the phone", () => {
  it("goes in pieces, which make the whole file again", async () => {
    const { toCache } = await load();
    const blob = film();
    expect(await toCache(blob, "a.mp4")).toBe("file:///cache/a.mp4");
    expect(did()).toEqual(["write", "append", "append"]);
    for (const c of calls) expect(String(c.data).length).toBeLessThanOrEqual(MB);
    expect(Buffer.concat(calls.map((c) => Buffer.from(String(c.data), "base64"))).equals(Buffer.from(await blob.arrayBuffer()))).toBe(true);
    // The same file is not sent a second time, and another one is.
    await toCache(blob, "a.mp4");
    expect(calls).toHaveLength(3);
    await toCache(new Blob(["x"]), "a.mp4");
    expect(calls).toHaveLength(4);
  });

  it("is sent again after it failed", async () => {
    const { toCache } = await load();
    const blob = film();
    refuses = (d) => d === "append";
    await expect(toCache(blob, "a.mp4")).rejects.toThrow();
    refuses = () => false;
    expect(await toCache(blob, "a.mp4")).toBe("file:///cache/a.mp4");
  });
});

describe("Save", () => {
  it("puts a video into the gallery of an Android phone, and a picture with the pictures", async () => {
    const { saveFile } = await load();
    expect(await saveFile(film(), "a.mp4", "video/mp4")).toBe("saved");
    expect(calls.find((c) => c.did === "copy")).toMatchObject({ from: "a.mp4", directory: "CACHE", to: "Movies/Purify/a.mp4", toDirectory: "EXTERNAL_STORAGE" });
    // The gallery is told of it by a last word to the file.
    expect(calls.at(-1)).toMatchObject({ did: "append", path: "Movies/Purify/a.mp4", data: "" });
    expect(did()).not.toContain("share");
    expect(await saveFile(new Blob(["x"]), "a.jpg", "image/jpeg")).toBe("saved");
    expect(calls.at(-1)).toMatchObject({ path: "Pictures/Purify/a.jpg" });
  });

  it("takes another name where one of this name is not ours to write over", async () => {
    const { saveFile } = await load();
    refuses = (d, a) => d === "copy" && a.to === "Movies/Purify/a.mp4";
    expect(await saveFile(film(), "a.mp4", "video/mp4")).toBe("saved");
    expect(calls.at(-1)!.path).toMatch(/^Movies\/Purify\/a-\d+\.mp4$/);
  });

  it("opens the phone's own sheet where the gallery is closed to it, and on an iPhone", async () => {
    const { saveFile } = await load();
    refuses = (d) => d === "copy" || d === "mkdir";
    expect(await saveFile(film(), "a.mp4", "video/mp4")).toBe("shared");
    expect(calls.at(-1)).toEqual({ did: "share", files: ["file:///cache/a.mp4"] });
    calls.length = 0;
    platform = "ios";
    expect(await saveFile(film(), "b.mp4", "video/mp4")).toBe("shared");
    expect(did()).not.toContain("copy");
    expect(calls.at(-1)).toEqual({ did: "share", files: ["file:///cache/b.mp4"] });
  });
});

describe("Share", () => {
  it("hands over the file alone where there are no words, and both where there are", async () => {
    const { shareFile } = await load();
    expect(await shareFile(film(), "a.mp4", "", "video/mp4")).toBe("shared");
    expect(calls.at(-1)).toEqual({ did: "share", files: ["file:///cache/a.mp4"] });
    await shareFile(new Blob(["x"]), "a.png", "John 1:5", "image/png");
    expect(calls.at(-1)).toMatchObject({ text: "John 1:5" });
  });

  it("says so when the sheet was closed", async () => {
    const { shareFile } = await load();
    why = "Share canceled";
    refuses = (d) => d === "share";
    expect(await shareFile(film(), "a.mp4", "", "video/mp4")).toBe("dismissed");
  });
});

describe("where nothing could be written", () => {
  const NO_ROOM = "write failed: ENOSPC (No space left on device)";

  it("a phone with no room is told so, and half a file is taken away again", async () => {
    const { saveFile, shareFile } = await load();
    why = NO_ROOM;
    refuses = (d) => d === "append";
    expect(await saveFile(film(), "a.mp4", "video/mp4")).toBe("full");
    expect(calls.at(-1)).toMatchObject({ did: "delete", path: "a.mp4", directory: "CACHE" });
    expect(await shareFile(film(), "a.mp4", "", "video/mp4")).toBe("full");
    expect(did()).not.toContain("share");
    expect(downloads).toEqual([]);
  });

  it("and so is one whose gallery has none, where the part that came there goes", async () => {
    const { saveFile, shareFile } = await load();
    const blob = film();
    why = NO_ROOM;
    refuses = (d) => d === "copy";
    expect(await saveFile(blob, "a.mp4", "video/mp4")).toBe("full");
    expect(calls.filter((c) => c.did === "copy")).toHaveLength(1);
    expect(calls.at(-1)).toMatchObject({ did: "delete", path: "Movies/Purify/a.mp4", directory: "EXTERNAL_STORAGE" });
    // It is in the app's own cache, so it can still be handed to another app.
    expect(await shareFile(blob, "a.mp4", "", "video/mp4")).toBe("shared");
  });

  it("an app never says saved of a download that its web view does not make", async () => {
    const { saveFile, shareFile, saveImage } = await load();
    for (platform of ["android", "ios"]) {
      refuses = (d) => d === "write";
      expect(await saveFile(film(), "a.mp4", "video/mp4")).toBe("failed");
      expect(await saveImage(new Blob(["x"]), "a.png", "John 1:5")).toBe("failed");
      refuses = (d) => d === "share";
      expect(await shareFile(film(), "b.mp4", "", "video/mp4")).toBe("failed");
    }
    expect(downloads).toEqual([]);
    platform = "web";
    expect(await saveFile(film(), "a.mp4", "video/mp4")).toBe("saved");
    expect(downloads).toEqual(["a.mp4"]);
  });
});

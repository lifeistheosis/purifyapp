// What this tree has in the folders the apps ask the website for, and the website does not serve yet.
//
// The apps carry none of these folders (lib/media/streamed.ts): a picture new on the branch comes from purifyapp.net,
// which has it only after the push that brings it. Until then a build would show an empty plate in its place.
//
// So a build for Ven's own phone (lib/build/testBuild.ts) carries these files and draws its own copy
// (NEXT_PUBLIC_CARRIED_TOO, lib/media/carried.ts), and a build for a store is refused while there is one
// (scripts/store-ready.mjs). Live is what `main` holds: the website deploys it by itself. GitHub is asked for the list,
// so nobody's clone is touched.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/** The folders, as lib/media/streamed.ts has them (lib/build/__tests__/testBuild.test.ts holds the two together). */
export const STREAMED = ["/audio/chants/", "/covers/", "/history/media/", "/audio/read/", "/shop/media/", "/bibles/", "/audio/listen/", "/audio/ambience/web/"];

const REPO = "lifeistheosis/purifyapp";

/** Every file under public/ on `main`, as its address. */
export function liveFiles(repo = REPO) {
  const said = execFileSync("gh", ["api", `repos/${repo}/git/trees/main:public?recursive=1`], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  const { tree, truncated } = JSON.parse(said);
  if (truncated || !Array.isArray(tree) || !tree.length) throw new Error("GitHub did not give the whole list of the website's files");
  return new Set(tree.filter((t) => t.type === "blob").map((t) => `/${t.path}`));
}

/** The files of the streamed folders in this tree, as their addresses. */
export function streamedFiles(root) {
  const out = [];
  const walk = (address) => {
    const dir = path.join(root, "public", address);
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) walk(`${address}${entry.name}/`);
      else if (entry.isFile()) out.push(`${address}${entry.name}`);
    }
  };
  STREAMED.forEach(walk);
  return out.sort();
}

/** The ones the website does not serve yet. */
export function notLiveYet(root, live = liveFiles()) {
  return streamedFiles(root).filter((address) => !live.has(address));
}

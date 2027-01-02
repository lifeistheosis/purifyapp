// Whether this tree may become a file for a store. Both workflows ask it before such a build, and it is asked by hand
// before the gate:
//
//   node scripts/store-ready.mjs
//
// It says no while something stands in the tree for Ven's own phone alone (docs/plans/update-notes/all-in.md):
//   - new lines in English alone (lib/i18n/waiting/),
//   - pictures and sounds the live website does not have yet (scripts/lib/not-live.mjs),
//   - the switch that shows what waits for a priest's word (lib/build/testBuild.ts).
// A page behind that switch keeps nothing back: a store build is made without it, and the page is not there.
import { pathToFileURL } from "node:url";

import { notLiveYet } from "./lib/not-live.mjs";
import { waitingParts } from "./lib/waiting-words.mjs";

/** What keeps a tree from the stores, a line for each. `live` is for the test alone. */
export function keptFromStores(root, { env = process.env, live } = {}) {
  const no = [];
  if (env.NEXT_PUBLIC_TEST_BUILD === "1") no.push("NEXT_PUBLIC_TEST_BUILD is set: this is a build for Ven's own phone");
  const parts = waitingParts(root);
  if (parts.length) no.push(`${parts.length} part(s) of the words stand in English alone (lib/i18n/waiting/): ${parts.join(", ")}`);
  const files = notLiveYet(root, live);
  if (files.length) no.push(`${files.length} file(s) the live website does not have yet, so they go there first: ${files.slice(0, 8).join(", ")}${files.length > 8 ? ", ..." : ""}`);
  return no;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const no = keptFromStores(process.cwd());
  if (no.length) {
    console.error(`✗ not for a store yet:\n  - ${no.join("\n  - ")}`);
    process.exit(1);
  }
  console.log("✓ nothing in this tree waits: it may become a file for a store, once the gate has passed");
}

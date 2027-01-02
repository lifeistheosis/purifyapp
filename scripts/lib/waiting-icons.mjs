// The saints' pictures that wait for somebody who knows icons: `iconUrl: waits("<the old icon>", "<today's picture>")` in
// lib/saints/saints.ts. Only a build for Ven's own phone shows them, so an app for a store leaves their files out: no page
// in it asks for one, and every install would carry them for nothing. They stay in public/, so that a test build has them.
// lib/saints/__tests__/waitingIcons.test.ts holds it.

import fs from "node:fs";
import path from "node:path";

const WAITS = /iconUrl: waits\("([^"]+)"(?:, "([^"]+)")?\)/g;

/** Each waiting picture, and the one readers keep until then (undefined where the saint has none today). */
export const waitingIcons = (registry) => [...registry.matchAll(WAITS)].map(([, icon, until]) => ({ icon, until }));

/** Takes them out of an export. Returns how many files went, and their weight. */
export function pruneWaitingIcons(out, registry) {
  let files = 0;
  let bytes = 0;
  for (const { icon } of waitingIcons(registry)) {
    const file = path.join(out, icon);
    if (!fs.existsSync(file)) continue;
    bytes += fs.statSync(file).size;
    fs.rmSync(file);
    files += 1;
  }
  return { files, bytes };
}

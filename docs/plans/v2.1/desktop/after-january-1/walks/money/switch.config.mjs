// The hour of the push: words before SWITCH go to the tree BEFORE, words after it to TREE, over one database.
import { defineConfig } from "vitest/config"; import path from "node:path";
const TREE = process.env.TREE, BEFORE = process.env.BEFORE, WORK = process.env.WORK;
export default defineConfig({
  root: TREE, cacheDir: `${WORK}/.cache-switch-${process.env.SIDE}`,
  plugins: [{ name: "two-trees", enforce: "pre", async resolveId(source, importer) { if (!source.startsWith("@/")) return null; const root = importer && importer.startsWith(BEFORE + "/") ? BEFORE : TREE; return this.resolve(path.join(root, source.slice(2)), importer, { skipSelf: true }); } }],
  test: { environment: "node", include: [`${WORK}/*.test.ts`], testTimeout: 3_600_000, hookTimeout: 600_000, reporters: ["default"], dir: WORK, fileParallelism: false, disableConsoleIntercept: true },
  server: { fs: { strict: false } },
  resolve: { alias: { "server-only": path.resolve(TREE, "tests/stubs/server-only.ts"), vitest: `${WORK}/node_modules/vitest`, "next/server": path.resolve(TREE, "node_modules/next/server.js"), "@supabase/supabase-js": path.resolve(TREE, "node_modules/@supabase/supabase-js") } },
});

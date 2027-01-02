import { defineConfig } from "vitest/config";
import path from "node:path";
const TREE = process.env.TREE, WORK = process.env.WORK;
export default defineConfig({
  root: TREE, cacheDir: `${WORK}/.cache-${process.env.SIDE}`,
  test: { environment: "node", include: [`${WORK}/*.test.ts`], testTimeout: 3_600_000, hookTimeout: 600_000, reporters: ["default"], dir: WORK, fileParallelism: false, disableConsoleIntercept: true },
  server: { fs: { strict: false } },
  resolve: { alias: { "@": TREE, "server-only": path.resolve(TREE, "tests/stubs/server-only.ts"), vitest: `${WORK}/node_modules/vitest`, "next/server": path.resolve(TREE, "node_modules/next/server.js"), "@supabase/supabase-js": path.resolve(TREE, "node_modules/@supabase/supabase-js") } },
});

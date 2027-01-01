import { defineConfig } from "vitest/config";
import path from "node:path";
const TREE = process.env.TREE ?? "/home/user/checker/tonight";
export default defineConfig({
  root: TREE, cacheDir: "/home/user/checker/tests/.cache",
  test: { environment: "node", include: ["/home/user/checker/tests/**/*.test.ts"], testTimeout: 60000, reporters: ["default"], dir: "/home/user/checker/tests" },
  server: { fs: { strict: false } },
  resolve: { alias: { "@": TREE, "server-only": path.resolve(TREE, "tests/stubs/server-only.ts"), vitest: path.resolve(TREE, "node_modules/vitest") } },
});

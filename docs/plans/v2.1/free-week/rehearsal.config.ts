// The free week's rehearsal, outside the project's own suite: it needs a machine with Postgres 16, pg_cron, faketime and
// a PostgREST binary, run as root.
//
//   POSTGREST_BIN=/path/to/postgrest npx vitest run --config docs/plans/v2.1/free-week/rehearsal.config.ts
import path from "node:path";
import { defineConfig } from "vitest/config";

const ROOT = path.resolve(__dirname, "../../../..");
export default defineConfig({
  root: ROOT,
  test: { environment: "node", silent: false, disableConsoleIntercept: true, reporters: ["verbose"], include: ["docs/plans/v2.1/free-week/rehearsal.test.ts"], testTimeout: 170_000, hookTimeout: 60_000, fileParallelism: false },
  resolve: { alias: { "@": ROOT, "server-only": path.resolve(ROOT, "tests/stubs/server-only.ts") } },
});

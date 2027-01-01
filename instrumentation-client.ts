/**
 * Runs in the browser before the first of Purify's own code (Next's client instrumentation file).
 *
 * "jitless" is zod's own setting for a site with a policy like ours (lib/security/headers.ts): it writes no function of
 * its own for a schema, and reads each one the plain way. It is read when the first schema is made, so it is set here
 * and by its own name, without bringing zod onto a page that has none. The installed library is held to it in
 * lib/security/__tests__/policyReports.test.ts.
 */
const zod = globalThis as { __zod_globalConfig?: { jitless?: boolean } };
zod.__zod_globalConfig = { ...zod.__zod_globalConfig, jitless: true };

export {};

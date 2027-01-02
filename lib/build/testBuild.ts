/**
 * A build for Ven's own phone, never for a store (docs/plans/update-notes/all-in.md).
 *
 * What is finished but may not reach a reader yet stands in such a build alone: above all the pages and lines that wait
 * for a priest's word. Ven sees them whole, and shows them to his priest on his phone.
 *
 *   {TEST_BUILD && <CouncilInPlainWords council={council} />}
 *
 * The flag is the Android workflow's "test_build" input (the iPhone's too). Such a run makes no file for Google, and
 * next.config.ts refuses a website built with it. lib/build/__tests__/testBuild.test.ts holds all of it.
 */
export const TEST_BUILD: boolean = process.env.NEXT_PUBLIC_TEST_BUILD === "1";

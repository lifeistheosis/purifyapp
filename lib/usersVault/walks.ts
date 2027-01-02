// The walks through a book of Scripture that can stand in the users' Vault once they are walked to their end (N86). Their own
// words are a large file (lib/walkthroughs/index.ts) and are not asked for here: what the Vault says of one is written out,
// and __tests__/things.test.ts holds it to the walk.

export type VaultWalk = { walk: string; title: string; chapters: number; cover: string };

export const WALKS: readonly [VaultWalk, ...VaultWalk[]] = [{ walk: "job", title: "Walking with Job", chapters: 42, cover: "/covers/job.v1.jpg" }];

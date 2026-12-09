// What an update counts as new, for "A minimum for every update" (CLAUDE.md,
// his word of 2026-12-09): the saints, chants, history stories and prayers a
// build carries, read the same way from the last store build (through git)
// and from the tree as it stands, so the two lists can be compared id by id.
// An id, not a number: a saint taken out and another put in is one new saint,
// not none.
//
// Read from the files, not by importing the app's lists, because the last
// store build is a commit and not a module. lib/release/__tests__/
// updateMinimum.test.ts holds these readings to the app's own lists on the
// tree (SAINTS, allChants, HISTORY_EVENTS, the prayer registry), so a change
// of format that would blind them fails there first.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import ts from "typescript";

export const KINDS = ["saints", "chants", "history", "prayers"];

/**
 * The saints' slugs: each entry of the SAINTS list's own `slug`, read with TypeScript's parser (a
 * work's slug sits inside its saint and is not one; the file's indentation is not even, so a line
 * pattern miscounts).
 */
export function saintSlugs(text) {
  const file = ts.createSourceFile("saints.ts", text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
  let list = null;
  for (const node of file.statements) {
    if (!ts.isVariableStatement(node)) continue;
    for (const d of node.declarationList.declarations) {
      if (!ts.isIdentifier(d.name) || d.name.text !== "SAINTS" || !d.initializer) continue;
      let init = d.initializer;
      while (ts.isAsExpression(init) || ts.isParenthesizedExpression(init) || ts.isSatisfiesExpression(init)) init = init.expression;
      if (ts.isArrayLiteralExpression(init)) list = init;
    }
  }
  if (!list) throw new Error("lib/saints/saints.ts: no SAINTS list");
  return list.elements.map((el) => {
    if (!ts.isObjectLiteralExpression(el)) throw new Error("lib/saints/saints.ts: an entry of SAINTS that is not written out");
    const slug = el.properties.find((p) => ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === "slug");
    if (!slug || !ts.isStringLiteralLike(slug.initializer)) throw new Error("lib/saints/saints.ts: a saint with no slug");
    return slug.initializer.text;
  });
}

/** A folder's files of one kind, by name; a language's own copy (creed.de.json) is the same prayer. */
function names(list, dir) {
  return list(dir)
    .filter((n) => n.endsWith(".json"))
    .map((n) => n.slice(0, -".json".length))
    .filter((n) => !/\.[a-z]{2}(-[A-Za-z]+)?$/.test(n));
}

/** Every id of every kind, sorted. `source` lists a folder's names and reads a file, from a tree or a commit. */
export function contentIds(source) {
  const sorted = (a) => [...new Set(a)].sort();
  return {
    saints: sorted(saintSlugs(source.read("lib/saints/saints.ts"))),
    chants: sorted(names(source.list, "data/chants")),
    history: sorted(names(source.list, "data/history")),
    // The prayers a reader opens: the rules, the Hours and the akathists (not the lessons or the metanies).
    prayers: sorted(["rules", "hours", "akathists"].flatMap((sub) => names(source.list, `data/prayers/${sub}`).map((n) => `${sub}/${n}`))),
  };
}

/** The tree as it stands. */
export function fromTree(root = process.cwd()) {
  return {
    list: (dir) => (fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)) : []),
    read: (file) => fs.readFileSync(path.join(root, file), "utf8"),
  };
}

/** A commit, through git: what that build carried. */
export function fromCommit(commit, cwd = process.cwd()) {
  const git = (args) => execFileSync("git", args, { cwd, maxBuffer: 1 << 28 }).toString();
  return {
    list: (dir) => {
      try {
        return git(["ls-tree", "--name-only", `${commit}:${dir}`]).split("\n").filter(Boolean);
      } catch {
        return [];
      }
    },
    read: (file) => git(["show", `${commit}:${file}`]),
  };
}

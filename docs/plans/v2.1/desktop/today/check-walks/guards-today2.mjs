const FP = "lib/today/firstPaint.ts", T = "lib/today/__tests__/firstPaint.test.ts";
export const rounds = [[
  { test: T, it: "on every day of a year", what: "the new calendar's saint for a reader on the old", file: FP, from: "var s=T.a[K][x]", to: "var s=T.a['new'][x]" },
], [
  { test: T, it: "on every day of a year", what: "yesterday's readings", file: FP, from: "l=(T.r[style+'/'+order]||[])[x]", to: "l=(T.r[style+'/'+order]||[])[x-1]" },
]];

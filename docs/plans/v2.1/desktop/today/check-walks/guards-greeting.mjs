const T = "lib/today/__tests__/firstPaint.test.ts";
export const rounds = [[
  { test: T, it: "", what: "the script calls a priest by his first word alone", file: "lib/today/firstPaint.ts", from: "(${FIRST_NAME}.exec(w.trim())||[''])[0]", to: "w.trim().split(/\\\\s+/)[0]" },
], [
  { test: T, it: "", what: "the rule without its full stop", file: "lib/today/firstName.ts", from: "/^(?:\\S+\\.\\s+)*\\S*?[^\\s.](?=\\.*(?:\\s|$))/", to: "/^\\S+/" },
], [
  { test: T, it: "", what: "the name's place gone from the page", file: "components/today/FirstScreen.tsx", from: 'data-f="who"', to: 'data-f="whom"' },
], [
  { test: T, it: "", what: "React calls a priest by his first word alone", file: "lib/today/useFirstName.ts", from: "firstNameOf(chosenName(readLocalSessionUser()))", to: "chosenName(readLocalSessionUser()).split(/\\s+/)[0]" },
]];

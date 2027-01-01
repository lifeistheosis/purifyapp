// The place of the week's card on the website's Today, held before the first paint (components/onboarding/WeekOnToday.tsx).
//
// A page opened from outside is drawn before the app wakes and knows whose first week it is, so the card pushed what
// follows it down as it came. How tall it is depends on its words, the reader's language and the width of the screen. So the words of
// the reader's own next cards are kept on their device while their week runs (./useWeekHold.ts), and this puts the due
// card's words on <html> before anything paints: an unseen card in the page takes them, and with them the height the real
// one will have (app/globals.css, the week's hold). For everyone else nothing is set, and no place is held.
//
// It reads what ./todayAsk.ts reads. Where the two could differ (a gift's window that is due, the evening's streak) the
// place closes a moment after the page wakes.

export const HOLD_KEY = "purify:week.hold";
export const HOLD_MARK = "data-week-hold";

/** "d" the week's day, or its end, which is as tall; "a" the account; "r" the reminders; "k" a day that is kept. */
export type HoldKind = "d" | "a" | "r" | "k";
/** The card's kind, its small line over the title, its title, its line, a second line, what its button says, how wide its title's longest word is (./longestWord.ts), and whether its picture is a wide one. */
export type HoldWords = readonly [kind: HoldKind, eyebrow: string, title: string, line: string, second: string, button: string, longest?: number, wide?: 0 | 1];
export type WeekHold = {
  /** The seven days, each as its own card says it. */
  days: readonly HoldWords[];
  /** The seven days once they are kept, or null for one that is not kept on its own page. */
  kept: readonly (HoldWords | null)[];
  /** What is offered once today's is kept, while there is something to offer. */
  offer: HoldWords | null;
};

/** On <html>, under these names, the words the unseen card is drawn with. */
export const HOLD_VARS = ["--week-eyebrow", "--week-title", "--week-line", "--week-second", "--week-button"] as const;

/** No imports, so the string depends on nothing else's bundling order (as lib/streak/streakPrepaint.ts). */
export const WEEK_HOLD_PREPAINT = [
  "(function(){try{",
  "if(!/^\\/prayers\\/today\\/?$/.test(location.pathname))return;",
  "var s=window.localStorage,h=JSON.parse(s.getItem('purify:week.hold')||'null'),w=JSON.parse(s.getItem('purify:week')||'null');",
  "if(!h||!w||!w.plan||w.passed>1||s.getItem('purify:firststeps.eligible')!=='1')return;",
  // A window was put away within the minute: nothing asks yet (lib/ui/windowTurns.ts).
  "var a=0;try{a=Number(window.sessionStorage.getItem('purify:window.away'))||0;}catch(e){}",
  "var n=new Date(),q=function(x){return (x<10?'0':'')+x;},t=n.getFullYear()+'-'+q(n.getMonth()+1)+'-'+q(n.getDate());",
  "var b=n.getTime()-a,c=b>=0&&b<60000,o=s.getItem('purify:onboarded.day')||'',l=w.day&&w.day>o?w.day:o,u=(Date.parse(t)-Date.parse(l))/864e5,g=(Date.parse(t)-Date.parse(o))/864e5;",
  "if(!(u>=0&&u<=7&&g>=0&&g<=28))return;",
  "var k=w.day===t?(w.passed||w.at>7?null:(!c&&h.offer)||(s.getItem('purify:week.away')===t?null:h.kept[w.at-1])):w.at<7&&!c?h.days[w.at]:null;",
  "if(!k)return;",
  "var d=document.documentElement,v=['--week-eyebrow','--week-title','--week-line','--week-second','--week-button'],i;",
  "for(i=0;i<5;i++)if(k[i+1])d.style.setProperty(v[i],JSON.stringify(k[i+1]));",
  "if(k[6])d.style.setProperty('--longest',String(k[6]));",
  "if(k[7])d.style.setProperty('--week-name-to','62cqw');",
  "d.setAttribute('data-week-hold',k[0]);",
  "}catch(e){}})();",
].join("");

/** The place is given back: the card stands in it, or none came. */
export function letHoldGo(): void {
  const html = document.documentElement;
  html.removeAttribute(HOLD_MARK);
  for (const name of [...HOLD_VARS, "--longest", "--week-name-to"]) html.style.removeProperty(name);
}

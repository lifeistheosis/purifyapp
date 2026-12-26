/** Runs where it stands, before the page is painted: marks the row of the visitor's own day on the box just before it. */
export const ownDayPrepaint = (days: readonly string[]): string =>
  `(function(d,s){var n=new Date(),p=function(x){return(x<10?"0":"")+x},i=d.indexOf(n.getFullYear()+"-"+p(n.getMonth()+1)+"-"+p(n.getDate()));if(i>0&&s)s.previousElementSibling.setAttribute("data-own-day",i)})(${JSON.stringify(days)},document.currentScript)`;

/**
 * How much larger an Android phone draws every letter, on <html> before
 * anything paints: `--letters`, a plain number (1.15, 1.3), and there only
 * when it is above 1.
 *
 * Android's WebView multiplies every size of letters by what the reader chose
 * in the phone's settings, one worked out from a box too, and leaves the boxes
 * as they are. So a size that must fit its box is divided by
 * `var(--letters, 1)`: a cover's words, a face's, a Discover door's name, the
 * saints' web's short card. In the apps alone; a browser zooms the whole page.
 *
 * On an iPhone the app enlarges the letters itself, a moment later, and says
 * `--letters` then (./phoneTextSize.ts).
 */
export const LETTERS_PREPAINT = `(function(){try{var h=document.documentElement,e=document.createElement("b");e.style.fontSize="100px";h.appendChild(e);var n=parseFloat(getComputedStyle(e).fontSize)/100;h.removeChild(e);if(n>1)h.style.setProperty("--letters",String(n))}catch(e){}})();`;

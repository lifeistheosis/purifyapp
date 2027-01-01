// Trials on the app as it was built, as it is served: one thing changed at a time. The app's own file is never changed.
// A built file's names change with every build. These match the export of dbd43f47. Where a trial finds nothing to change, `missed` names it: its numbers are then today's numbers again, and its text has to be looked up anew.
const found = {};
export const swap = (name, t, from, to) => { found[name] ??= 0; if (from instanceof RegExp ? from.test(t) : t.includes(from)) found[name] += 1; return t.replace(from, to); };
export const missed = () => Object.entries(found).filter(([, n]) => n === 0).map(([k]) => k);
export const FIX = { "": (t) => t,
  giftbox: (t) => t.replaceAll(":has(.giftbox:not([data-leaving]))", ":has(.giftbox)"),
  strip: (t) => t.replaceAll(":not(:has([data-verse-strip]))", ""),
  buttons: (t) => t.replace(/(html[^{},]*:has\([^{}]*?\)[^{},]*\[data-tab-actions\])>button/g, "$1>.zz-none"),
  // every rule of the page's root that asks what stands anywhere under it
  root: (t) => t.replace(/html([^{},\s]*):has\(/g, "html$1.zz-none:is(") };
export const css = (name) => (t, f) => (f.endsWith(".css") ? FIX[name ?? ""](t) : t);
// The buttons named by a mark of their own, and not by their tag, on the right side of every rule with :has().
FIX.names = (t) => t.replace(/(:has\([^{}]*?)>button(?=\s*[{,])/g, "$1>[data-zz-button]");
// No tag asked for inside :has().
FIX.tags = (t) => t.replace(/:has\(:is\((button|input)(:[a-z-]+)\)\)/g, ":has([data-zz]$2)");
FIX.both = (t) => FIX.giftbox(FIX.names(t)); FIX.three = (t) => FIX.tags(FIX.giftbox(FIX.names(t))); FIX.two = (t) => FIX.tags(FIX.giftbox(t));

// The closed doors keep nothing until they are measured, where today they keep all of their height for a frame (components/community/profile/ProfileDoors.tsx).
export const NOBOUNCE = (t, f) => (f.endsWith(".js") ? swap("the one line", t, "style:e!==x&&null!==m?{maxHeight:m}:void 0", "style:e!==x?{maxHeight:m??0}:void 0") : t);

// One answer to "who is the reader" shared for thirty seconds, where today each part of the app asks by itself and they stand in line.
export const ONEASK = (t, f) => (f.endsWith(".js") ? swap("one answer", t, "async getUser(e){if(e)return await this._getUser(e);await this.initializePromise;let t=await this._acquireLock(this.lockAcquireTimeout,async()=>await this._getUser());return t.data.user&&(this.suppressGetSessionWarning=!0),t}", "async getUser(e){if(e)return await this._getUser(e);let z=Date.now();if(this.__u&&z-this.__t<30000)return this.__u;this.__t=z;return this.__u=(async()=>{await this.initializePromise;let t=await this._acquireLock(this.lockAcquireTimeout,async()=>await this._getUser());return t.data.user&&(this.suppressGetSessionWarning=!0),t})()}") : t);

// The room under the tabs measured against the card's full height (its own limit), and not against the height it happens to have while it is still easing up.
export const FULLROOM = (t, f) => (f.endsWith(".js") ? swap("the patch", t, "let a=n?window.innerHeight:t.clientHeight,l=e.getBoundingClientRect().top-", 'let z=n?null:t.closest("[data-profile-card]"),y=z?parseFloat(getComputedStyle(z).maxHeight):NaN,a=n?window.innerHeight:y>0?Math.round(y-(z.offsetHeight-t.clientHeight)):t.clientHeight,l=e.getBoundingClientRect().top-') : t);
/** A trial: a door that is shut is not built at all; its panel is made when it is chosen. */
export const SHUTDOORS = (t, f) => (f.endsWith(".js") ? swap("shut tabs not built", t, 'style:e!==x&&null!==m?{maxHeight:m}:void 0,children:n[e]},e))', 'style:e!==x&&null!==m?{maxHeight:m}:void 0,children:e===x?n[e]:null},e))') : t);
/** A trial on the mended app: this many posts in the page's first picture, in place of eight (components/community/CommunityClient.tsx, PostList). */
export const ATFIRST = (n) => (t, f) => (f.endsWith(".js") ? swap(`${n} at first`, t, /(let u=\(0,\w+\.\w+\)\(s\.length,)\w+\)/, `$1${n})`) : t);

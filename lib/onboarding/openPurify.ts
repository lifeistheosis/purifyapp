// "Open Purify" on the website's front page, and the welcome behind it (2.1).
//
// On a computer the welcome used to open by itself over the front page, two seconds after a new visitor came, so nobody
// new ever saw the page. It is seen first now, and the welcome waits for this tap, as on a phone it waits for an account
// (components/onboarding/FirstRunGate.tsx says who is asked, and is who listens here).
//
// The button is a plain link to Today and stays one: whatever nobody takes here goes where it says.

/** The tap, as the gate hears it. */
const EVENT = "purify:open";
/** This tab's visitor has tapped it. Kept through a sign-in that leaves the page and comes back, and by no other visit. */
const OPENING_KEY = "purify:opening";

/** The button was tapped: whether the welcome has come up for it, and the link is not to be followed. */
export function askToOpen(): boolean {
  return !window.dispatchEvent(new CustomEvent(EVENT, { cancelable: true }));
}

/** Hears the tap; `open` says whether there was a welcome to show. Returns its end. */
export function onAskToOpen(open: () => boolean): () => void {
  const heard = (e: Event) => {
    if (open()) e.preventDefault();
  };
  window.addEventListener(EVENT, heard);
  return () => window.removeEventListener(EVENT, heard);
}

export function markOpening(): void {
  try {
    window.sessionStorage.setItem(OPENING_KEY, "1");
  } catch {
    /* storage blocked: after a sign-in the welcome waits for another tap */
  }
}

export function isOpening(): boolean {
  try {
    return window.sessionStorage.getItem(OPENING_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearOpening(): void {
  try {
    window.sessionStorage.removeItem(OPENING_KEY);
  } catch {
    /* nothing was kept */
  }
}

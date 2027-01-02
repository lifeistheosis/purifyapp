// The page he opens on his phone: the streak's sheet over Today, both the app's own, and under them a tray with a button for each
// movement of the flame, three looks, and every flame. Made by make.mjs.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import { StreakFlame } from "@/components/streak/StreakFlame";
import { TopBarStreak } from "@/components/streak/TopBarStreak";
import { FLAME_STEPS, flameOf } from "@/lib/streak/steps";
import bar from "virtual:bar";
import { getStage, heardMotion, onward, setStage, useReducedMotion, useStage } from "./stand-ins";

type Move = "kept" | "low" | "rest";
const MOVES: { id: Move; name: string; when: string }[] = [
  { id: "kept", name: "Completed", when: "after your prayer" },
  { id: "low", name: "Going to die out", when: "from 6 PM" },
  { id: "rest", name: "Static", when: "kept, at rest" },
];
const LOOKS = [
  { id: "dark", name: "Dark" },
  { id: "light", name: "Light", mode: "parchment" },
  { id: "roses", name: "Roses", mode: "parchment", look: "rose" },
] as const;

/**
 * In the app a reader sees the flame in one state or another, and only the moment itself before their eyes. This page turns
 * from one to the other under a finger, so here, and here alone, it passes over in a quarter of a second.
 */
const EASE = { duration: 260, easing: "cubic-bezier(0.4, 0, 0.3, 1)" };
const flames = () => [...document.querySelectorAll<HTMLElement>(".streak-fire .fl")];
const parts = (fl: HTMLElement) => [fl.querySelector<HTMLElement>(".fl-fire")!, fl.querySelector<SVGElement>(".fl-shape")!] as const;
const still = () => document.documentElement.dataset.motion === "reduce";
const seen = (el: Element) => {
  const { transform, opacity } = getComputedStyle(el);
  return { transform, opacity };
};
/** To the small fire that waits, before the moment plays. */
async function toWaiting() {
  if (still() || !getStage().open) return;
  const all = flames().flatMap((fl) => {
    const [fire, shape] = parts(fl);
    return [
      fire.animate([seen(fire), { transform: "scale(0.6, 0.56)", opacity: 1 }], { ...EASE, fill: "forwards" }),
      shape.animate([{ opacity: getComputedStyle(shape).opacity }, { opacity: 1 }], { ...EASE, fill: "forwards" }),
    ];
  });
  await Promise.all(all.map((a) => a.finished.catch(() => {})));
}
/** The flame that is drawn anew goes on burning where the one before it was. */
const burning = (fl: HTMLElement) => fl.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation && /^fl-(bend|swell|reach)$/.test(a.animationName));
function drawAnew(change: () => void) {
  const before = flames().map((fl) => burning(fl).map((a) => a.currentTime));
  flushSync(change);
  flames().forEach((fl, i) => burning(fl).forEach((a, k) => void (before[i]?.[k] != null && (a.currentTime = before[i][k]))));
}
/** From what was seen to what is seen now. */
function passOver(change: () => void) {
  const before = flames().map((fl) => parts(fl).map(seen));
  drawAnew(change);
  if (still() || !before.length) return;
  flames().forEach((fl, i) => {
    const was = before[Math.min(i, before.length - 1)];
    const [fire, shape] = parts(fl);
    const low = fire.getAnimations().find((a) => a instanceof CSSAnimation && a.animationName === "fl-low");
    let then = { transform: "none", opacity: "1" };
    if (low) {
      const at = Number(low.currentTime ?? 0);
      low.currentTime = at + EASE.duration;
      then = seen(fire);
      low.currentTime = at;
    }
    fire.animate([was[0], then], EASE);
    shape.animate([{ opacity: was[1].opacity }, { opacity: getComputedStyle(shape).opacity }], EASE);
  });
}

/** How long a moment lasts in the sheet, and the breath before it (StreakSheet.tsx, stand-ins.tsx). */
const MOMENT_MS = 2400;

function Page() {
  const stage = useStage();
  const reduced = useReducedMotion();
  const [move, setMove] = useState<Move>("rest");
  const [look, setLook] = useState<(typeof LOOKS)[number]>(LOOKS[0]);
  const app = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<HTMLElement | null>(null);
  const timer = useRef(0);
  const turn = useRef(0);

  // The bar as the app draws it; its flame stands among its buttons, first in the row (page.css).
  useLayoutEffect(() => setPlace(app.current!.querySelector<HTMLElement>("[data-tab-actions]")), []);

  async function complete(days: number) {
    const mine = ++turn.current;
    window.clearTimeout(timer.current);
    setMove("kept");
    await toWaiting();
    if (mine !== turn.current) return;
    drawAnew(() => setStage({ days, kept: true, evening: false, take: getStage().take + 1, rises: false }, true));
    timer.current = window.setTimeout(() => setMove("rest"), still() ? 0 : MOMENT_MS);
  }
  function show(next: Move) {
    if (next === "kept") return void complete(getStage().days + 1);
    turn.current += 1;
    window.clearTimeout(timer.current);
    setMove(next);
    passOver(() => setStage({ kept: next === "rest", evening: next === "low", take: getStage().take + 1, rises: false }));
  }
  useEffect(() => {
    onward.prayed = () => void complete(getStage().days + 1);
  });

  const now = flameOf(stage.days);
  return (
    <>
      <div
        ref={app}
        id="app"
        className="app h-full antialiased is-native"
        data-input="pointer"
        data-motion={reduced ? "reduce" : "full"}
        data-kept=""
        data-app-mode={"mode" in look ? look.mode : undefined}
        data-app-look={"look" in look ? look.look : undefined}
      >
        <div className="app-body min-h-full flex flex-col" data-bars-screen="">
          {/* What tells the app's stylesheet that the bar stands over Today's picture. */}
          <i className="tf" data-app="" style={{ display: "none" }} />
          <div className="ground" role="img" aria-label="Today, as the app shows it" data-ground={`${look.id}-${stage.evening ? "evening" : "morning"}`} />
          <div className="bar" dangerouslySetInnerHTML={bar} />
          {place ? createPortal(<TopBarStreak key={stage.take} />, place) : null}
        </div>
      </div>
      <div className="tray">
        <div className="tray-choice" role="group" aria-label="Movement">
          {MOVES.map((m) => (
            <button key={m.id} type="button" aria-pressed={move === m.id} onClick={() => show(m.id)}>
              {m.name}
              <small>{m.when}</small>
            </button>
          ))}
        </div>
        <div className="tray-choice" role="group" aria-label="Look">
          {LOOKS.map((l) => (
            <button key={l.id} type="button" aria-pressed={look.id === l.id} onClick={() => setLook(l)}>
              {l.name}
            </button>
          ))}
        </div>
        <div className="tray-flames" role="group" aria-label="The day a flame is reached">
          {FLAME_STEPS.map((f) => (
            <button key={f.id} type="button" aria-pressed={now.id === f.id} aria-label={`${f.name}, ${f.at === 1 ? "1 day" : `${f.at} days`}`} onClick={() => void complete(f.at)}>
              <span data-lights={f.lights}>
                {Array.from({ length: f.lights }, (_, i) => (
                  <StreakFlame key={i} size={f.lights === 1 ? 26 : f.lights === 2 ? 20 : 16} tier={f.flame} />
                ))}
              </span>
              {f.at}
            </button>
          ))}
        </div>
        {reduced ? (
          <p className="tray-still">
            Your phone asks for less motion, so the flame stands still.
            <button
              type="button"
              onClick={() => {
                document.documentElement.dataset.motion = "full";
                heardMotion();
              }}
            >
              Show it moving
            </button>
          </p>
        ) : null}
      </div>
    </>
  );
}

document.documentElement.dataset.motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduce" : "full";
createRoot(document.getElementById("page")!).render(<Page />);

// One bishop's own page, for the men of a line who are not among the app's saints (2.2, N17; note 73, his word of 2026-12-26:
// "listing all of the patriarchs, but actually having their profiles, because I noticed that we don't actually have all of
// their profiles").
//
// It is a piece of the line itself, seen close: the one before him, he, the one after him, and the same line through the
// three. What is told of him stands beside it. Then the door to the whole line, and where it is all read. No picture stands for
// a man of whom none is known. A saint has his page among the saints, and the same neighbours there (InLine.tsx).
//
// It draws plain data (lib/history/man.ts), so the website draws it on the server and the apps on the phone (ManFromQuery.tsx).
// What is told, and where it is read: lib/history/men.ts.

import Link from "next/link";

import { T } from "@/components/i18n/T";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { churchHref } from "@/lib/history/churches";
import type { LinePicture } from "@/lib/history/linePictures";
import type { DoorView, ManView, NearView } from "@/lib/history/man";

import { Framed } from "../Framed";
import { En, LineLede, Served, Sources } from "./pieces";

/** The one before him, or the one after: a place on the line, and the door to his own page. */
function Near({ labelKey, b }: { labelKey: string; b: NearView }) {
  const { icon } = b;
  return (
    <div className="line-one" data-is={icon ? "icon" : "man"} data-near="">
      <Link href={b.href} className="line-door tap-press">
        {icon ? <Framed src={icon.src} avif={icon.avif} preview={icon.preview} focus={icon.focus} carry={icon.carry} first className="line-icon" /> : null}
        <span className="line-words">
          <span className="line-label">
            <T k={labelKey} />
          </span>
          <En className="line-name">{b.name}</En>
          <Served b={b} />
        </span>
      </Link>
    </div>
  );
}

/** The door to a Church's line, in the words the line's own page opens with, and Christ over them as He stands there. */
export function LineDoor({ door, christ }: { door: DoorView; christ: LinePicture }) {
  return (
    <Link href={churchHref(door.id)} className="ui-card ui-row line-whole" data-line-whole={door.id}>
      <Framed {...christ} carry="line:christ" className="line-whole-christ" />
      <span className="ui-words">
        <En className="line-whole-name">{door.name}</En>
        <small>
          <LineLede first={door.first} last={door.last} until={door.until} />
        </small>
      </span>
      <ChevronRight size={16} className="rtl:-scale-x-100" />
    </Link>
  );
}

function Told({ f }: { f: ManView["facts"][number] }) {
  const e = f.event;
  return (
    <li>
      <En className="line-when">{f.when}</En>
      <h2 lang="en" dir="ltr">
        {f.what}
      </h2>
      <p lang="en" dir="ltr">
        {f.text}
      </p>
      {e ? (
        // The same row an event has on the page of its age.
        <Link href={`/history/${e.slug}`} className="ui-row history-event">
          {e.picture ? <Framed {...e.picture} carry={`history:${e.slug}`} className="history-event-picture" /> : null}
          <span className="ui-words">
            <En className="history-event-name">{e.title}</En>
          </span>
          <ChevronRight size={16} className="rtl:-scale-x-100" />
        </Link>
      ) : null}
    </li>
  );
}

/** The page under its bar: his name (its one h1), his place in the line, and what is told of him. */
export function Man({ man, christ }: { man: ManView; christ: LinePicture }) {
  const { door, before, after } = man;
  return (
    <section className="history-page line-page line-man history-line" data-line-man={man.id}>
      <div className="line-near" data-first={before ? undefined : ""} data-last={after ? undefined : ""}>
        {before ? <Near labelKey="study.history.succession.before" b={before} /> : null}
        <div className="line-one line-him" data-is="him">
          <header>
            <h1 id="line-title" lang="en" dir="ltr" className="text-title text-ink">
              {man.name}
            </h1>
            <p className="history-lead">
              <T k={door.land ? "study.history.succession.inLine" : "study.history.succession.bishopOf"} replacements={{ church: door.name }} />
            </p>
            <Served b={man} />
          </header>
          {man.judged ? (
            <p className="line-judged" lang="en" dir="ltr">
              {man.judged}
            </p>
          ) : null}
          {man.tradition ? (
            <p className="line-judged">
              <T k="study.history.succession.tradition" />
            </p>
          ) : null}
          {man.facts.length ? (
            <ol className="line-told">
              {man.facts.map((f) => (
                <Told key={f.what} f={f} />
              ))}
            </ol>
          ) : null}
        </div>
        {after ? <Near labelKey="study.history.succession.after" b={after} /> : null}
      </div>
      <LineDoor door={door} christ={christ} />
      <Sources id="line-sources" sources={man.sources} />
    </section>
  );
}

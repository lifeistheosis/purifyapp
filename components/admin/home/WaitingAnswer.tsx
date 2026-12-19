"use client";

// "Waiting for an answer" on the admin's Home (his yes, 2026-12-19, round 11 item 1: "No question left without an
// answer"; lib/admin/waitingAnswer.ts): the Community posts a day old with no reply, oldest first, each one tap
// from its post on the website, where he answers as Purify. Beside "Still waiting on you", which it does not repeat.

import { useState } from "react";

import type { WaitingPayload } from "@/app/api/admin/community/waiting/route";
import { postHref, waitedWords } from "@/lib/admin/waitingAnswer";
import { useLiveData } from "@/lib/admin/useLiveData";
import { Panel, Quiet } from "../daily/parts";

const ink = { color: "var(--adm-ink)" } as const;
const ink3 = { color: "var(--adm-ink-3)" } as const;

/** The first few, so Home stays short; the rest one tap away. */
const FIRST = 5;

export function WaitingAnswer({ className = "" }: { className?: string }) {
  const read = useLiveData<WaitingPayload>("/api/admin/community/waiting", 300_000);
  const [all, setAll] = useState(false);
  const posts = read.data?.posts ?? [];
  // Days waited are counted from when the list was read, so a render never reads the clock.
  const now = read.data ? Date.parse(read.data.readAt) : 0;
  const shown = all ? posts : posts.slice(0, FIRST);

  return (
    <Panel title="Waiting for an answer" pad="px-4 pt-3.5 pb-1.5" className={className}>
      {read.loading && !read.data ? (
        <Quiet className="pb-2.5">Reading the posts.</Quiet>
      ) : !read.data ? (
        <Quiet className="pb-2.5">The posts could not be read just now, so this is not an empty list.</Quiet>
      ) : posts.length === 0 ? (
        <Quiet className="pb-2.5">Every post a day old has an answer.</Quiet>
      ) : (
        <>
          <p className="font-sans text-[12px]" style={ink3} data-waiting-count>
            {posts.length === 1 ? "1 post a day old or more, no reply yet" : `${posts.length} posts a day old or more, no reply yet`}
          </p>
          <ul className="mt-1 divide-y" data-waiting-list>
            {shown.map((p) => (
              <li key={p.id} className="border-[color:var(--adm-line)]">
                <a
                  href={postHref(p.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="adm-control -mx-2 flex min-h-11 items-center gap-2.5 rounded-[6px] px-2 py-2"
                  style={{ "--_bg": "transparent", "--_bg-hover": "var(--adm-hover)" } as React.CSSProperties}
                >
                  <span className="min-w-0 flex-1">
                    {/* A reader's own words, shown whole up to two lines. */}
                    <span className="line-clamp-2 block font-sans text-[13.5px]" style={ink} data-mock-allow="cut" data-mock-why="a reader's own words in a list">
                      {p.words}
                    </span>
                    <span className="mt-0.5 block font-sans text-[12px]" style={ink3}>
                      {p.what} · {waitedWords(p.createdAt, now)}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {posts.length > FIRST ? (
            <button
              type="button"
              onClick={() => setAll((v) => !v)}
              className="mb-1 inline-flex min-h-11 items-center font-sans text-[12.5px] font-semibold underline underline-offset-[3px]"
              style={ink}
            >
              {all ? "Show the first five" : `Show all ${posts.length}`}
            </button>
          ) : null}
        </>
      )}
    </Panel>
  );
}

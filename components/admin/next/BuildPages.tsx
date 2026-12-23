"use client";

import { useState } from "react";

import { Fact, Lead, OpenList, PanelHead, Part, PlainList, Quiet } from "@/components/admin/parts";
import { Head } from "@/components/admin/money/Head";
import { TickRow } from "@/components/admin/pipeline/PipelineView";
import { ToolbarButton } from "@/components/admin/primitives";

/** Releases and Services, redrawn (docs/plans/v2.1/admin-next/README.md). The figures are made up. */

type Step = { name: string; line: string; does?: string; when?: string };

const NEXT: Step[] = [
  { name: "The note is written", line: "What is new, in plain words. What's New and the email are made from it.", does: "Write the note" },
  { name: "The builds are with the stores", line: "Google Play and the App Store, with their texts.", does: "Copy the store texts" },
  { name: "Announced", line: "Discord, the bell and the posts, ready to copy.", does: "See the words" },
  { name: "The stores serve it", line: "Then the apps tell readers a new one is there.", does: "Mark it live" },
  { name: "The email went out", line: "To everyone who wants release news.", does: "See the email" },
  { name: "Looked back", line: "A week on: did people use what was new?", does: "See the numbers" },
];

export function ReleasesView() {
  const [at, setAt] = useState(0);
  const releases = [
    { v: "2.1", name: "More saints, chants and prayers", out: null as string | null },
    { v: "2.0", name: "Your first weeks", out: "7 Dec" },
    { v: "1.9", name: "Prayer campaigns and the journal", out: "28 Nov" },
  ];
  return (
    <div className="mt-7">
      <OpenList
        items={releases}
        keyOf={(r) => r.v}
        row={(r) => ({ title: `${r.v}, ${r.name}`, under: r.out ? `Out since ${r.out}` : `Next: ${NEXT[at]?.does?.toLowerCase() ?? "all done"}`, calls: !r.out, value: r.out ? "Out" : `${at} of ${NEXT.length}` })}
        panel={(r, full) => (
          <>
            {full ? <PanelHead title={r.v} under={r.name} /> : null}
            {r.out ? (
              <PlainList
                rows={[
                  { id: "n", title: "Its note", under: "As readers see it on What's New" },
                  { id: "e", title: "Its email", under: "Sent to everyone who wants release news" },
                  { id: "l", title: "The look back", under: "What readers used, a week on" },
                ].map((x) => ({ ...x, onOpen: () => undefined }))}
              />
            ) : (
              <>
                <ol className="grid gap-3">
                  {NEXT.map((s, i) => (
                    <TickRow key={s.name} tick={{ name: s.name, state: i < at ? "done" : i === at ? "now" : "ahead" }} />
                  ))}
                </ol>
                {NEXT[at] ? (
                  <>
                    <p className="mt-5 font-sans text-[13.5px] leading-5" style={{ color: "var(--adm-ink-2)" }}>
                      {NEXT[at].line}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <ToolbarButton touch variant="primary" onClick={() => setAt((n) => n + 1)}>
                        {NEXT[at].does ?? "Done"}
                      </ToolbarButton>
                      <ToolbarButton touch onClick={() => undefined}>
                        Plan a day
                      </ToolbarButton>
                    </div>
                  </>
                ) : null}
              </>
            )}
          </>
        )}
      />
      <div className="lg:grid lg:grid-cols-2 lg:gap-14">
        <Part>
          <Head title="In the stores" desc="What each one gives readers today." />
          <PlainList
            rows={[
              { id: "g", title: "Google Play", under: "Build 111, since 7 Dec", value: "2.0" },
              { id: "a", title: "The App Store", under: "Build 40, since 8 Dec", value: "2.0" },
              { id: "w", title: "The website", under: "Ahead of both, on purpose", value: "2.0" },
            ]}
          />
        </Part>
        <Part>
          <Head title="What readers were told" />
          <PlainList
            rows={[
              { id: "n", title: "Release notes", under: "What's New, in the app and on the website", value: "102", onOpen: () => undefined },
              { id: "b", title: "Board messages", under: "The weekly word, in the bell", value: "3", onOpen: () => undefined },
              { id: "p", title: "Notifications", under: "Sent to phones", value: "0", onOpen: () => undefined },
            ]}
          />
        </Part>
      </div>
    </div>
  );
}

export function ServicesView() {
  const [asked, setAsked] = useState(0);
  return (
    <div className="mt-7">
      <div className="flex items-start justify-between gap-4">
        <Lead value="All well" line={asked ? "Asked again just now." : "Every service answered 4 minutes ago."} />
        <ToolbarButton touch onClick={() => setAsked((n) => n + 1)}>
          Ask again
        </ToolbarButton>
      </div>
      <Part className="!mt-7">
        <OpenList
          items={[
            { id: "web", name: "The website", by: "Render", says: "Serves the newest version", ms: "20 ms", slow: "310 ms", silent: "18 Dec" },
            { id: "db", name: "The database", by: "Supabase", says: "Answers, with room to spare", ms: "38 ms", slow: "140 ms", silent: "11 Dec" },
            { id: "pay", name: "Payments", by: "Stripe and RevenueCat", says: "Both answer", ms: "61 ms", slow: "220 ms", silent: "Never" },
            { id: "mail", name: "Email", by: "Resend", says: "Answers. 2 bounced this week", ms: "44 ms", slow: "95 ms", silent: "Never" },
            { id: "bible", name: "Other Bibles", by: "API.Bible", says: "Switched off, by your choice", ms: "Off", slow: "Off", silent: "Off" },
          ]}
          keyOf={(s) => s.id}
          row={(s) => ({ title: s.name, under: s.says, value: s.ms })}
          panel={(s, full) => (
            <>
              {full ? <PanelHead title={s.name} under={s.says} /> : null}
              <Fact name="Run by">{s.by}</Fact>
              <Fact name="Slowest today">{s.slow}</Fact>
              <Fact name="Last silent">{s.silent}</Fact>
              <div className="mt-5">
                <ToolbarButton touch onClick={() => undefined}>
                  Open {s.by.split(" ")[0]}
                </ToolbarButton>
              </div>
            </>
          )}
        />
      </Part>
      <Part>
        <Head title="Errors readers met" desc="In the last day." action={<Quiet onClick={() => undefined}>See them all</Quiet>} />
        <PlainList
          rows={[
            { id: "e1", title: "A chant did not start", under: "On Android, for 3 readers", value: "3" },
            { id: "e2", title: "A page took too long", under: "The saint web, for 1 reader", value: "1" },
          ]}
        />
      </Part>
      <Part>
        <Head title="The record" desc="Who did what in the admin." action={<Quiet onClick={() => undefined}>See it all</Quiet>} />
        <PlainList
          rows={[
            { id: "r1", title: "You answered a message", under: "How do I restore Plus on a new phone?", value: "18:29" },
            { id: "r2", title: "You changed a price", under: "Christ Flag, Russian", value: "14:29" },
            { id: "r3", title: "A moderator hid a post", under: "It sold followers", value: "Yesterday" },
          ]}
        />
      </Part>
    </div>
  );
}

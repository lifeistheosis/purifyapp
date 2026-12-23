"use client";

import { useState } from "react";

import { Bars, Choice, Columns, Empty, Fact, Figures, Lead, OpenList, PanelHead, Part, PlainList, Quiet, Tray, bare, ink, ink2, ink3, line } from "@/components/admin/parts";
import { Head } from "@/components/admin/money/Head";
import { TickRow } from "@/components/admin/pipeline/PipelineView";
import { Track } from "@/components/admin/pipeline/Track";
import { SearchInput, SubTabs, ToolbarButton } from "@/components/admin/primitives";
import { doneJobs, jobsAt, lookBackOn, needing, type Board } from "@/lib/work/board";

/**
 * Home, Messages, Readers, Community and Money, redrawn (docs/plans/v2.1/admin-next/README.md). Every person, sum
 * and count here is made up: the repository is public.
 */

const none = () => undefined;

// ── Home ────────────────────────────────────────────────────────────────

type GoTo = (page: "pipeline" | "messages" | "readers" | "community" | "shop" | "traffic" | "money") => void;

export function HomeView({ go, board }: { go: GoTo; board: Board }) {
  const [view, setView] = useState<"today" | "calendar">("today");
  return (
    <>
      <div className="mt-5">
        <SubTabs tabs={[["today", "Today"], ["calendar", "Calendar"]]} active={view} onChange={setView} />
      </div>
      <div key={view} className="adm-panel-enter mt-7">
        {view === "today" ? <Today go={go} board={board} /> : <Month board={board} />}
      </div>
    </>
  );
}

/** Home's own order stands (his word, 2026-12-17): the bills, what came in, who is here, this hour, then what happened. */
function Today({ go, board }: { go: GoTo; board: Board }) {
  const [seen, setSeen] = useState(false);
  const making = jobsAt(board, "build")[0];
  const jobs = needing(board).length;
  return (
    <div className="lg:grid lg:grid-cols-2 lg:gap-x-14">
      <section>
        <Head title="Purify pays its own bills" desc="$200 of $290 a month." />
        <Lead value="69%" words="of the way" share={69} line="About 18 more members." />
        <div className="mt-5">
          <Figures
            rows={[
              { name: "Paying", value: 40 },
              { name: "On a trial", value: 3 },
              { name: "Leaving", value: 2 },
              { name: "New this week", value: 96 },
            ]}
          />
        </div>
      </section>
      <Part className="lg:!mt-0">
        <Head title="Came in today" desc="$88 this week." action={<Quiet onClick={() => go("money")}>Money</Quiet>} />
        <Lead value="$36.98" />
        <div className="mt-5">
          <Columns label="Each day" values={[6, 0, 7, 14, 10, 14, 37]} labels={["T", "F", "S", "S", "M", "T", "W"]} say={(n) => `$${n}`} />
        </div>
      </Part>
      <Part>
        <Head title="This hour, 32 minutes in" desc="Against the same hour on other Wednesdays." action={<Quiet onClick={() => go("traffic")}>Traffic</Quiet>} />
        <PlainList
          rows={[
            { id: "now", title: "On the site now", under: "214 today", value: 7 },
            { id: "v", title: "Visitors", under: "Ahead. 16 is usual by now", value: 19 },
            { id: "p", title: "Pages read", under: "Ahead. 59 is usual by now", value: 74 },
            { id: "n", title: "New readers", under: "As usual", value: 1 },
            { id: "m", title: "Came in", under: "Behind. $8 is usual by now", value: "$0" },
          ]}
        />
      </Part>
      <Part>
        <Head title="Waits on you" />
        <PlainList
          rows={[
            { id: "o", title: "Orders", under: "One is late", calls: true, value: 3, onOpen: () => go("shop") },
            { id: "m", title: "Messages", under: "The oldest came yesterday", value: 2, onOpen: () => go("messages") },
            { id: "c", title: "Posts to decide", under: "One was reported", value: 3, onOpen: () => go("community") },
            { id: "s", title: "The clergy seal", under: "Someone asks for it. Check them first", value: 1, onOpen: () => go("readers") },
            { id: "p", title: "The pipeline", under: making ? `Being made now: ${making.title}` : "Nothing is being made", value: jobs, onOpen: () => go("pipeline") },
          ]}
        />
      </Part>
      <Part className="lg:col-span-2">
        <Head title="What happened" desc={seen ? "All seen." : "Three are new since you looked at 10:32."} action={seen ? null : <Quiet onClick={() => setSeen(true)}>Mark as seen</Quiet>} />
        <PlainList
          rows={[
            { id: "1", title: "Four new readers", under: "Two from Google, one from TikTok", value: "12:27" },
            { id: "2", title: "An order, $29.99", under: "Virgin of Vladimir Icon With Hand Carved Frame", value: "11:05" },
            { id: "3", title: "Someone asked for the clergy seal", under: "Fr. Nicholas A.", value: "10:58" },
            { id: "4", title: "Someone joined Plus", under: "Monthly, on Google Play", value: "08:18" },
            { id: "5", title: "The morning brief went to you", under: "By email", value: "07:30" },
          ].map((r, i) => ({ ...r, lead: <span aria-hidden className="block size-1.5 rounded-full" style={{ background: !seen && i < 3 ? "var(--adm-accent)" : "transparent" }} /> }))}
        />
      </Part>
    </div>
  );
}

type OnDay = { title: string; under: string };

/** The month fills itself: what went live and its look back come from the Pipeline, the rest from the Church and the clock. */
function daysOf(board: Board): Record<string, OnDay[]> {
  const on: Record<string, OnDay[]> = {
    "2026-12-07": [{ title: "2.0 reached Google Play", under: "Build 111" }],
    "2026-12-23": [{ title: "The Nativity Fast", under: "Two days to the feast, on the New Calendar" }],
    "2026-12-25": [{ title: "The Nativity of Christ", under: "On the New Calendar" }],
    "2026-12-26": [{ title: "The Sunday email goes out", under: "By itself, in the evening" }],
  };
  for (const j of doneJobs(board)) {
    if (!j.live) continue;
    (on[j.live] ??= []).push({ title: j.title, under: "Went live" });
    (on[lookBackOn(j.live)] ??= []).push({ title: `Look back: ${j.title}`, under: "A week after it went live" });
  }
  return on;
}

function Month({ board }: { board: Board }) {
  const [day, setDay] = useState(23);
  const days = daysOf(board);
  const on = (d: number) => days[`2026-12-${String(d).padStart(2, "0")}`] ?? [];
  const cells = [null, null, ...Array.from({ length: 31 }, (_, i) => i + 1)];
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
      <section>
        <h2 className="mb-3 font-sans text-[17px] font-[650] tracking-[-0.01em]" style={ink}>
          December 2026
        </h2>
        <div className="grid grid-cols-7 gap-y-1 text-center font-sans">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <span key={d} className="pb-2 text-[12px]" style={ink3}>
              {d}
            </span>
          ))}
          {cells.map((d, i) =>
            d === null ? (
              <span key={`e${i}`} />
            ) : (
              <button key={d} type="button" aria-pressed={d === day} aria-label={`${d} December${on(d).length ? `, ${on(d).length} on it` : ""}`} onClick={() => setDay(d)} className="adm-control grid min-h-[52px] content-center justify-items-center gap-1 rounded-[10px]" style={bare}>
                <span className="grid size-9 place-items-center rounded-full text-[14.5px] tabular-nums" style={d === day ? { background: "var(--adm-accent)", color: "var(--adm-on-accent)", fontWeight: 650 } : ink}>
                  {d}
                </span>
                <span aria-hidden className="size-1 rounded-full" style={{ background: on(d).length ? "var(--adm-accent)" : "transparent" }} />
              </button>
            ),
          )}
        </div>
      </section>
      <section key={day} className="adm-panel-enter mt-9 lg:mt-0">
        <Head title={`${day} December`} />
        {on(day).length ? <PlainList rows={on(day).map((x, i) => ({ id: String(i), ...x }))} /> : <Empty>Nothing on this day.</Empty>}
        <div className="mt-4">
          <ToolbarButton touch onClick={none}>
            Add something
          </ToolbarButton>
        </div>
      </section>
    </div>
  );
}

// ── Messages ────────────────────────────────────────────────────────────

type Message = { id: string; about: string; who: string; kind: string; words: string; when: string; state: "you" | "them" | "done"; left?: boolean };

const MESSAGES: Message[] = [
  { id: "1", about: "My order has not come yet", who: "Helen P.", kind: "An order", words: "I ordered the Three-Beam cross two weeks ago and it has not come. Can you tell me where it is?", when: "2 h", state: "you" },
  { id: "2", about: "Too expensive for me right now", who: "Paul O.", kind: "Why they left Plus", words: "I love the app but the money is tight this month. I hope to come back in the new year.", when: "1 day", state: "you", left: true },
  { id: "3", about: "How do I restore Plus on a new phone?", who: "Sofia M.", kind: "Plus", words: "I changed my phone and it asks me to pay again.", when: "1 day", state: "them" },
];

export function MessagesView() {
  const [all, setAll] = useState(MESSAGES);
  const [which, setWhich] = useState<Message["state"]>("you");
  const [words, setWords] = useState("");
  const n = (s: Message["state"]) => all.filter((m) => m.state === s).length;
  const to = (id: string, state: Message["state"]) => {
    setAll((ms) => ms.map((m) => (m.id === id ? { ...m, state } : m)));
    setWords("");
  };
  return (
    <div className="mt-4">
      <Choice label="Whose turn it is" options={[["you", `Your turn ${n("you")}`], ["them", `Their turn ${n("them")}`], ["done", `Done ${n("done") + 14}`]]} value={which} onChange={setWhich} />
      <div key={which} className="adm-panel-enter mt-3">
        <OpenList
          items={all.filter((m) => m.state === which)}
          keyOf={(m) => m.id}
          row={(m) => ({ title: m.about, under: `${m.who}, ${m.kind.charAt(0).toLowerCase()}${m.kind.slice(1)}`, calls: m.left, value: m.when })}
          panel={(m, full) => (
            <>
              {full ? <PanelHead title={m.about} under={`${m.who}, ${m.when} ago`} /> : null}
              <p className="text-pretty font-sans text-[14.5px] leading-[22px]" style={ink2}>
                {m.words}
              </p>
              {m.left ? (
                <p className="mt-3 font-sans text-[13px] leading-[18px]" style={ink3}>
                  Counted in Money, under why members leave: too expensive.
                </p>
              ) : null}
              <Tray className="mt-5">
                <textarea aria-label={`Your answer to ${m.who}`} rows={4} value={words} onChange={(e) => setWords(e.target.value)} placeholder="Write your answer" className="w-full resize-none bg-transparent font-sans text-[15px] leading-[22px] outline-none placeholder:text-[color:var(--adm-ink-3)]" style={ink} />
                <div className="flex justify-end gap-2">
                  <ToolbarButton touch onClick={() => to(m.id, "done")}>
                    No answer needed
                  </ToolbarButton>
                  <ToolbarButton touch variant="primary" disabled={!words.trim()} onClick={() => to(m.id, "them")}>
                    Send
                  </ToolbarButton>
                </div>
              </Tray>
            </>
          )}
          empty={which === "you" ? "Nobody waits for you." : "Nothing here."}
        />
      </div>
    </div>
  );
}

// ── Readers ─────────────────────────────────────────────────────────────

type Reader = { id: string; who: string; plan: "Free" | "Plus" | "Pro"; joined: string; signs: "Google" | "Apple" | "Email"; badge?: string; asks?: string };

const READERS: Reader[] = [
  { id: "a", who: "Fr. Nicholas A.", plan: "Free", joined: "23 Dec", signs: "Google", asks: "Says: a priest at Holy Trinity, Springfield." },
  { id: "b", who: "Elias S.", plan: "Pro", joined: "4 Nov", signs: "Apple", badge: "Founding Member" },
  { id: "c", who: "Sofia M.", plan: "Plus", joined: "19 Oct", signs: "Google" },
  { id: "d", who: "Anna G.", plan: "Free", joined: "11 Dec", signs: "Email" },
  { id: "e", who: "Thomas I.", plan: "Free", joined: "2 Dec", signs: "Google" },
];

export function ReadersView() {
  const [query, setQuery] = useState("");
  const [plan, setPlan] = useState<"waits" | "All" | Reader["plan"]>("All");
  const [more, setMore] = useState(false);
  const [signs, setSigns] = useState<"Any" | Reader["signs"]>("Any");
  const [joined, setJoined] = useState<"any" | "week" | "month">("any");
  const [sealed, setSealed] = useState(false);
  const q = query.trim().toLowerCase();
  const waits = (r: Reader) => Boolean(r.asks) && !sealed;
  const inTime = (r: Reader) => joined === "any" || r.joined === "23 Dec" || (joined === "month" && r.joined.endsWith("Dec"));
  const list = READERS.filter((r) => (plan === "All" || (plan === "waits" ? waits(r) : r.plan === plan)) && (signs === "Any" || r.signs === signs) && inTime(r) && (!q || r.who.toLowerCase().includes(q)));
  return (
    <div className="mt-7">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2.5 lg:flex lg:justify-between">
        <SearchInput value={query} onChange={setQuery} placeholder="A name, a handle or an email" className="w-full lg:max-w-[340px]" />
        <ToolbarButton touch onClick={() => setMore((v) => !v)}>
          {more ? "Close" : "Filter"}
        </ToolbarButton>
      </div>
      {more ? (
        <Tray className="adm-panel-enter mt-3 !gap-1">
          <Choice label="Joined" options={[["any", "Joined any time"], ["week", "This week"], ["month", "This month"]]} value={joined} onChange={setJoined} />
          <Choice label="Signs in with" options={[["Any", "Signs in any way"], ["Google", "Google"], ["Apple", "Apple"], ["Email", "Email"]]} value={signs} onChange={setSigns} />
        </Tray>
      ) : null}
      <div className="mt-2">
        <Choice label="Which readers" options={[["All", "All"], ["waits", `Waiting ${sealed ? 0 : 1}`], ["Plus", "Plus"], ["Pro", "Pro"], ["Free", "Free"]]} value={plan} onChange={setPlan} />
      </div>
      <div className="mt-3">
        <OpenList
          items={list}
          keyOf={(r) => r.id}
          row={(r) => ({ title: r.who, under: waits(r) ? "Asks for the clergy seal" : r.asks ? "Clergy, checked today" : `Joined ${r.joined}`, calls: waits(r), value: r.plan })}
          panel={(r, full) => (
            <>
              {full ? <PanelHead title={r.who} under={waits(r) ? undefined : `Joined ${r.joined}`} /> : null}
              {waits(r) ? <PriestCheck says={r.asks!} onSeal={() => setSealed(true)} /> : null}
              {waits(r) ? <Fact name="Joined">{r.joined}</Fact> : null}
              <Fact name="Signs in with">{r.signs}</Fact>
              <Fact name="Badges" action={<Quiet onClick={none}>Give one</Quiet>}>
                {r.badge ?? "None"}
              </Fact>
              <Fact name="Blue check" action={<Quiet onClick={none}>Give it</Quiet>}>
                No
              </Fact>
              <Fact name="Clergy seal">{r.asks ? (sealed ? "Given" : "Asked for") : "No"}</Fact>
              <GivePlus who={r.who} />
            </>
          )}
          empty="Nobody like that."
        />
      </div>
      <div className="mt-6">
        <Quiet onClick={none}>Save this list as a file</Quiet>
      </div>
    </div>
  );
}

/** Two things are proven, always: the priest is real, and it is really them (docs/plans/v2.0/clergy-check.md). */
function PriestCheck({ says, onSeal }: { says: string; onSeal: () => void }) {
  const [real, setReal] = useState(false);
  const [them, setThem] = useState<"no" | "sent" | "yes">("no");
  const words = "ps-8 font-sans text-[12.5px] leading-[18px]";
  return (
    <Tray className="mb-5">
      <p className="text-pretty font-sans text-[14px] leading-5" style={ink}>
        {says}
      </p>
      <ol className="grid gap-4">
        <TickRow tick={{ name: "The priest is real", state: real ? "done" : "now" }} />
        <li className="-mt-2.5 grid gap-2.5">
          <p className={words} style={ink3}>
            Their name is in the official directory of a Church on our list.
          </p>
          {real ? null : (
            <div className="flex flex-wrap gap-2 ps-8">
              <ToolbarButton touch onClick={none}>
                Open the directory
              </ToolbarButton>
              <ToolbarButton touch onClick={() => setReal(true)}>
                I found them
              </ToolbarButton>
            </div>
          )}
        </li>
        <TickRow tick={{ name: "It is really them", state: them === "yes" ? "done" : real ? "now" : "ahead" }} />
        <li className="-mt-2.5 grid gap-2.5">
          <p className={words} style={ink3}>
            {them === "sent" ? "A code went to their church email. They type it in, and this ticks itself." : "They type in a code we send to their church email. A Gmail address does not count."}
          </p>
          {them === "yes" ? null : (
            <div className="ps-8">
              <ToolbarButton touch onClick={() => setThem(them === "no" ? "sent" : "yes")}>
                {them === "no" ? "Send the code" : "They typed it in"}
              </ToolbarButton>
            </div>
          )}
        </li>
      </ol>
      <div className="flex flex-wrap justify-end gap-2 pt-1">
        <ToolbarButton touch onClick={none}>
          Not yet
        </ToolbarButton>
        <ToolbarButton touch variant="primary" disabled={!real || them !== "yes"} onClick={onSeal}>
          Give the seal
        </ToolbarButton>
      </div>
    </Tray>
  );
}

const LENGTHS = [
  ["1", "1 month", "23 January"],
  ["3", "3 months", "23 March"],
  ["12", "A year", "23 December 2027"],
] as const;

/** A gift he sees before it goes (docs/plans/his-notes.md, 6). */
function GivePlus({ who }: { who: string }) {
  const [open, setOpen] = useState(false);
  const [length, setLength] = useState<"1" | "3" | "12">("3");
  const [sent, setSent] = useState<"" | "me" | "them">("");
  const [, words, until] = LENGTHS.find((l) => l[0] === length)!;
  if (!open)
    return (
      <div className="mt-5 flex flex-wrap gap-2">
        <ToolbarButton touch onClick={() => setOpen(true)}>
          Give Plus
        </ToolbarButton>
        <ToolbarButton touch onClick={none}>
          Write to them
        </ToolbarButton>
      </div>
    );
  return (
    <Tray className="mt-5">
      <Choice label="How long" options={LENGTHS.map(([id, name]) => [id, name] as const)} value={length} onChange={setLength} />
      <div className="rounded-[10px] px-4 py-5 text-center" style={{ background: "var(--adm-bg)" }}>
        <p className="font-sans text-[12.5px]" style={ink3}>
          What {who.split(" ")[0]} sees, in Purify and by email
        </p>
        <p className="mt-3 text-balance font-sans text-[19px] font-[650] leading-6 tracking-[-0.01em]" style={ink}>
          Purify gave you {words.toLowerCase()} of Plus
        </p>
        <p className="mt-1.5 text-pretty font-sans text-[13.5px] leading-5" style={ink2}>
          It is yours until {until}. You will not be charged after it.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        {sent ? (
          <span className="me-auto font-sans text-[13px]" style={ink2}>
            {sent === "me" ? "Sent to you. Look at your phone." : `Sent to ${who}.`}
          </span>
        ) : null}
        <ToolbarButton touch onClick={() => setSent("me")}>
          Send to me first
        </ToolbarButton>
        <ToolbarButton touch variant="primary" onClick={() => setSent("them")}>
          Give it
        </ToolbarButton>
      </div>
    </Tray>
  );
}

// ── Community ───────────────────────────────────────────────────────────

type Post = { id: string; kind: string; title: string; words: string; who: string; when: string; yes: string; no: string };

const POSTS: Post[] = [
  { id: "1", kind: "Reported once, as selling", title: "Buy followers here", words: "Buy followers here. A link to another site.", who: "a new reader", when: "12 h", yes: "Keep it", no: "Remove it" },
  { id: "2", kind: "A prayer to be read first", title: "For my grandmother's recovery", words: "Please pray for Anna, who has surgery this week. Forty days.", who: "Elias H.", when: "8 h", yes: "Let it in", no: "Send it back" },
  { id: "3", kind: "A recipe for the Kitchen", title: "Bean stew with herbs", words: "Beans, cooked slowly. For days with wine and oil.", who: "Olga E.", when: "1 day", yes: "Publish it", no: "Send it back" },
];

export function CommunityView() {
  const [which, setWhich] = useState<"decide" | "answer" | "all">("decide");
  const [posts, setPosts] = useState(POSTS);
  const [last, setLast] = useState<{ post: Post; did: string } | null>(null);
  const decide = (post: Post, did: string) => {
    setPosts((ps) => ps.filter((x) => x.id !== post.id));
    setLast({ post, did });
  };
  return (
    <div className="mt-4">
      <Choice label="Which posts" options={[["decide", `To decide ${posts.length}`], ["answer", "To answer 2"], ["all", "Every post"]]} value={which} onChange={setWhich} />
      <div key={which} className="adm-panel-enter mt-3">
        {which === "decide" ? (
          <OpenList
            items={posts}
            keyOf={(p) => p.id}
            row={(p) => ({ title: p.title, under: p.kind, value: p.when })}
            panel={(p, full) => (
              <>
                {full ? <PanelHead title={p.title} under={p.kind} /> : null}
                <p className="text-pretty font-sans text-[14.5px] leading-[22px]" style={ink2}>
                  {p.words}
                </p>
                <p className="mt-2 font-sans text-[13px]" style={ink3}>
                  By {p.who}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <ToolbarButton touch variant="primary" onClick={() => decide(p, p.yes)}>
                    {p.yes}
                  </ToolbarButton>
                  <ToolbarButton touch onClick={() => decide(p, p.no)}>
                    {p.no}
                  </ToolbarButton>
                </div>
              </>
            )}
            empty="Nothing to decide."
            foot={
              last ? (
                <p className="mt-4 flex flex-wrap items-center gap-x-4 font-sans text-[13px]" style={ink2}>
                  {last.post.title}: {last.did.toLowerCase()}. It is done in ten seconds.
                  <Quiet
                    onClick={() => {
                      setPosts((ps) => [last.post, ...ps]);
                      setLast(null);
                    }}
                  >
                    Undo
                  </Quiet>
                </p>
              ) : null
            }
          />
        ) : (
          <PlainList
            rows={(which === "answer"
              ? [
                  { id: "a", title: "Can I keep the fast while I travel?", under: "In Ask a Priest. No answer yet", value: "3 days" },
                  { id: "b", title: "Which Psalter do you read from?", under: "In Discussion. No answer yet", value: "1 day" },
                ]
              : [
                  { id: "c", title: "Purify 2.0 is here", under: "Pinned, by Purify. 24 replies", value: "14 days" },
                  { id: "d", title: "My first Liturgy", under: "By Grace S. 9 replies", value: "2 days" },
                  { id: "e", title: "A troparion for today", under: "By John N. 3 replies", value: "2 days" },
                ]
            ).map((x) => ({ ...x, onOpen: none }))}
          />
        )}
      </div>
    </div>
  );
}

// ── Money ───────────────────────────────────────────────────────────────

export function MoneyView() {
  const [view, setView] = useState<"overview" | "members" | "costs">("overview");
  return (
    <>
      <div className="mt-5">
        <SubTabs tabs={[["overview", "Overview"], ["members", "Members"], ["costs", "Costs"]]} active={view} onChange={setView} />
      </div>
      <div key={view} className="adm-panel-enter mt-7">
        {view === "overview" ? <MoneyOverview /> : view === "members" ? <Members /> : <Costs />}
      </div>
    </>
  );
}

function MoneyOverview() {
  const [over, setOver] = useState<"month" | "30" | "90" | "year">("month");
  return (
    <div className="lg:grid lg:grid-cols-2 lg:gap-x-14">
      <section>
        <Head title="In the bank" desc="Read a few minutes ago." />
        <Lead value="$1,280.40" line="$34 less than a month ago." />
        <div className="mt-6">
          <Choice label="Over what time" options={[["month", "This month"], ["30", "30 days"], ["90", "90 days"], ["year", "A year"]]} value={over} onChange={setOver} />
          <PlainList
            rows={[
              { id: "in", title: "Came in", under: "Plus $186, the shop $123", value: "$309.00" },
              { id: "out", title: "Went out", under: "Costs $290, goods and card fees $53", value: "$343.10" },
              { id: "kept", title: "Kept", under: "More went out than came in", calls: true, value: "-$34.10" },
            ]}
          />
        </div>
      </section>
      <Part className="lg:!mt-0">
        <Head title="Week by week" desc="What came in." />
        <Columns label="Each week" values={[52, 61, 48, 70, 66, 81, 74, 88]} labels={["2 Nov", "9", "16", "23", "30", "7 Dec", "14", "21"]} say={(n) => `$${n}`} />
        <div className="mt-9">
          <Head title="The newest" action={<Quiet onClick={none}>See them all</Quiet>} />
          <PlainList
            rows={[
              { id: "1", title: "An order", under: "Virgin of Vladimir Icon", value: "$29.99", note: "Today" },
              { id: "2", title: "Plus, a month", under: "Google Play", value: "$6.99", note: "Today" },
              { id: "3", title: "Given back", under: "Orthodox Cross Beanie", value: "-$24.99", note: "Yesterday" },
            ]}
          />
        </div>
      </Part>
      <Part className="lg:col-span-2">
        <PlainList rows={[{ id: "llc", title: "Before the company", under: "What you paid yourself, ready for the accountant", onOpen: none }]} />
      </Part>
    </div>
  );
}

type Stand = "trial" | "paying" | "leaving" | "left";
const MEMBERS: Record<Stand, { title: string; under: string; value: string }[]> = {
  trial: [
    { title: "Grace S.", under: "Google Play", value: "Ends 27 Dec" },
    { title: "Irene P.", under: "App Store", value: "Ends 29 Dec" },
    { title: "Paul K.", under: "Google Play", value: "Ends 2 Jan" },
  ],
  paying: [
    { title: "Elias S.", under: "Pro, by the year", value: "Since Nov" },
    { title: "Sofia M.", under: "Plus, by the month", value: "Since Oct" },
    { title: "Nicholas F.", under: "Plus, by the month", value: "Since Dec" },
  ],
  leaving: [
    { title: "Helen P.", under: "Turned renewal off yesterday", value: "Ends 8 Jan" },
    { title: "John N.", under: "Their card was refused", value: "Ends 30 Dec" },
  ],
  left: [
    { title: "Paul O.", under: "Too expensive right now", value: "20 Dec" },
    { title: "Olga E.", under: "Did not use it", value: "17 Dec" },
  ],
};
const STANDS: { id: Stand; name: string; count: number; line: string }[] = [
  { id: "trial", name: "On a trial", count: 3, line: "They pay when it ends, unless they stop it." },
  { id: "paying", name: "Paying", count: 40, line: "The newest first." },
  { id: "leaving", name: "Leaving", count: 2, line: "Still here until the day they paid for." },
  { id: "left", name: "Left", count: 5, line: "In the last 30 days." },
];

function Members() {
  const [at, setAt] = useState<Stand>("leaving");
  const here = STANDS.find((s) => s.id === at)!;
  return (
    <>
      <Track label="Where members stand" stops={STANDS.map((s) => ({ id: s.id, name: s.name, count: s.count, unit: "members", calls: s.id === "leaving" }))} value={at} onPick={setAt} />
      <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
        <section key={at} className="adm-panel-enter">
          <Head title={here.name} desc={here.line} />
          <PlainList rows={MEMBERS[at].map((m) => ({ id: m.title, ...m, onOpen: none }))} />
        </section>
        <Part className="lg:!mt-0">
          <Head title="Why they leave" desc="From 9 answers to “Would you tell us why?”." />
          <Bars rows={[{ name: "Too expensive", n: 4 }, { name: "Did not use it", n: 3 }, { name: "Something was missing", n: 1 }, { name: "Only trying it", n: 1 }]} />
          <p className="mt-4 text-pretty font-sans text-[13px] leading-[18px]" style={ink3}>
            Nine is few. Read it by the month, not by the week.
          </p>
        </Part>
      </div>
    </>
  );
}

function Costs() {
  const costs = [
    { id: "ai", name: "Claude", what: "The chats that build Purify", each: 180 },
    { id: "web", name: "Render", what: "Runs the website", each: 55 },
    { id: "db", name: "Supabase", what: "Keeps readers' accounts", each: 30 },
    { id: "mail", name: "Resend", what: "Sends the emails", each: 25 },
  ];
  const sum = costs.reduce((n, c) => n + c.each, 0);
  return (
    <>
      <Lead value={`$${sum}`} words="a month" line="Four things. This is what Purify has to earn to pay its own bills." />
      <div className="mt-7">
        <OpenList
          items={costs}
          keyOf={(c) => c.id}
          row={(c) => ({ title: c.name, under: c.what, value: `$${c.each}`, note: "a month" })}
          panel={(c, full) => (
            <>
              {full ? <PanelHead title={c.name} under={c.what} /> : null}
              <Fact name="Each year">${c.each * 12}</Fact>
              <Fact name="Share of the whole">{Math.round((c.each / sum) * 100)}%</Fact>
              <div className="mt-5 flex items-center gap-4">
                <ToolbarButton touch onClick={none}>
                  Change it
                </ToolbarButton>
                <Quiet onClick={none}>Take it off the list</Quiet>
              </div>
            </>
          )}
        />
      </div>
      <div className="mt-6" style={{ borderTop: line, paddingTop: 16 }}>
        <ToolbarButton touch onClick={none}>
          Add a cost
        </ToolbarButton>
      </div>
    </>
  );
}

"use client";

// Subscriptions — the current Plus/Pro picture from the entitlements table.
// Active counts, a tier donut, a source donut, and an estimated run-rate.
// Honest about what is NOT knowable: no churn/cohort history exists.

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { adminJson } from "@/lib/admin/fetchJson";
import { Card, StatCard, ChartFrame, DataTable, Email, Pill, Select, SubTabs } from "../primitives";
import { Donut, SERIES_COLORS } from "../charts";
import { NO_LETTER, type WhyNoLetter } from "@/lib/gifts/noLetter";
import { formatPrice } from "@/lib/shop/format";
import { LocksPanel } from "./LocksPanel";
import { PlusOverTime } from "../subscriptions/PlusOverTime";
import { MemberCounts } from "../subscriptions/MemberCounts";
import { SetToEnd } from "../subscriptions/SetToEnd";

type Subs = {
  activePlus: number;
  activePro: number;
  plusOnly: number;
  supporters: number;
  bySource: Record<string, number>;
  /** Billed. The number that answers "is anyone paying". */
  paidPlus: number;
  /** Admin grants. Access, not revenue. */
  compedPlus: number;
  legacyPlus: number;
  /** Redeemed gifts. Also access, not revenue. */
  giftedPlus: number;
  /** In a free trial now, from the kept RevenueCat events (admin item A2). */
  trialPlus?: number;
  /** False until the kept events can say who is in a trial. */
  trialsKnown?: boolean;
  /** Plus for life, paid once (2.0): not among those billed. */
  lifetimePlus?: number;
  lifetime?: { members: number; founders: number; foundingPlaces: number; foundingLeft: number; cents: number } | null;
  mrrCents: number;
  arrCents: number;
  estimated: boolean;
  /** RevenueCat's counts when it answers. */
  live?: { activeSubscriptions: number; activeTrials: number } | null;
};

const SOURCE_LABELS: Record<string, string> = {
  google: "Google Play",
  apple: "App Store",
  stripe: "Web (Stripe)",
  comp: "Comped",
  gift: "Gifted",
  legacy: "Grandfathered",
  test: "Test purchases",
  unknown: "Unknown",
};

function money(cents: number) {
  return formatPrice(cents, "usd");
}

function SummaryPanel() {
  const [data, setData] = useState<Subs | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    adminJson<Subs>("/api/admin/subscriptions").then((d) => {
      if (!alive) return;
      // Without this the panel sits on "—" for ever with nothing saying why,
      // which reads as still loading. It now also reaches here more often on
      // purpose: subscriptionStats throws instead of returning zeros, so an
      // entitlements outage arrives as a 500 rather than as "Active Plus 0".
      if (!d) {
        setFailed(true);
        return;
      }
      setData(d);
    });
    return () => {
      alive = false;
    };
  }, []);

  const tierSegments = data
    ? [
        { name: "Pro", value: data.activePro, color: SERIES_COLORS[1] },
        { name: "Plus only", value: data.plusOnly, color: SERIES_COLORS[0] },
      ].filter((s) => s.value > 0)
    : [];

  const sourceSegments = data
    ? Object.entries(data.bySource)
        .map(([k, v], i) => ({
          name: SOURCE_LABELS[k] ?? k,
          value: v,
          color: SERIES_COLORS[i % SERIES_COLORS.length],
        }))
        .filter((s) => s.value > 0)
    : [];

  return (
    <div className="space-y-6">
      {failed ? (
        <p className="font-sans text-detail" style={{ color: "var(--adm-critical)" }}>
          The counts did not load; the dashes are missing figures, not zero.
        </p>
      ) : null}
      {/* Paying leads, one line names the rest, and the nine cards are in the
          fold (MemberCounts; step 2 of docs/plans/admin-levels-rework.md).
          Paying + Comped + Gifted + Grandfathered, with the owner's own,
          test purchases and free trials, always equals Active Plus;
          lib/entitlements/__tests__/adminStats.test.ts holds that. */}
      <MemberCounts data={data} />

      <div className="grid gap-6 md:grid-cols-2">
        <ChartFrame
          title="By tier"
          subtitle="Active paid subscribers."
          isEmpty={tierSegments.length === 0}
          empty="No active subscribers."
        >
          <div className="flex justify-center">
            <Donut segments={tierSegments} size={200} label="Subs" />
          </div>
        </ChartFrame>

        <ChartFrame
          title="By source"
          subtitle="Where the subscription was purchased."
          isEmpty={sourceSegments.length === 0}
          empty="No active subscribers."
        >
          <div className="flex justify-center">
            <Donut segments={sourceSegments} size={200} label="Source" />
          </div>
        </ChartFrame>
      </div>

      <Card title={data && !data.estimated ? "Recurring revenue" : "Estimated recurring revenue"}>
        <div className="grid grid-cols-2 gap-4 font-sans">
          <div>
            <p className="text-caption font-medium text-[color:var(--adm-ink-3)]">
              {data && !data.estimated ? "MRR (RevenueCat)" : "MRR (est.)"}
            </p>
            <p className="mt-1 text-title font-bold tabular-nums text-paper">
              {data ? money(data.mrrCents) : "—"}
            </p>
          </div>
          <div>
            <p className="text-caption font-medium text-[color:var(--adm-ink-3)]">
              {data && !data.estimated ? "ARR (MRR × 12)" : "ARR (est.)"}
            </p>
            <p className="mt-1 text-title font-bold tabular-nums text-paper">
              {data ? money(data.arrCents) : "—"}
            </p>
          </div>
        </div>
        <p className="mt-3 font-sans text-eyebrow text-paper/40 leading-relaxed">
          {data && !data.estimated && data.live
            ? `From RevenueCat: ${data.live.activeSubscriptions} paying, ${data.live.activeTrials} in a free trial. The counts above are who has Plus on Purify, trials and test purchases among them, so they can run higher.`
            : data?.trialsKnown
              ? "Estimated: paying members × list monthly price, so an annual plan counts at the monthly price. Comps, gifts, test purchases and free trials are left out. Who joined and who left is under Over time."
              : "Estimated: active subscribers × list monthly price, comped accounts excluded, so a free trial counts as paying and an annual plan at the monthly price. Who joined and who left, and who is in a free trial, come with the Plus events table (Over time)."}
        </p>
      </Card>
    </div>
  );
}

/* ── Members ───────────────────────────────────────────────────────────── */

type Member = {
  userId: string;
  name: string | null;
  email: string | null;
  tier: "Plus" | "Pro";
  source: string;
  comped: boolean;
  nextBilling: string | null;
  startDate: string | null;
  /** Renewal turned off in the store (docs/plans/keep-members.md). */
  setToEnd?: boolean;
  endReason?: string | null;
};

function shortDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const COMP_DURATIONS: [number, string][] = [
  [30, "1 month"],
  [90, "3 months"],
  [180, "6 months"],
  [365, "1 year"],
  [730, "2 years"],
  [3650, "No expiry (~10y)"],
];

const compField =
  "rounded-[var(--adm-radius-sm)] border border-paper/20 bg-night px-3 py-2 font-sans text-detail text-paper focus:border-gold focus:outline-none";
const compLabel =
  "block font-sans text-caption font-medium text-[color:var(--adm-ink-3)]";

/**
 * Send a claimable gift. Unlike the comp grant above, nothing is written to
 * the reader's entitlement here: the row waits until they open Purify and
 * claim it, and the claim EXTENDS whatever time they already have rather than
 * replacing it. An unclaimed gift costs nothing.
 */
function GiftCard() {
  const [email, setEmail] = useState("");
  const [tier, setTier] = useState<"plus" | "pro">("pro");
  const [days, setDays] = useState(90);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  // ReactNode, not string. Both banners name the recipient, and a template
  // literal gives that address no element of its own to carry the streamer
  // mask. The banner also outlives the keystroke that made it: the field is
  // cleared on success and the address stays on screen underneath it.
  const [msg, setMsg] = useState<{ ok: boolean; text: ReactNode } | null>(null);

  // What it does beside the plan they have, when that is not simply more time: said before it is sent, as on a reader's
  // card (./GiftLetterStep.tsx), and in the same words. A changed field asks again.
  const [why, setWhy] = useState<WhyNoLetter | null>(null);
  const change = <T,>(set: (value: T) => void) => (value: T) => {
    setWhy(null);
    set(value);
  };

  async function send(e: FormEvent) {
    e.preventDefault();
    const told = why !== null;
    setBusy(true);
    setMsg(null);
    try {
      if (!told) {
        // Makes no gift and sends no email. A plan that cannot be read stops here.
        const look = await fetch("/api/admin/gifts/letter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), tier, days }),
        });
        const seen = (await look.json()) as { why?: WhyNoLetter | null; error?: string };
        if (!look.ok) {
          setMsg({ ok: false, text: seen.error ?? "Could not send the gift." });
          return;
        }
        // This door sends no email to anyone, so one who turned our emails away is no different here.
        if (seen.why && seen.why !== "turned-away") {
          setWhy(seen.why);
          return;
        }
      }
      const res = await fetch("/api/admin/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          tier,
          days,
          message: message.trim() || null,
        }),
      });
      const d = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && d.ok) {
        setMsg({
          ok: true,
          text: (
            <>
              Gift queued for <Email value={email.trim()} />. It opens the next
              time they use Purify.
            </>
          ),
        });
        setWhy(null);
        setEmail("");
        setMessage("");
      } else {
        setMsg({ ok: false, text: d.error ?? "Could not send the gift." });
      }
    } catch {
      setMsg({ ok: false, text: "Could not send the gift." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      title="Send a gift"
      subtitle="A sealed gift box they claim themselves; the time adds to any they have."
    >
      <form
        onSubmit={send}
        className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end"
      >
        <label className="space-y-1">
          <span className={compLabel}>Account email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => change(setEmail)(e.target.value)}
            placeholder="friend@example.com"
            className={`w-full ${compField}`}
          />
        </label>
        <div className="space-y-1">
          <span className={compLabel}>Plan</span>
          <Select
            ariaLabel="Plan"
            className="w-full sm:w-32"
            value={tier}
            onChange={change(setTier)}
            options={[
              { value: "plus", label: "Plus" },
              { value: "pro", label: "Pro" },
            ]}
          />
        </div>
        <div className="space-y-1">
          <span className={compLabel}>Duration</span>
          <Select
            ariaLabel="Duration"
            className="w-full sm:w-40"
            value={String(days)}
            onChange={(v) => change(setDays)(Number(v))}
            options={COMP_DURATIONS.filter(([d]) => d <= 730).map(([d, l]) => ({ value: String(d), label: l }))}
          />
        </div>
        <button
          type="submit"
          disabled={busy || !email.trim()}
          className="rounded-pill border adm-outline bg-[var(--adm-control)] px-5 py-2 font-sans text-detail font-semibold text-gold-pale disabled:opacity-40 min-h-11 pointer-fine:min-h-0"
        >
          {busy ? "Sending…" : why ? "Send it anyway" : "Send gift"}
        </button>
      </form>
      <label className="mt-3 block space-y-1">
        <span className={compLabel}>Note on the card (optional)</span>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={280}
          placeholder="Thank you for keeping the lamps lit."
          className={`w-full ${compField}`}
        />
      </label>
      {why ? (
        <p role="status" className="mt-3 font-sans text-detail text-[color:var(--adm-ink)]" data-gift-why>
          {NO_LETTER[why]}
        </p>
      ) : null}
      {msg && (
        <p
          className={`mt-3 font-sans text-eyebrow ${
            msg.ok ? "text-[color:var(--adm-good)]" : "text-[color:var(--adm-critical)]"
          }`}
        >
          {msg.text}
        </p>
      )}
    </Card>
  );
}

function MembersPanel() {
  const [members, setMembers] = useState<Member[]>([]);
  const [meta, setMeta] = useState<{ enriched: boolean; revenuecat: boolean } | null>(
    null,
  );
  const [loaded, setLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Comp-grant form.
  const [email, setEmail] = useState("");
  const [tier, setTier] = useState<"plus" | "pro">("plus");
  const [days, setDays] = useState(365);
  const [busy, setBusy] = useState(false);
  // ReactNode, not string. Both banners name the recipient, and a template
  // literal gives that address no element of its own to carry the streamer
  // mask. The banner also outlives the keystroke that made it: the field is
  // cleared on success and the address stays on screen underneath it.
  const [msg, setMsg] = useState<{ ok: boolean; text: ReactNode } | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d = await adminJson<{
          members?: Member[];
          enriched?: boolean;
          revenuecat?: boolean;
        }>("/api/admin/subscriptions/members");
        if (!alive || !d) return;
        setMembers(d.members ?? []);
        setMeta({ enriched: !!d.enriched, revenuecat: !!d.revenuecat });
      } catch {
        /* ignore */
      } finally {
        if (alive) setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  async function grantComp(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/subscriptions/comp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), tier, days }),
      });
      const j = await res.json();
      if (!res.ok) {
        setMsg({ ok: false, text: j.error ?? "Could not grant access." });
      } else {
        setMsg({
          ok: true,
          text: (
            <>
              Granted {j.tier} to{" "}
              {j.name ?? <Email value={j.email} fallback="the account" />} until{" "}
              {new Date(j.until).toLocaleDateString()}.
            </>
          ),
        });
        setEmail("");
        setReloadKey((k) => k + 1);
      }
    } catch {
      setMsg({ ok: false, text: "Could not grant access." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Who is leaving, first: the members to write to this week. */}
      {loaded ? (
        <SetToEnd
          members={members
            .filter((m) => m.setToEnd && !m.comped)
            .map((m) => ({ userId: m.userId, name: m.name, email: m.email, source: m.source, nextBilling: m.nextBilling, endReason: m.endReason ?? null }))}
        />
      ) : null}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Members" value={loaded ? members.length : "—"} accent />
        <StatCard
          label="Pro"
          value={loaded ? members.filter((m) => m.tier === "Pro").length : "—"}
        />
      </div>

      <Card
        title="Grant complimentary access"
        subtitle="For testers and reviewers. Marked as comp, never counted as a sale."
      >
        <form
          onSubmit={grantComp}
          className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end"
        >
          <label className="space-y-1">
            <span className={compLabel}>Account email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tester@example.com"
              className={`w-full ${compField}`}
            />
          </label>
          <div className="space-y-1">
            <span className={compLabel}>Plan</span>
            <Select
              ariaLabel="Plan"
              className="w-full sm:w-32"
              value={tier}
              onChange={setTier}
              options={[
                { value: "plus", label: "Plus" },
                { value: "pro", label: "Pro" },
              ]}
            />
          </div>
          <div className="space-y-1">
            <span className={compLabel}>Duration</span>
            <Select
              ariaLabel="Duration"
              className="w-full sm:w-40"
              value={String(days)}
              onChange={(v) => setDays(Number(v))}
              options={COMP_DURATIONS.map(([d, l]) => ({ value: String(d), label: l }))}
            />
          </div>
          <button
            type="submit"
            disabled={busy || !email.trim()}
            className="rounded-pill border adm-outline bg-[var(--adm-control)] px-5 py-2 font-sans text-detail font-semibold text-[color:var(--adm-good)] disabled:opacity-40 min-h-11 pointer-fine:min-h-0"
          >
            {busy ? "Granting…" : "Grant"}
          </button>
        </form>
        {msg && (
          <p
            className={`mt-3 font-sans text-eyebrow ${
              msg.ok ? "text-[color:var(--adm-good)]" : "text-[color:var(--adm-critical)]"
            }`}
          >
            {msg.text}
          </p>
        )}
        <p className="mt-3 font-sans text-eyebrow text-paper/40 leading-relaxed">
          The account must have signed in once; granting again extends the end date.
        </p>
      </Card>

      <GiftCard />

      {loaded && meta && !meta.revenuecat ? (
        <p className="rounded-[var(--adm-radius-sm)] border border-dashed border-[color-mix(in_oklab,var(--adm-warn),transparent_75%)] bg-[color-mix(in_oklab,var(--adm-warn),transparent_95%)] px-3 py-2 font-sans text-eyebrow text-[color:color-mix(in_oklab,var(--adm-warn),transparent_10%)]">
          Start dates show once REVENUECAT_REST_API_KEY is set; everything else already works.
        </p>
      ) : null}

      <Card
        title="Active subscribers"
        subtitle="No card or financial data is shown, only who is subscribed and when it renews."
      >
        <DataTable<Member>
          rows={members}
          rowKey={(m) => m.userId}
          csvFilename="subscribers.csv"
          empty={loaded ? "No active subscribers." : "Loading…"}
          columns={[
            {
              key: "name",
              label: "Name",
              render: (m) => m.name ?? "—",
              csv: (m) => m.name ?? "",
            },
            {
              key: "email",
              label: "Email",
              render: (m) => <Email value={m.email} />,
              csv: (m) => m.email ?? "",
            },
            {
              key: "tier",
              label: "Tier",
              render: (m) => (
                <Pill tone={m.tier === "Pro" ? "gold" : "emerald"}>{m.tier}</Pill>
              ),
              csv: (m) => m.tier,
            },
            {
              key: "source",
              label: "Source",
              render: (m) => (m.comped ? "Comped" : SOURCE_LABELS[m.source] ?? m.source),
              csv: (m) => m.source,
            },
            {
              key: "start",
              label: "Started",
              render: (m) => shortDate(m.startDate),
              csv: (m) => m.startDate ?? "",
            },
            {
              key: "next",
              label: "Next billing",
              render: (m) => shortDate(m.nextBilling),
              csv: (m) => m.nextBilling ?? "",
            },
          ]}
        />
      </Card>
    </div>
  );
}

/* ── Tab shell ─────────────────────────────────────────────────────────── */

type Panel = "members" | "summary" | "time" | "locks";
const TABS = [
  ["members", "Members"],
  ["summary", "Summary"],
  // 1.9, admin item A2: joined, left and trials that paid, week by week.
  ["time", "Over time"],
  // 1.9: which lock a reader meets, and which leads to a purchase.
  ["locks", "Locks"],
] as const;

export function SubscriptionsTab() {
  const [panel, setPanel] = useState<Panel>("members");
  return (
    <div className="space-y-6">
      <SubTabs tabs={TABS} active={panel} onChange={setPanel} />
      {panel === "members" ? (
        <MembersPanel />
      ) : panel === "locks" ? (
        <LocksPanel />
      ) : panel === "time" ? (
        <PlusOverTime />
      ) : (
        <SummaryPanel />
      )}
    </div>
  );
}

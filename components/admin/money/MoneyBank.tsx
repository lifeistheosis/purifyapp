"use client";

/**
 * The bank on Money's Overview (his word, 2026-12-08: "i want it to show our full balance first. and
 * make a nice redesign for the money section").
 *
 *   BankLead   heads the page: the full balance, every Mercury account under it, and this month's
 *              movement in the bank in one line. Before, the balance was one of four small figures in
 *              a panel at the foot of the page.
 *   BankMonth  lower down: where this month's money went, by kind, and the newest lines, the newest
 *              three first and the rest one tap away (the calm rules, docs/plans/v2.0/admin-calm.md).
 *
 * Read once, by useBank, when the tab opens, and kept ten minutes on the server
 * (lib/owner/mercury.server.ts), so both follow the bank with nothing typed in. Owner only:
 * /api/owner/bank answers 403 to any other admin, and then neither renders. A bank that is not
 * connected or not read is said in words, never shown as $0 (his word, 2026-11-24).
 */

import { useEffect, useState } from "react";

import { SENSITIVE } from "@/lib/admin/streamer";
import type { BankRead } from "@/lib/owner/mercury.server";

import { Figure, Panel, Quiet } from "../daily/parts";

export type BankState =
  | { kind: "reading" }
  | { kind: "hidden" }
  | { kind: "note"; text: string }
  | { kind: "read"; bank: BankRead };

export function useBank(): BankState {
  const [s, setS] = useState<BankState>({ kind: "reading" });
  useEffect(() => {
    let live = true;
    void fetch("/api/owner/bank", { cache: "no-store" })
      .then(async (r) => {
        if (!live) return;
        if (r.status === 403 || r.status === 401)
          return setS({ kind: "hidden" });
        const body = (await r.json().catch(() => null)) as
          | (BankRead & { error?: string })
          | null;
        if (!r.ok || !body || body.error)
          return setS({
            kind: "note",
            text: body?.error ?? "The bank could not be read.",
          });
        setS({ kind: "read", bank: body });
      })
      .catch(
        () =>
          live && setS({ kind: "note", text: "The bank could not be read." })
      );
    return () => {
      live = false;
    };
  }, []);
  return s;
}

const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
/** A change, with its sign: "+$120.00" or "−$45.10" (the minus sign, not a hyphen). */
const signed = (n: number) => (n < 0 ? `−${usd(-n)}` : `+${usd(n)}`);
const monthOf = (now: Date) => now.toISOString().slice(0, 7);

/** The page's head: the full balance first, then each account, then the month in the bank. */
export function BankLead({
  s,
  now = new Date(),
}: {
  s: BankState;
  now?: Date;
}) {
  if (s.kind === "hidden") return null;
  if (s.kind !== "read") {
    return (
      <Panel title="Full balance">
        <Quiet>{s.kind === "reading" ? "Reading the bank." : s.text}</Quiet>
      </Panel>
    );
  }
  const { bank } = s;
  const total = bank.accounts.reduce((t, a) => t + (a.balance ?? 0), 0);
  const m = bank.months[monthOf(now)];
  const read = new Date(bank.at).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <section
      aria-label="Full balance"
      className="grid gap-x-8 rounded-[8px] border px-[18px] pb-2 pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:pb-4"
      style={{ background: "var(--adm-panel)", borderColor: "var(--adm-line)" }}
    >
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <h2
            className="font-sans text-[13px] font-medium"
            style={{ color: "var(--adm-ink)" }}
          >
            Full balance
          </h2>
          <span
            className="font-sans text-[12px]"
            style={{ color: "var(--adm-ink-3)" }}
          >
            Mercury, read at {read}
          </span>
        </div>
        <div className="mb-2 mt-3 flex min-h-[48px] items-center">
          <Figure size={44} lit sensitive>
            {usd(total)}
          </Figure>
        </div>
        <p
          className={"font-sans text-[13px] " + SENSITIVE}
          style={{ color: "var(--adm-ink-2)" }}
        >
          {m
            ? `${signed(m.net)} this month: ${usd(m.in)} in, ${usd(m.out)} out`
            : "No money has moved in the bank this month."}
        </p>
      </div>
      <ul className="mt-3 lg:mt-0" aria-label="The accounts">
        {bank.accounts.map((a, i) => (
          <li
            key={`${a.name}-${i}`}
            className="flex min-h-[44px] items-center gap-3 border-t font-sans text-[13px] lg:first:border-t-0"
            style={{ borderColor: "var(--adm-line)" }}
          >
            <span
              className={"min-w-0 flex-1 truncate " + SENSITIVE}
              style={{ color: "var(--adm-ink-2)" }}
            >
              {a.name}
              {a.kind ? (
                <span style={{ color: "var(--adm-ink-3)" }}>, {a.kind}</span>
              ) : null}
            </span>
            <span
              className={"font-mono text-[13px] " + SENSITIVE}
              style={{ color: "var(--adm-ink)" }}
            >
              {usd(a.balance ?? 0)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Lower down: this month's money in the bank by kind, and the newest lines. */
export function BankMonth({
  s,
  now = new Date(),
}: {
  s: BankState;
  now?: Date;
}) {
  const [all, setAll] = useState(false);
  // The head already says the bank is being read, or why it was not.
  if (s.kind !== "read") return null;
  const { bank } = s;
  const m = bank.months[monthOf(now)];
  // The biggest first, in or out.
  const kinds = m
    ? Object.entries(m.byCategory).sort(
        (a, b) => Math.abs(b[1]) - Math.abs(a[1])
      )
    : [];
  const shown = all ? bank.recent : bank.recent.slice(0, 3);

  return (
    <Panel title="The bank this month" pad="px-4 pt-3.5 pb-2">
      {/* On a computer, by kind and the newest lines side by side; on a phone, one over the other. */}
      <div className="grid gap-x-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <h3
            className="font-sans text-[12px] font-normal"
            style={{ color: "var(--adm-ink-3)" }}
          >
            By kind
          </h3>
          {kinds.length === 0 ? (
            <Quiet>
              No bank lines this month. Store payouts and bills show here once
              they go through Mercury.
            </Quiet>
          ) : (
            <ul className="mt-1" aria-label="By kind">
              {kinds.map(([kind, v]) => (
                <li
                  key={kind}
                  className="flex min-h-[40px] items-center gap-3 border-t font-sans text-[13px]"
                  style={{ borderColor: "var(--adm-line)" }}
                >
                  <span
                    className="min-w-0 flex-1 truncate"
                    style={{ color: "var(--adm-ink-2)" }}
                  >
                    {kind}
                  </span>
                  <span
                    className={"font-mono text-[13px] " + SENSITIVE}
                    style={{ color: "var(--adm-ink)" }}
                  >
                    {signed(v)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {bank.recent.length > 0 ? (
          <div className="min-w-0">
            <h3
              className="mt-4 font-sans text-[12px] font-normal lg:mt-0"
              style={{ color: "var(--adm-ink-3)" }}
            >
              Newest lines
            </h3>
            <ul className="mt-1" aria-label="Newest lines">
              {shown.map((t, i) => (
                <li
                  key={`${t.at}-${i}`}
                  className="flex min-h-[40px] items-center gap-3 border-t font-sans text-[13px]"
                  style={{ borderColor: "var(--adm-line)" }}
                >
                  <span
                    className={"min-w-0 flex-1 truncate " + SENSITIVE}
                    style={{ color: "var(--adm-ink-2)" }}
                  >
                    {t.who}
                    <span style={{ color: "var(--adm-ink-3)" }}>
                      , {t.category}
                    </span>
                  </span>
                  <span
                    className={"font-mono text-[13px] " + SENSITIVE}
                    style={{ color: "var(--adm-ink)" }}
                  >
                    {signed(t.amount)}
                  </span>
                  <span
                    className="w-[58px] shrink-0 text-end text-[12px]"
                    style={{ color: "var(--adm-ink-3)" }}
                  >
                    {t.at
                      ? new Date(t.at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      : "pending"}
                  </span>
                </li>
              ))}
            </ul>
            {bank.recent.length > 3 ? (
              <button
                type="button"
                onClick={() => setAll((v) => !v)}
                className="mt-1 flex min-h-11 w-full items-center border-t font-sans text-[13px]"
                style={{
                  borderColor: "var(--adm-line)",
                  color: "var(--adm-ink-2)",
                }}
              >
                {all
                  ? "Show the newest three"
                  : `Show ${bank.recent.length - 3} more`}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </Panel>
  );
}

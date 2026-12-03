"use client";

/**
 * Before the LLC on made-up payments (app/admin/before-llc-preview): the page as he will use it,
 * drawn from its own component with every payment a sample, held in memory and never stored.
 * Themes as CostsLeadPreview.
 */

import { useEffect } from "react";

import type { Payment } from "@/lib/admin/cashAppCsv";

import { BeforeLlcTab, type BeforeLlcKept } from "../tabs/BeforeLlcTab";

const pay = (id: string, date: string, cents: number, to: string, type: string, note = ""): Payment => ({ id, date, cents, to, type, note });

const SAMPLE: BeforeLlcKept = {
  formedOn: "2025-03-04",
  ownBankOn: "",
  files: ["cash_app_report.csv"],
  payments: [
    // After the LLC was formed, from his own card all the same (his "yes for all", 2026-12-03).
    pay("s11", "2025-04-03", 700, "RENDER.COM", "Cash Card Debit"),
    pay("s10", "2025-03-21", 2000, "ANTHROPIC", "Cash Card Debit"),
    pay("s1", "2025-03-01", 699, "NAMECHEAP", "Cash Card Debit"),
    pay("s2", "2025-02-27", 9900, "APPLE DEVELOPER", "Cash Card Debit"),
    pay("s3", "2025-02-20", 1499, "CANVA", "Cash Card Debit"),
    pay("s4", "2025-02-14", 645, "STARBUCKS", "Cash Card Debit"),
    pay("s5", "2025-02-11", 2000, "Jordan M", "Sent P2P", "lunch"),
    pay("s6", "2025-02-10", 129900, "BEST BUY", "Cash Card Debit", "laptop"),
    pay("s7", "2025-02-03", 700, "RENDER.COM", "Cash Card Debit"),
    pay("s8", "2025-01-03", 700, "RENDER.COM", "Cash Card Debit"),
    pay("s9", "2024-12-03", 700, "RENDER.COM", "Cash Card Debit"),
  ],
  marks: {
    s11: { state: "purify", what: "Hosting and services" },
    s10: { state: "purify", what: "Software and tools" },
    s6: { state: "purify", what: "Equipment" },
    s7: { state: "purify", what: "Hosting and services" },
    s5: { state: "not" },
  },
};

export function BeforeLlcPreview({ theme }: { theme: "dark" | "light" }) {
  useEffect(() => {
    const h = document.documentElement;
    const wear = () => {
      const mode = h.getAttribute("data-reading-mode");
      h.setAttribute("data-adm-theme", mode === null ? theme : mode === "parchment" ? "light" : "dark");
    };
    wear();
    const watch = new MutationObserver(wear);
    watch.observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] });
    return () => watch.disconnect();
  }, [theme]);

  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <main className="mx-auto w-full max-w-[860px] px-4 pb-16 pt-6" data-before-llc-preview>
        <BeforeLlcTab sample={SAMPLE} />
      </main>
    </div>
  );
}

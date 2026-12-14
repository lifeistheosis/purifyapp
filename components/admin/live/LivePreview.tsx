"use client";

import { useEffect, useState } from "react";

import { TrafficLiveTab, TrafficMapTab } from "../tabs/TrafficViews";

/**
 * Traffic's Live on made-up readers, for the drawing he says yes or no to (app/admin/live-preview; his word,
 * 2026-12-13, with three screenshots: "lets revamp this systems design"). The readers are made up, in large cities,
 * never the readers his screenshots showed (the repository is public, and a small town beside what was read could
 * point at someone); their pages are the kind his screenshots showed, with the names the server gives them
 * (lib/admin/pageNames.ts; a page it cannot name has none, and lib/admin/liveWords.ts reads its address). The stats read is answered here, in the browser:
 * nothing is fetched or stored. ?state=stale answers once and then fails, to show what a failing read says;
 * ?state=empty answers that no one is here; ?state=forged gives a reader a page that would open another site.
 * ?tab=map shows the Map view instead, whose Now list is Live's own (his word, 2026-12-14: "merge the live lists");
 * its other reads (the visits by period, who the readers are) are answered as not read, so choose Now.
 */
const MIN = 60_000;

function sample(now: number) {
  const at = (minAgo: number) => new Date(now - minAgo * MIN).toISOString();
  const sessions = [
    {
      id: "chicago",
      city: "Chicago",
      region: "Illinois",
      country: "United States",
      countryCode: "US",
      lat: 41.88,
      lng: -87.63,
      path: "/prayers/personal/morning",
      title: "Your rule · Morning",
      firstSeen: at(3),
      lastSeen: at(0.1),
      trail: [
        { path: "/", at: at(3), title: "The front page" },
        { path: "/prayers", at: at(2.4), title: null },
        { path: "/prayers/personal/morning", at: at(1.6), title: "Your rule · Morning" },
      ],
      from: "Opened the app",
      on: "Android app",
    },
    {
      id: "athens",
      city: "Athens",
      region: "Attica",
      country: "Greece",
      countryCode: "GR",
      lat: 37.98,
      lng: 23.73,
      path: "/saints/victorinus-of-pettau/on-the-creation-of-the-world",
      title: "On the Creation of the World · St. Victorinus of Pettau",
      firstSeen: at(30),
      lastSeen: at(0.3),
      trail: [
        { path: "/saints", at: at(30), title: "Saints" },
        { path: "/saints/victorinus-of-pettau", at: at(28), title: "St. Victorinus of Pettau" },
        { path: "/saints/victorinus-of-pettau/on-the-creation-of-the-world", at: at(25), title: "On the Creation of the World · St. Victorinus of Pettau" },
      ],
      from: "Direct",
      on: "Website, computer",
    },
    {
      id: "toronto",
      city: "Toronto",
      region: "Ontario",
      country: "Canada",
      countryCode: "CA",
      lat: 43.65,
      lng: -79.38,
      path: "/bible/john/3",
      title: "John 3",
      firstSeen: at(31),
      lastSeen: at(0.2),
      trail: [
        { path: "/bible", at: at(31), title: null },
        { path: "/bible/john/1", at: at(30), title: "John 1" },
        { path: "/bible/john/3", at: at(12), title: "John 3" },
      ],
      from: "Google",
      on: "Website, phone",
    },
    {
      id: "melbourne",
      city: "Melbourne",
      region: "Victoria",
      country: "Australia",
      countryCode: "AU",
      lat: -37.81,
      lng: 144.96,
      path: "/",
      title: "The front page",
      firstSeen: at(13),
      lastSeen: at(0.4),
      trail: [{ path: "/", at: at(13), title: "The front page" }],
      from: "Opened the app",
      on: "Android app",
    },
    {
      id: "dallas",
      city: "Dallas",
      region: "Texas",
      country: "United States",
      countryCode: "US",
      lat: 32.78,
      lng: -96.8,
      path: "/",
      title: "The front page",
      firstSeen: at(0.5),
      lastSeen: at(0.1),
      trail: [{ path: "/", at: at(0.5), title: "The front page" }],
      from: "Direct",
      on: "Website, computer",
    },
  ];
  return { liveCount: sessions.length, sessions, today: { visitors: 37, views: 140, signups: 2 } };
}

function install() {
  const w = window as Window & { __livePreview?: boolean };
  if (w.__livePreview) return;
  w.__livePreview = true;
  const real = window.fetch.bind(window);
  const state = new URLSearchParams(window.location.search).get("state");
  let answered = 0;
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, window.location.href);
    if (url.origin === window.location.origin && (url.pathname === "/api/admin/traffic/map" || url.pathname === "/api/admin/audience")) {
      return new Response(JSON.stringify({ error: "Not drawn in the preview." }), { status: 503, headers: { "Content-Type": "application/json" } });
    }
    if (url.origin === window.location.origin && url.pathname === "/api/admin/stats") {
      answered += 1;
      if (state === "stale" && answered > 1) {
        return new Response(JSON.stringify({ error: "The stats could not be read." }), { status: 503, headers: { "Content-Type": "application/json" } });
      }
      const full = state === "empty" ? { liveCount: 0, sessions: [], today: { visitors: 37, views: 140, signups: 2 } } : sample(Date.now());
      // `?part=live` is answered as the route answers it: who is here, without the day's figures.
      const body = url.searchParams.get("part") === "live" ? { liveCount: full.liveCount, sessions: full.sessions, generatedAt: new Date().toISOString() } : full;
      // ?state=forged: a page the tracker took that would open another site, to show it stays words on the card.
      if (state === "forged") {
        const dallas = body.sessions.find((r) => r.id === "dallas");
        if (dallas?.trail) dallas.trail.unshift({ path: "/\\evil.example", at: dallas.trail[0]!.at, title: null as unknown as string });
      }
      return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return real(input, init);
  };
}

export function LivePreview({ tab = "live" }: { tab?: "live" | "map" }) {
  useState(() => {
    if (typeof window !== "undefined") install();
    return true;
  });

  // The admin's palette follows the reading mode checkMock sets, as the other previews do.
  useEffect(() => {
    const h = document.documentElement;
    const wear = () => {
      const mode = h.getAttribute("data-reading-mode");
      h.setAttribute("data-adm-theme", mode === null ? "dark" : mode === "parchment" ? "light" : "dark");
    };
    wear();
    const watch = new MutationObserver(wear);
    watch.observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] });
    return () => watch.disconnect();
  }, []);

  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <main className="mx-auto w-full max-w-[1180px] px-4 pb-16 pt-6 font-sans" data-live-preview>
        <h1 className="font-sans text-[20px] font-[650] leading-tight tracking-[-0.015em]" style={{ color: "var(--adm-ink)" }}>
          {tab === "map" ? "Map" : "Live"}
        </h1>
        <p className="mb-5 mt-1 font-sans text-[13.5px]" style={{ color: "var(--adm-ink-3)" }}>
          {tab === "map" ? "Where readers are, by country and by region." : "Who is on the site now, and what they are reading."}
        </p>
        {tab === "map" ? <TrafficMapTab /> : <TrafficLiveTab />}
      </main>
    </div>
  );
}

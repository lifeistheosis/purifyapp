"use client";

/**
 * Releases on made-up marks (app/admin/releases-preview): the page as he will use it, inside the real
 * admin shell, drawn from its own component. The release's words are the real drop file's; what is
 * true this minute (the days planned, the marks, the stores, the notes, the update prompts) is a sample
 * held in memory, answered by a stand-in for the admin's own routes so every tap works, and every write
 * kept in the browser: nothing is sent or stored (lib/admin/releasesPreview.ts says how, and its test
 * holds it).
 */

import { useState } from "react";

import { previewRoutes, type ReleasesSample } from "@/lib/admin/releasesPreview";

import { AdminShell } from "../AdminShell";

/** The stand-in: the site's own routes are answered from the sample, any other address goes out. */
function install(sample: ReleasesSample) {
  if (typeof window === "undefined") return;
  const w = window as Window & { __releasesPreview?: boolean };
  if (w.__releasesPreview) return;
  w.__releasesPreview = true;
  const routes = previewRoutes(sample);
  const real = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, window.location.href);
    const method = init?.method ?? (input instanceof Request ? input.method : "GET");
    let body: Record<string, unknown> = {};
    if (typeof init?.body === "string") {
      try {
        body = JSON.parse(init.body) as Record<string, unknown>;
      } catch {
        body = {};
      }
    }
    const here = url.origin === window.location.origin ? routes(url.pathname, method, body) : undefined;
    if (here === undefined) return real(input, init);
    return new Response(JSON.stringify(here.said), { status: here.status, headers: { "Content-Type": "application/json" } });
  };
}

export function ReleasesPreview({ sample }: { sample: ReleasesSample }) {
  useState(() => {
    install(sample);
    return true;
  });
  return <AdminShell adminEmail="dev@localhost" isOwner />;
}

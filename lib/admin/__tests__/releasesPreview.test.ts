import { describe, expect, it } from "vitest";

import { PREVIEW_REFUSAL, previewRoutes, type ReleasesSample } from "../releasesPreview";
import type { Plan } from "@/lib/drop/live";

// The Releases preview (app/admin/releases-preview) holds real send buttons, and an admin may open it on
// the live site. Nothing it does may leave the browser: every write is refused there, or kept in the
// sample. First written when the preview answered a notification's send with a stand-in but let the
// release email's Send, its test, the email run and a note proposal's accept go to the server.

const sample: ReleasesSample = { findings: [], counts: {}, whole: "", notes: [], board: [] };

type Answer = { status: number; said: { plan: Plan } };

describe("the Releases preview sends and stores nothing", () => {
  // The buttons on the page that send or store, by the route each calls, and any other write.
  const writes: [string, string][] = [
    ["POST", "/api/admin/email/campaign"], // the release email's Send
    ["POST", "/api/admin/email/campaign/test"], // its test, to his own address
    ["POST", "/api/admin/email/lifecycle"], // the email run
    ["POST", "/api/admin/email/terms"], // the terms email
    ["POST", "/api/admin/patch-notes/actions"], // a note proposal's accept
    ["POST", "/api/admin/patch-notes"],
    ["POST", "/api/admin/push/send"], // the notification
    ["POST", "/api/admin/push/preview"],
    ["POST", "/api/admin/app-release"],
    ["post", "/api/admin/email/campaign"],
    ["DELETE", "/api/admin/orders/1"], // and a write from any other tab in the shell
    ["PATCH", "/api/shop/anything"],
    ["PUT", "/api/admin/drop/anything"],
  ];

  it.each(writes)("%s %s is refused in the browser", (method, path) => {
    expect(previewRoutes(sample)(path, method, {})).toEqual(PREVIEW_REFUSAL);
  });

  it("a tick, a day and a store go into the sample, and untick, clear and undo take them out", () => {
    const routes = previewRoutes(sample);
    const post = (body: Record<string, unknown>) => routes("/api/admin/drop", "POST", body) as Answer;

    expect(post({ action: "mark", piece: "play", done: true }).said.plan.done.play).toBeDefined();
    expect(post({ action: "mark", piece: "play", done: false }).said.plan.done.play).toBeUndefined();
    expect(post({ action: "plan", moment: "web", dueOn: "2026-12-10" }).said.plan.moments.web).toBe("2026-12-10");
    expect(post({ action: "plan", moment: "web", dueOn: null }).said.plan.moments.web).toBeUndefined();
    expect(post({ action: "served", store: "android", done: true }).said.plan.stores.android).toBeDefined();
    expect(post({ action: "served", store: "android", done: false }).said.plan.stores.android).toBeUndefined();
  });

  it("each preview starts from the made-up marks", () => {
    previewRoutes(sample)("/api/admin/drop", "POST", { action: "mark", piece: "play", done: true });
    const fresh = previewRoutes(sample)("/api/admin/drop", "GET", {}) as Answer;
    expect(fresh.said.plan.done.play).toBeUndefined();
    expect(fresh.said.plan.done["step-pull-notes"]).toBeDefined();
  });

  it("reads of the release's own routes come from the sample; other reads go out", () => {
    const routes = previewRoutes(sample);
    for (const path of ["/api/admin/drop", "/api/admin/patch-notes", "/api/admin/push/send", "/api/admin/email/jobs", "/api/admin/app-release"]) {
      expect(routes(path, "GET", {})?.status).toBe(200);
    }
    expect(routes("/api/admin/email/campaign", "GET", {})).toBeUndefined();
    expect(routes("/api/admin/overview", "GET", {})).toBeUndefined();
  });
});

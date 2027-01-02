"use client";

// What the screens ask of the campaign routes (1.9, the rework). Every call
// goes through apiFetch, so the apps reach the live website with the reader's
// token and the website uses its own session.
//
// A closed build asks nothing: each call answers "closed" before any request
// is made (./flags.ts). Failure is kept apart from emptiness, as in
// lib/community/client.ts: a reader offline in a church is not told that
// nobody has asked for prayers.
//
// July's client stood here (prayed today, the streak, the groups inside a
// campaign, the picture stored as uploaded). Its routes are retired and it
// went with the pages that called it.

import { apiFetch } from "@/lib/api/client";
import type { PrayPlace } from "@/lib/prayers/commemoration";
import { shrink } from "@/lib/trapeza/upload";

import type { CampaignState } from "./carried";
import { campaignsInBuild } from "./flags";
import type {
  CampaignKind,
  CampaignModAction,
  CampaignPictures,
  CampaignThread,
  Closing,
  ConsentKind,
  ForWhom,
  ManySpan,
  NoteKind,
  PictureReportReason,
  PrayerRef,
  PublicCampaign,
  ReportReason,
} from "./model";
import { nineCount, type NineCount } from "./nine";
import { campaignPartNow } from "./useCampaignsOpen";

const JSON_POST = { method: "POST", headers: { "content-type": "application/json" } } as const;

async function body(res: Response): Promise<Record<string, unknown>> {
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export type BoardResult = { state: "closed" } | { state: "ok"; campaigns: PublicCampaign[]; nine?: NineCount } | { state: "error" };

/** The board, "Newly asked". */
export async function fetchBoard(): Promise<BoardResult> {
  if (!campaignsInBuild()) return { state: "closed" };
  try {
    const res = await apiFetch("/api/campaigns");
    if (res.status === 404) return { state: "closed" };
    if (!res.ok) return { state: "error" };
    const said = await body(res);
    return { state: "ok", campaigns: (said.campaigns as PublicCampaign[] | undefined) ?? [], nine: nineCount(said.nine) };
  } catch {
    return { state: "error" };
  }
}

/** One of the reader's circles, as the choice "Who can see it" shows it. */
export type CircleChoice = { id: string; name: string; kind: string };

export type CirclesResult = {
  circles: CircleChoice[];
  campaigns: PublicCampaign[];
  /** It could not be read, which says nothing of what is in them. */
  failed?: true;
};

const NO_CIRCLES: CirclesResult = { circles: [], campaigns: [] };

/**
 * The reader's circles, and the campaigns running in them
 * (app/api/campaigns/circles). Nothing for a reader who is signed out, is in
 * no circle, or when it cannot be read: the choice and the list are then
 * simply not drawn, and a campaign is for everyone in Community as before.
 */
export async function fetchCircles(): Promise<CirclesResult> {
  if (!campaignsInBuild()) return NO_CIRCLES;
  try {
    const res = await apiFetch("/api/campaigns/circles", { cache: "no-store" });
    if (!res.ok) return res.status === 404 ? NO_CIRCLES : { ...NO_CIRCLES, failed: true };
    const json = await body(res);
    const circles = (Array.isArray(json.circles) ? json.circles : []).filter(
      (c): c is CircleChoice => typeof (c as CircleChoice)?.id === "string" && typeof (c as CircleChoice)?.name === "string" && (c as CircleChoice).name.length > 0,
    );
    return { circles, campaigns: Array.isArray(json.campaigns) ? (json.campaigns as PublicCampaign[]) : [] };
  } catch {
    return { ...NO_CIRCLES, failed: true };
  }
}

export type OneResult = { state: "ok"; campaign: PublicCampaign } | { state: "missing" } | { state: "error" };

/** One campaign, for its page. A closed feature and a missing campaign read alike: there is nothing to open. */
export async function fetchCampaign(id: string): Promise<OneResult> {
  if (!campaignsInBuild()) return { state: "missing" };
  try {
    const res = await apiFetch(`/api/campaigns/${encodeURIComponent(id)}`);
    if (res.status === 404) return { state: "missing" };
    if (!res.ok) return { state: "error" };
    const campaign = (await body(res)).campaign as PublicCampaign | undefined;
    return campaign ? { state: "ok", campaign } : { state: "missing" };
  } catch {
    return { state: "error" };
  }
}

/** A reader's campaigns as their profile shows them. Empty for anything that is not a list: closed, not there, or unread. */
export async function fetchByCreator(handle: string): Promise<PublicCampaign[]> {
  if (!campaignsInBuild() || !handle) return [];
  try {
    const res = await apiFetch(`/api/campaigns/by?handle=${encodeURIComponent(handle)}`);
    if (!res.ok) return [];
    const list = (await body(res)).campaigns;
    return Array.isArray(list) ? (list as PublicCampaign[]) : [];
  } catch {
    return [];
  }
}

export type StartInput = {
  forWhom: ForWhom;
  kind: CampaignKind;
  title: string;
  name: string;
  words: string | null;
  days: number;
  /** The reader's own calendar day. */
  startsOn: string;
  prayer: PrayerRef | null;
  consent: ConsentKind;
  blessing: true;
  rules: true;
  /** "I agree to the Terms of Service", ticked. */
  termsAccepted: true;
  confirmFiltered?: boolean;
  /** Kept to this circle of the reader's own, or null for everyone in Community. */
  circleId?: string | null;
  /** Where it is, if its creator says: a country of the app's list, and a town or region as typed. */
  place?: { country: string; town: string | null } | null;
};

export type StartResult =
  | { ok: true; id: string }
  | { ok: false; status: number; code: string | null; error: string | null; limit: number | null; preview: { title: string | null; name: string | null; words: string | null } | null };

export async function startCampaign(input: StartInput): Promise<StartResult> {
  if (!campaignsInBuild()) return { ok: false, status: 404, code: null, error: null, limit: null, preview: null };
  try {
    const res = await apiFetch("/api/campaigns", { ...JSON_POST, body: JSON.stringify(input) });
    const json = await body(res);
    if (res.ok && typeof json.id === "string") return { ok: true, id: json.id };
    return {
      ok: false,
      status: res.status,
      code: typeof json.code === "string" ? json.code : null,
      error: typeof json.error === "string" ? json.error : null,
      limit: typeof json.limit === "number" ? json.limit : null,
      preview: (json.preview as { title: string | null; name: string | null; words: string | null } | undefined) ?? null,
    };
  } catch {
    return { ok: false, status: 0, code: null, error: null, limit: null, preview: null };
  }
}

export type MineResult =
  | { state: "closed" }
  | { state: "error" }
  | { state: "ok"; signedIn: boolean; started: PublicCampaign[]; carried: { campaign: PublicCampaign; places: string[]; until_on: string | null }[] };

/** The reader's own: what they started, and what their account carries. */
export async function fetchMine(): Promise<MineResult> {
  if (!campaignsInBuild()) return { state: "closed" };
  try {
    const res = await apiFetch("/api/campaigns/mine");
    if (res.status === 404) return { state: "closed" };
    if (!res.ok) return { state: "error" };
    const json = await body(res);
    return {
      state: "ok",
      signedIn: json.signedIn === true,
      started: (json.started as PublicCampaign[] | undefined) ?? [],
      carried: (json.carried as { campaign: PublicCampaign; places: string[]; until_on: string | null }[] | undefined) ?? [],
    };
  } catch {
    return { state: "error" };
  }
}

/**
 * Keep a signed-in reader's choice with their account, so it follows them to
 * another device. Best effort, and silent: the campaign is carried on this
 * device whether or not this lands, and a reader who is not signed in is
 * simply told nothing (the route answers 401).
 */
export async function keepJoin(id: string, places: readonly PrayPlace[], until: string | null): Promise<void> {
  if (!campaignsInBuild()) return;
  try {
    await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/join`, { ...JSON_POST, body: JSON.stringify({ places, until }) });
  } catch {
    // Offline: the device's own list is the one that is prayed from.
  }
}

/** A reader who carries a campaign asks to be told of its updates, or stops. True when the account kept it. */
export async function setTellMe(id: string, tellMe: boolean): Promise<boolean> {
  if (!campaignsInBuild()) return false;
  try {
    const res = await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/join`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ tellMe }) });
    return res.ok;
  } catch {
    return false;
  }
}

/** And take it off the account when the reader takes it out. Best effort, as above. */
export async function dropJoin(id: string): Promise<void> {
  if (!campaignsInBuild()) return;
  try {
    await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/join`, { method: "DELETE" });
  } catch {
    // Offline.
  }
}

export type Sent = { ok: true } | { ok: false; status: number; error: string | null };

/** What a closed build answers, having asked nobody: the same as the server's own 404. */
const CLOSED: Sent = { ok: false, status: 404, error: null };

async function sent(res: Response): Promise<Sent> {
  if (res.ok) return { ok: true };
  const json = await body(res);
  return { ok: false, status: res.status, error: typeof json.error === "string" ? json.error : null };
}

export async function reportCampaign(id: string, reason: ReportReason, words: string | null): Promise<Sent> {
  if (!campaignsInBuild()) return CLOSED;
  try {
    return await sent(await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/report`, { ...JSON_POST, body: JSON.stringify({ reason, words }) }));
  } catch {
    return { ok: false, status: 0, error: null };
  }
}

export type ChangeResult = { ok: true; waiting?: boolean } | { ok: false; status: number; code: string | null };

/**
 * Its creator changes its picture and what it asks prayers for, at any time
 * (2.0); its title and who it prays for stay as they were started.
 */
export async function changeCampaignWords(
  id: string,
  input: { title?: string; name?: string; words?: string | null; banner?: string | null; confirmFiltered?: boolean },
): Promise<ChangeResult> {
  if (!campaignsInBuild()) return { ok: false, status: 404, code: null };
  try {
    const res = await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/words`, { ...JSON_POST, body: JSON.stringify(input) });
    const json = await body(res);
    // Still waiting for its first read: the moderator reads it as it now is. Read already: it shows now.
    if (res.ok) return { ok: true, waiting: json.waiting === true };
    return { ok: false, status: res.status, code: typeof json.code === "string" ? json.code : null };
  } catch {
    return { ok: false, status: 0, code: null };
  }
}

/** The creator closes it early, with one of the two closings. */
export async function closeCampaign(id: string, status: Closing): Promise<Sent> {
  if (!campaignsInBuild()) return CLOSED;
  try {
    return await sent(
      await apiFetch(`/api/campaigns/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status }) }),
    );
  } catch {
    return { ok: false, status: 0, error: null };
  }
}

/** The creator keeps a campaign for the reposed after its last day, or stops keeping it. */
export async function keepCampaign(id: string, keep: boolean): Promise<Sent> {
  if (!campaignsInBuild()) return CLOSED;
  try {
    return await sent(
      await apiFetch(`/api/campaigns/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ keepAfterEnd: keep }) }),
    );
  } catch {
    return { ok: false, status: 0, error: null };
  }
}

/** The creator takes it down for good. */
export async function takeDownCampaign(id: string): Promise<Sent> {
  if (!campaignsInBuild()) return CLOSED;
  try {
    return await sent(await apiFetch(`/api/campaigns/${encodeURIComponent(id)}`, { method: "DELETE" }));
  } catch {
    return { ok: false, status: 0, error: null };
  }
}

// ── "Prayed by many" ────────────────────────────────────────────────────────

/**
 * The board's second list, over a span. Asked only by a screen the server
 * has told this part is on (./useCampaignsOpen.ts, useCampaignPart): a
 * build never asks for it on its own belief. Off, closed and empty read
 * alike here, since each means there is no list to draw.
 */
export async function fetchMany(span: ManySpan): Promise<PublicCampaign[]> {
  if (!campaignsInBuild()) return [];
  try {
    const res = await apiFetch(`/api/campaigns/many?span=${encodeURIComponent(span)}`);
    if (!res.ok) return [];
    return ((await body(res)).campaigns as PublicCampaign[] | undefined) ?? [];
  } catch {
    return [];
  }
}

/** The creator keeps a campaign out of "Prayed by many", or lets it stand there. */
export async function setListed(id: string, listed: boolean): Promise<Sent> {
  if (!campaignsInBuild()) return CLOSED;
  try {
    return await sent(
      await apiFetch(`/api/campaigns/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ listed }) }),
    );
  } catch {
    return { ok: false, status: 0, error: null };
  }
}

// ── Updates and comments ────────────────────────────────────────────────────

/** The creator opens comments, or closes them: those already written stay. */
export async function setCommentsOpen(id: string, open: boolean): Promise<Sent> {
  if (!campaignsInBuild()) return CLOSED;
  try {
    return await sent(
      await apiFetch(`/api/campaigns/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ commentsOpen: open }) }),
    );
  } catch {
    return { ok: false, status: 0, error: null };
  }
}

export type ThreadResult = { state: "ok"; thread: CampaignThread } | { state: "missing" } | { state: "error" };

/** A campaign's updates and comments. */
export async function fetchThread(id: string): Promise<ThreadResult> {
  if (!campaignsInBuild()) return { state: "missing" };
  try {
    const res = await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/thread`);
    if (res.status === 404) return { state: "missing" };
    if (!res.ok) return { state: "error" };
    const json = (await body(res)) as Partial<CampaignThread>;
    return {
      state: "ok",
      thread: {
        updates: json.updates ?? [],
        comments: json.comments ?? [],
        commentsOpen: json.commentsOpen !== false,
        signedIn: json.signedIn === true,
        canUpdate: json.canUpdate === true,
        canComment: json.canComment === true,
        // Whether this reader asked to be told of its updates: there only
        // when the server said so, as a plain yes or no (lib/campaigns/
        // thread.ts). Absent, the Updates door offers no line to tick.
        ...(typeof json.tellMe === "boolean" ? { tellMe: json.tellMe } : {}),
      },
    };
  } catch {
    return { state: "error" };
  }
}

/**
 * What writing an update or a comment came to. `held` is a note that waits
 * for a moderator; `filtered` asks the writer first, with the words as they
 * would be shown; the rest are refusals the screen says in its own words.
 */
export type NoteResult =
  | { ok: true; id: string; held: boolean; safety: boolean }
  | { ok: false; status: number; code: string | null; error: string | null; preview: string | null };

export async function writeNote(id: string, kind: NoteKind, text: string, confirmFiltered = false): Promise<NoteResult> {
  if (!campaignsInBuild()) return { ok: false, status: 404, code: null, error: null, preview: null };
  try {
    const res = await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/thread`, { ...JSON_POST, body: JSON.stringify({ kind, body: text, ...(confirmFiltered ? { confirmFiltered: true } : {}) }) });
    const json = await body(res);
    if (res.ok && typeof json.id === "string") return { ok: true, id: json.id, held: json.held === true, safety: json.safety === true };
    const preview = (json.preview as { body?: string | null } | undefined)?.body;
    return {
      ok: false,
      status: res.status,
      code: typeof json.code === "string" ? json.code : null,
      error: typeof json.error === "string" ? json.error : null,
      preview: typeof preview === "string" ? preview : null,
    };
  } catch {
    return { ok: false, status: 0, code: null, error: null, preview: null };
  }
}

/** Take a note off: one's own, or a comment on one's own campaign. */
export async function removeNote(id: string, noteId: string): Promise<Sent> {
  if (!campaignsInBuild()) return CLOSED;
  try {
    return await sent(await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/thread?note=${encodeURIComponent(noteId)}`, { method: "DELETE" }));
  } catch {
    return { ok: false, status: 0, error: null };
  }
}

// ── Pictures ────────────────────────────────────────────────────────────────
//
// Switched off on the server since they were built (lib/campaigns/parts.ts).
// Every call here asks nothing until the server has told this device the
// part is on (./useCampaignsOpen.ts): a build never asks on its own belief.

const picturesOff = () => !campaignsInBuild() || !campaignPartNow("pictures");

export type PicturesResult = { state: "ok"; pictures: CampaignPictures } | { state: "none" } | { state: "error" };

/** A campaign's pictures: the ones a moderator has cleared, and for its creator their own that wait. */
export async function fetchPictures(id: string): Promise<PicturesResult> {
  if (picturesOff()) return { state: "none" };
  try {
    const res = await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/pictures`);
    if (res.status === 404) return { state: "none" };
    if (!res.ok) return { state: "error" };
    const json = (await body(res)) as Partial<CampaignPictures>;
    return { state: "ok", pictures: { pictures: json.pictures ?? [], limit: typeof json.limit === "number" ? json.limit : null, canAdd: json.canAdd === true } };
  } catch {
    return { state: "error" };
  }
}

/** What adding a picture came to. */
export type PictureAdded = { ok: true; id: string } | { ok: false; status: number; code: string | null };

/**
 * Its creator adds one picture. `said` is the two lines ticked on the sheet:
 * each is sent as a yes only when it was ticked, and the server refuses
 * without both. The photo is drawn again on the device first, which saves the
 * reader's data; the server makes it again whatever it is sent.
 */
export async function addPicture(id: string, file: File, said: { adult: boolean; consent: boolean; alt: string }): Promise<PictureAdded> {
  if (picturesOff()) return { ok: false, status: 404, code: null };
  try {
    const blob = await shrink(file);
    const form = new FormData();
    form.append("file", blob, blob === file ? file.name : "photo.jpg");
    if (said.adult) form.append("adult", "yes");
    if (said.consent) form.append("consent", "yes");
    if (said.alt.trim()) form.append("alt", said.alt.trim());
    const res = await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/pictures`, { method: "POST", body: form });
    const json = await body(res);
    if (res.ok && typeof json.id === "string") return { ok: true, id: json.id };
    return { ok: false, status: res.status, code: typeof json.code === "string" ? json.code : null };
  } catch {
    return { ok: false, status: 0, code: null };
  }
}

/** Its creator removes one of their pictures: from the page and from the servers at once. */
export async function removePicture(id: string, pictureId: string): Promise<Sent> {
  if (picturesOff()) return CLOSED;
  try {
    return await sent(await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/pictures?picture=${encodeURIComponent(pictureId)}`, { method: "DELETE" }));
  } catch {
    return { ok: false, status: 0, error: null };
  }
}

/** A reader reports one picture, from its viewer. */
export async function reportPicture(id: string, pictureId: string, reason: PictureReportReason, words: string | null): Promise<Sent> {
  if (picturesOff()) return CLOSED;
  try {
    return await sent(await apiFetch(`/api/campaigns/${encodeURIComponent(id)}/report`, { ...JSON_POST, body: JSON.stringify({ reason, words, picture: pictureId }) }));
  } catch {
    return { ok: false, status: 0, error: null };
  }
}

/** Where the campaigns this device carries stand, or null when that could not be asked. */
export async function fetchStates(ids: readonly string[]): Promise<Record<string, CampaignState> | null> {
  if (!campaignsInBuild() || ids.length === 0) return null;
  try {
    const res = await apiFetch("/api/campaigns/state", { ...JSON_POST, body: JSON.stringify({ ids: ids.slice(0, 24) }) });
    if (!res.ok) return null;
    return ((await body(res)).states as Record<string, CampaignState> | undefined) ?? null;
  } catch {
    return null;
  }
}

/**
 * One decision of a moderator on a campaign (lib/campaigns/model.ts,
 * CAMPAIGN_MOD_ACTIONS), sent where every moderation action goes
 * (app/api/community/moderation), which asks who the moderator is as it does
 * for a post. `id` is the campaign's, or the report's for a dismissal.
 */
export async function moderateCampaign(action: CampaignModAction, id: string, reason?: string | null): Promise<Sent> {
  if (!campaignsInBuild()) return CLOSED;
  try {
    return await sent(await apiFetch("/api/community/moderation", { ...JSON_POST, body: JSON.stringify({ action, id, reason: reason ?? null }) }));
  } catch {
    return { ok: false, status: 0, error: null };
  }
}

import { browserOf } from "@/lib/admin/rollups";
import { screenOf } from "@/lib/analytics/screens";

/**
 * What is kept of a browser's report about the site's policy (app/api/csp-report/route.ts): the kind of page, as the
 * site's own counting names it (lib/analytics/screens.ts), what the policy did not allow, and the browser's family.
 * No address of a page, no page before it, and nothing that stands for a reader.
 */

export type PolicyReport = {
  "document-uri"?: string;
  "violated-directive"?: string;
  "effective-directive"?: string;
  "blocked-uri"?: string;
  "source-file"?: string;
  "line-number"?: number;
  "column-number"?: number;
  disposition?: string;
};

export type PolicyRow = {
  document_uri: string;
  blocked_uri: string | null;
  violated_directive: string | null;
  effective_directive: string | null;
  source_file: string | null;
  line_number: number | null;
  column_number: number | null;
  disposition: string | null;
  user_agent: string;
};

function parsed(address: string | undefined): URL | null {
  try {
    return address ? new URL(address) : null;
  } catch {
    return null;
  }
}

/** What was not allowed, or the file that asked for it: a word as it stands ("inline", "eval"), one of the site's own
 *  files by its path, one of its pages by its kind, another site by its name, and anything else by its scheme. */
function named(address: string | undefined, own: (url: URL) => boolean): string | null {
  if (!address) return null;
  const url = parsed(address);
  if (!url) return /^[a-z-]{1,30}$/.test(address) ? address : null;
  if (url.protocol !== "https:" && url.protocol !== "http:") return url.protocol;
  if (!own(url)) return url.origin;
  return url.pathname.startsWith("/_next/static/") ? url.pathname : screenOf(url.pathname);
}

/** A directive's name, without what it allows. */
const directive = (said: string | undefined) => /^[a-z-]{1,40}/.exec(said ?? "")?.[0] ?? null;

/** The row to keep, or null for a report about a page that is not ours. */
export function policyRow(report: PolicyReport, userAgent: string | null, hosts: readonly (string | null)[]): PolicyRow | null {
  const own = (url: URL) => /^https?:$/.test(url.protocol) && hosts.includes(url.host);
  const page = parsed(report["document-uri"]);
  if (!page || !own(page)) return null;
  return {
    document_uri: screenOf(page.pathname),
    blocked_uri: named(report["blocked-uri"], own),
    violated_directive: directive(report["violated-directive"]),
    effective_directive: directive(report["effective-directive"]),
    source_file: named(report["source-file"], own),
    line_number: report["line-number"] ?? null,
    column_number: report["column-number"] ?? null,
    disposition: /^(enforce|report)$/.exec(report.disposition ?? "")?.[0] ?? null,
    user_agent: browserOf(userAgent),
  };
}

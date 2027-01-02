/** A request's own page, at the address that works in the apps: a query, since an export has no page for each id. */
export function campaignHref(id: string): string {
  return `/campaigns/detail?id=${encodeURIComponent(id)}`;
}

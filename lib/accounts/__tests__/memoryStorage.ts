// A Storage held in memory for the account switcher's tests, in insertion order as a browser's is,
// with an optional size limit (keys and values counted in characters) to stand for a full one.

export class MemoryStorage {
  private map = new Map<string, string>();

  constructor(
    init: Record<string, string> = {},
    private quota = Number.POSITIVE_INFINITY,
  ) {
    for (const [k, v] of Object.entries(init)) this.map.set(k, v);
  }

  get length(): number {
    return this.map.size;
  }

  key(i: number): string | null {
    return [...this.map.keys()][i] ?? null;
  }

  getItem(k: string): string | null {
    return this.map.has(k) ? (this.map.get(k) as string) : null;
  }

  setItem(k: string, v: string): void {
    let used = k.length + String(v).length;
    for (const [a, b] of this.map) if (a !== k) used += a.length + b.length;
    if (used > this.quota) {
      const e = new Error("The quota has been exceeded.");
      e.name = "QuotaExceededError";
      throw e;
    }
    this.map.set(k, String(v));
  }

  removeItem(k: string): void {
    this.map.delete(k);
  }

  clear(): void {
    this.map.clear();
  }

  /** Everything held, as a plain object. */
  dump(): Record<string, string> {
    return Object.fromEntries(this.map);
  }

  /** As the Storage the code under test takes. */
  get asStorage(): Storage {
    return this as unknown as Storage;
  }
}

/** A sign-in as the apps' store holds it: `{name, value}[]`, the session as plain JSON. */
export function nativeStoreFor(id: string, refresh = `r-${id}`): { name: string; value: string }[] {
  return [
    {
      name: "sb-placeholder-auth-token",
      value: JSON.stringify({ access_token: `a-${id}`, refresh_token: refresh, user: { id, email: `${id}@example.com` } }),
    },
  ];
}

/** A sign-in as the website's cookies hold it: `base64-` and base64url, in two chunks. */
export function cookieFor(id: string): string {
  const json = JSON.stringify({ access_token: `a-${id}`, refresh_token: `r-${id}`, user: { id, user_metadata: { display_name: "Мария" } } });
  const b64 = Buffer.from(json, "utf8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const value = `base64-${b64}`;
  const half = Math.floor(value.length / 2);
  return [
    "purify_locale=en",
    `sb-placeholder-auth-token.0=${encodeURIComponent(value.slice(0, half))}`,
    `sb-placeholder-auth-token.1=${encodeURIComponent(value.slice(half))}`,
  ].join("; ");
}

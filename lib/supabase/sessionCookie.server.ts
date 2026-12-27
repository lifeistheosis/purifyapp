import "server-only";

import { cookies } from "next/headers";

import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

/**
 * Whether this browser carries a session at all, by its cookie's name alone. It opens nothing and proves nothing: a page
 * asks it only to draw the right reader's rows in its first HTML, so that none of them comes or goes as the page wakes.
 * The browser looks again for itself (readLocalSessionUser), and anything that matters is asked of the server with the
 * session itself. In the apps, whose pages are built once, nobody is known here.
 */
export async function carriesSession(): Promise<boolean> {
  if (IS_STATIC_EXPORT) return false;
  return (await cookies()).getAll().some((c) => /^sb-.+-auth-token(?:\.\d+)?$/.test(c.name) && c.value !== "");
}

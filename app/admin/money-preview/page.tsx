import { notFound } from "next/navigation";

import { MoneyPreview } from "@/components/admin/money/MoneyPreview";
import { getAdminUser } from "@/lib/admin/access";

// Money's Overview, redrawn with the full balance first, on made-up numbers, openable on a dev
// machine: the drawing he says yes or no to (his word, 2026-12-08: "i want it to show our full
// balance first"). The posture of app/admin/revenue-preview: always fresh, never indexed, a 404 to
// anyone but an admin in production, reads nothing. scripts/native-build.mjs stashes the whole
// app/admin tree.
//
//   ?theme=dark | light

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Money preview",
  robots: { index: false, follow: false },
};

export default async function MoneyPreviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  const q = await searchParams;
  return <MoneyPreview theme={q.theme === "light" ? "light" : "dark"} />;
}

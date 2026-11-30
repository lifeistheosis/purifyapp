import { notFound } from "next/navigation";

import { BeforeLlcPreview } from "@/components/admin/money/BeforeLlcPreview";
import { getAdminUser } from "@/lib/admin/access";

// Before the LLC on made-up payments, openable on a dev machine: the drawing he says yes or no to.
// The posture of app/admin/costs-preview: always fresh, never indexed, a 404 to anyone but an admin
// in production, reads nothing and stores nothing. scripts/native-build.mjs stashes the whole
// app/admin tree.
//
//   ?theme=dark | light

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Before the LLC preview",
  robots: { index: false, follow: false },
};

export default async function BeforeLlcPreviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  const q = await searchParams;
  return <BeforeLlcPreview theme={q.theme === "light" ? "light" : "dark"} />;
}

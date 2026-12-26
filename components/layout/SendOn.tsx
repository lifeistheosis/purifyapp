"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { Skeleton, SkeletonList } from "@/components/ui/Skeleton";

/**
 * An address that only sends a reader on, in the apps (Gate 2.1-2). The website answers it with the server's redirect;
 * the apps have no server, and the export's redirect drew nothing while the next page came: the switch into
 * /prayers/akathists/ went through 22 blank frames (400ms). Here the address stands in a page's outline, the house's
 * own skeleton (components/ui/Skeleton.tsx), and goes on at once, in place of itself in the history, so Back returns to
 * where the reader was.
 */
export function SendOn({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(to);
  }, [router, to]);
  return (
    <div data-send-on={to} aria-busy="true" className="min-h-screen bg-night px-5 pb-16 pt-8">
      <div className="mx-auto w-full max-w-[640px]">
        <Skeleton weight="strong" className="h-8 w-[62%]" />
        <Skeleton weight="faint" className="mt-4 h-3 w-32" />
        <SkeletonList className="mt-8" rows={6} />
      </div>
    </div>
  );
}

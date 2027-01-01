import { Skeleton } from "@/components/ui/Skeleton";

/**
 * The reader's card and the tray under it, while nothing is known of them on this device yet: their first visit from
 * it (lib/profile/myCard.ts, useMyCardAwaited). Each stands in for one piece at that piece's own height, so what is
 * under it does not move when it comes: the card's as a reader with a status and badges has it, the tray's always.
 */
export function CardOutline() {
  return (
    <div aria-hidden data-profile-outline="card" className="ui-card flex h-[337px] flex-col items-center pt-8">
      <Skeleton weight="mid" rounded="rounded-full" className="size-[88px]" />
      <Skeleton weight="strong" className="mt-6 h-6 w-36" />
      <Skeleton weight="faint" className="mt-3 h-3.5 w-24" />
      <Skeleton weight="faint" className="mt-3.5 h-3.5 w-52" />
    </div>
  );
}

export function TrayOutline() {
  return <div aria-hidden data-profile-outline="tray" className="ui-card p-0 h-[199px]" />;
}

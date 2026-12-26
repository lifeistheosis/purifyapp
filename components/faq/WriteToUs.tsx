import Link from "next/link";

import { T } from "@/components/i18n/T";
import { websiteHref } from "@/lib/nav/websiteHref";

/**
 * The way to write to us, under an answer that asks a reader to (his note 5, 2026-12-23: "a text sends the reader to
 * support for help, and the page it opens is about supporting Purify"). It opens the contact form, which only the website
 * has, so from the apps it is the website's own address (lib/nav/websiteHref.ts).
 */
export function WriteToUs({ className, onClick }: { className: string; onClick?: () => void }) {
  return (
    <Link href={websiteHref("/support/contact")} onClick={onClick} className={className}>
      <T k="ambassador.contact" />
    </Link>
  );
}

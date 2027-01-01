import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Standard mobile card — a rounded rectangle with a small eyebrow, an
 * optional title, a body, and an optional action footer. Used everywhere
 * across the mobile shells (Today, Bible, Discover, Prayers, You) so a
 * tweak here propagates.
 *
 * The whole card can be a link (`href`) — set it and the card behaves as
 * a tap target. Action-footer rows still pass clicks through normally
 * because React synthetic events bubble cleanly even inside a Link.
 */
export function MobileCard({
  eyebrow,
  title,
  href,
  children,
  footer,
  className,
}: {
  eyebrow?: ReactNode;
  title?: ReactNode;
  href?: string;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const Outer = href ? Link : "article";
  const props = href ? { href } : {};
  return (
    <Outer
      {...(props as { href: string })}
      className={cn(
        "ui-card relative block overflow-hidden",
        // press-card, not a hand-rolled active:scale. The shared class also
        // carries the faint brighten, the fast-down/slow-back timing that
        // makes a press read as a press, touch-action: manipulation, and the
        // reduced-motion opt-out. See globals.css "Touch feedback".
        href && "press-card",
        className,
      )}
    >
      {eyebrow && (
        <p className="font-sans text-caption text-paper/55">{eyebrow}</p>
      )}
      {title && (
        <p className="mt-0.5 font-sans text-body font-bold text-paper leading-tight">
          {title}
        </p>
      )}
      {children}
      {footer && (
        <div className="mt-3 pt-3 border-t border-paper/8">{footer}</div>
      )}
    </Outer>
  );
}

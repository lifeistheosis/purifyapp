import * as React from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "tertiary" | "ghost" | "inverse";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

const base =
  "font-sans text-ui leading-none font-medium whitespace-nowrap inline-flex items-center justify-center rounded-pill transition-[background-color,color,box-shadow,transform,translate,scale] duration-200 ease-out cursor-pointer disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-old-red text-paper px-7 py-3.5 hover:bg-old-red-deep active:scale-[0.98]",
  secondary:
    "bg-paper text-on-paper border border-old-line px-7 py-3.5 hover:border-old-ink",
  tertiary:
    "bg-transparent text-old-red px-0 py-0 rounded-none hover:text-old-red-deep",
  ghost: "bg-transparent text-old-ink px-5 py-2 hover:bg-paper-warm",
  inverse:
    "bg-paper text-on-paper px-8 py-4 hover:bg-paper/90 active:scale-[0.98]",
};

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(base, variants[variant], className)}
      {...props}
    />
  );
}

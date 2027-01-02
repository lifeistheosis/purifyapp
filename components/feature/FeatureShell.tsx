import * as React from "react";
import { ComingSoonCTA } from "@/components/marketing/ComingSoonCTA";
import { T } from "@/components/i18n/T";

type FeatureShellProps = {
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  body: React.ReactNode;
  ctaLabel?: React.ReactNode;
  children?: React.ReactNode;
};

export function FeatureShell({
  eyebrow,
  title,
  body,
  ctaLabel,
  children,
}: FeatureShellProps) {
  return (
    <section className="min-h-[calc(100dvh-72px)] bg-page px-5 md:px-8 py-16 md:py-24">
      <div className="mx-auto max-w-[960px] w-full">
        <p className="font-sans text-detail font-semibold text-quiet mb-4">
          {eyebrow}
        </p>
        <h1 className="text-display-sm md:text-display-lg leading-[1.05] text-ink">
          {title}
        </h1>
        <p className="font-sans text-body md:text-lede text-quiet mt-5 max-w-[640px]">
          {body}
        </p>
        {ctaLabel && (
          <div className="mt-8">
            <ComingSoonCTA variant="inverse">{ctaLabel}</ComingSoonCTA>
          </div>
        )}
        {children && <div className="mt-12">{children}</div>}
        <p className="mt-12 font-sans text-detail text-quiet">
          <T k="signin.comingSoon" />
        </p>
      </div>
    </section>
  );
}

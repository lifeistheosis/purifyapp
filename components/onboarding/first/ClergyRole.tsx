"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChoiceCard } from "@/components/onboarding/OnboardingFlow";
import type { Role } from "@/lib/onboarding/clergy";

import { HEADING } from "./Screens";

/** "Are you a priest, a deacon, or a layman?", as the welcome asks it (../OnboardingFlow.tsx), behind its quiet line. */
export function ClergyRole({ role, onChoose }: { role: Role | null; onChoose: (role: Role) => void }) {
  const { t } = useTranslate();
  return (
    <>
      <h1 id={HEADING} className="onboard-step-in text-balance text-[30px] leading-[1.1] tracking-[-0.025em] text-paper rtl:leading-[1.3] rtl:tracking-normal" style={{ animationDelay: "60ms" }}>
        {t("onboard.role.title")}
      </h1>
      <p className="onboard-step-in mt-3 font-sans text-ui leading-[1.6] text-paper/75" style={{ animationDelay: "110ms" }}>
        {t("onboard.role.body")}
      </p>
      <div className="mt-7 flex flex-col gap-2.5">
        <ChoiceCard selected={role === "priest"} onClick={() => onChoose("priest")} title={t("clergy.rank.priest")} delay={0} />
        <ChoiceCard selected={role === "deacon"} onClick={() => onChoose("deacon")} title={t("clergy.rank.deacon")} delay={1} />
        <ChoiceCard selected={role === "layman"} onClick={() => onChoose("layman")} title={t("onboard.role.layman")} delay={2} />
      </div>
    </>
  );
}

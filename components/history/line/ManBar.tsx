"use client";

import { SectionInfo } from "@/components/faq/SectionInfo";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { churchHref, type ChurchId } from "@/lib/history/churches";

import { useAskedMan } from "./ManFromQuery";

/**
 * The bar of a man's page in the apps: his name and the way back to his place in the line, which only the query knows. Before he
 * is read, and for a name the list has not, it leads back to the line itself.
 */
export function ManBar({ see }: { see: ChurchId }) {
  const { man } = useAskedMan(see);
  return <MobileTopBar title={man?.name} back backFallback={man ? `${churchHref(see)}#${man.id}` : churchHref(see)} revealTitleOn={man ? "line-title" : undefined} trailing={<SectionInfo section="history" />} />;
}

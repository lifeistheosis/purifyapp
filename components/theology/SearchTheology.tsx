"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Search } from "@/components/ui/icons/Search";
import { openSearch } from "@/lib/search/open";

/** The one search, opened turned to Theology. On a computer the bar has no magnifier, so the page's own door is the only one seen. */
export function SearchTheology({ className }: { className?: string }) {
  const { t } = useTranslate();
  return (
    <button type="button" data-theology-search="" onClick={(e) => openSearch("theology", undefined, e.currentTarget)} className={className}>
      <Search size={18} aria-hidden />
      <span className="pf-name">{t("study.theology.searchLibrary")}</span>
    </button>
  );
}

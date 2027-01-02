"use client";

// A gathering's name, given or changed (update notes, N12): one sheet for both. Until now a name once given could not be
// changed on any screen, though the app knew how (lib/florilegium/florilegium.ts, renameFlorilegium).

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Sheet } from "@/components/ui/Sheet";

export function NameSheet({ open, was, onClose, onName }: { open: boolean; /** The name it has, or nothing for a new gathering. */ was?: string; onClose: () => void; onName: (name: string) => void }) {
  const { t } = useTranslate();
  const [name, setName] = useState(was ?? "");
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setName(was ?? "");
  }
  const fresh = was === undefined;
  return (
    <Sheet open={open} onClose={onClose} title={t(fresh ? "study.florilegium.beginNew" : "florNew.rename")} desktop keyboard bodyClassName="pt-1">
      <form
        data-florilegium-naming=""
        onSubmit={(e) => {
          e.preventDefault();
          onClose();
          onName(name.trim() || was || t("study.florilegium.untitled"));
        }}
      >
        <input
          dir="auto"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label={t("study.florilegium.nameThisGathering")}
          placeholder={t("study.florilegium.hubPlaceholder")}
          maxLength={80}
          // eslint-disable-next-line jsx-a11y/no-autofocus -- the sheet asks for a name and nothing else
          autoFocus
          enterKeyHint="done"
          className="ui-field w-full"
        />
        <button type="submit" className="ui-full tap-press mt-3 w-full">
          {t(fresh ? "today.prayNow.begin" : "common.save")}
        </button>
      </form>
    </Sheet>
  );
}

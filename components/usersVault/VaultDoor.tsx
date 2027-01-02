"use client";

// The door to the users' Vault (N86): on You, and on a computer, which has no You, on the reader's own page. It is the arch of
// the Vault itself, small, with the same thing standing in it, so a tap walks in: the arch grows into the page. It wears the
// stones the reader has seen go in. Those since then are laid before their eyes, inside.

import Link from "next/link";
import { useMemo } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { useLargeLetters } from "@/lib/ui/largeLetters";
import { stonesSeen } from "@/lib/usersVault/store";
import { heldOn, newest } from "@/lib/usersVault/things";

import { Arch } from "./Arch";
import { Treasure } from "./Treasure";
import { useUsersVault } from "./useUsersVault";

export function VaultDoor({ className }: { className?: string }) {
  const { t, tn } = useTranslate();
  const large = useLargeLetters();
  const vault = useUsersVault();
  const thing = useMemo(() => (vault.ready ? newest(vault.all) : null), [vault.ready, vault.all]);
  const seen = useMemo(() => (vault.ready ? stonesSeen(vault.of) : 0), [vault.ready, vault.of]);
  const counts = { days: vault.days, badges: heldOn(vault.all, "badges"), read: heldOn(vault.all, "read") };
  const facts = Object.entries(counts).flatMap(([what, n]) => (n ? [tn(`vaultNew.door.${what}`, n)] : []));
  return (
    <Link href="/vault" data-vault-door="vault" className={cn("ui-card press-card flex items-center gap-4", large && "flex-wrap", className)}>
      <span aria-hidden className={cn("block w-[132px] shrink-0 md:w-[168px]", large && "mx-auto w-[196px]")}>
        <Arch days={seen} seen={seen} on="card" carry="users-vault">
          {thing ? <Treasure thing={thing} rows={vault.rows} small /> : null}
        </Arch>
      </span>
      {/* Large letters: the arch above, and the words on a line of their own with the way in. */}
      {large ? <span aria-hidden className="h-0 basis-full" /> : null}
      <span className="ui-words flex-1">
        <span className="ui-heading block">{t("vaultNew.title")}</span>
        {/* Each on a line of its own: side by side they part in the middle of one. */}
        {(facts.length ? facts : [t("vaultNew.door.hint")]).map((fact, i) => (
          <span key={i} className={cn("ui-line block", i === 0 && "mt-1")}>
            {fact}
          </span>
        ))}
      </span>
      <ChevronRight size={18} aria-hidden className="shrink-0 text-quiet rtl:-scale-x-100" />
    </Link>
  );
}

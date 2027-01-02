"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { AccountAuthGate } from "@/components/account/AccountAuthGate";
import { useDaysAlone } from "@/lib/notifications/withoutAccount";

/** The one of the account's screens that holds something for a reader with no account. */
const OPEN = "/account/notifications";

/**
 * The gate of the account's screens: a reader who is not signed in goes to sign in (AccountAuthGate). In the apps
 * Notifications stays open to them, for what the phone says by itself (lib/notifications/withoutAccount.ts).
 */
export function AccountScreenGate({ children }: { children: ReactNode }) {
  const at = (usePathname() ?? "").replace(/\/+$/, "");
  const open = useDaysAlone() && at === OPEN;
  return open ? children : <AccountAuthGate>{children}</AccountAuthGate>;
}

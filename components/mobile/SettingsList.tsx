import type { ReactNode } from "react";

/** One row of the links to an account's settings (components/profile/AccountSettingsLinks.tsx). */
export type SettingsItem = {
  label: string;
  href?: string;
  onClick?: () => void;
  hint?: string;
  icon?: ReactNode;
  destructive?: boolean;
};

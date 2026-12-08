"use client";

// Email, a page of its own again (his word, 2026-12-08: "I don't really see an
// email system. I see the drop kit, but the drop kit should be separate than
// the release of the emails"). It had been folded into Releases (his pick A on
// r3-17, 2026-10-30); the parts never changed and are
// components/admin/releases/email.tsx. The release email is read here as the
// design a reader gets, and its words can be changed here before it goes.

import { EmailDesk } from "../releases/email";

export function EmailTab() {
  return <EmailDesk />;
}

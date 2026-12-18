"use client";

// Email, a page of its own again (his word, 2026-12-08: "I don't really see an
// email system. I see the drop kit, but the drop kit should be separate than
// the release of the emails"). It had been folded into Releases (his pick A on
// r3-17, 2026-10-30). Redrawn at his yes of 2026-12-18 (components/admin/email/EmailDesk.tsx,
// docs/plans/v2.1/email-page/): what is going out first, then the send, the month, and the rest as one list.

import { EmailDesk } from "../email/EmailDesk";

export function EmailTab() {
  return <EmailDesk />;
}

"use client";

import { useEffect, useState } from "react";

import { alertsReach } from "./alerts";
import { DEVICE_EVENT } from "./reminders";

/**
 * Whether an alert that is on reaches this reader (./alerts.ts, alertsReach),
 * read again when this device comes or goes on the same page, so turning one
 * switch on shows at once what it did for the others. Null until it is known.
 */
export function useAlertsReach(): boolean | null {
  const [reach, setReach] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    const read = () =>
      void alertsReach().then((now) => {
        if (alive) setReach(now);
      });
    read();
    window.addEventListener(DEVICE_EVENT, read);
    return () => {
      alive = false;
      window.removeEventListener(DEVICE_EVENT, read);
    };
  }, []);
  return reach;
}

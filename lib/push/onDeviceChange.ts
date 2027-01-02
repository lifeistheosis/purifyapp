import { DEVICE_EVENT } from "./reminders";

/**
 * Calls `read` whenever what reaches this device may have changed: it came,
 * went or was refused on this same page (./reminders.ts), or the reader is
 * back from the phone's settings or another tab. Returns the way to stop.
 */
export function onDeviceChange(read: () => void): () => void {
  const seen = () => {
    if (document.visibilityState === "visible") read();
  };
  window.addEventListener(DEVICE_EVENT, read);
  document.addEventListener("visibilitychange", seen);
  return () => {
    window.removeEventListener(DEVICE_EVENT, read);
    document.removeEventListener("visibilitychange", seen);
  };
}

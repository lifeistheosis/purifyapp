// A reader's own file, taken away: a download in a browser; in the apps the phone's share sheet, where it can be kept in
// Files, sent, or saved to a drive, since the apps' WebView saves no downloads (1.9, Export your library).
import { isNativeClient } from "@/lib/platform/native";
import { shareFile } from "@/lib/share/shareImage";
import { downloadFile } from "@/lib/ui/downloadFile";

/** "taken" only when it was: a phone whose share sheet did not open has nothing, whatever the WebView said of a download. */
export async function takeAway(name: string, text: string, type: string): Promise<"taken" | "dismissed" | "failed"> {
  const blob = new Blob([text], { type });
  if (!isNativeClient()) return downloadFile(blob, name) ? "taken" : "failed";
  const went = await shareFile(blob, name, name, type);
  return went === "shared" ? "taken" : went === "dismissed" ? "dismissed" : "failed";
}

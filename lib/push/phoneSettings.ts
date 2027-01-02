import { isIOSClient, isNativeClient } from "@/lib/platform/native";
import { openNotificationSettings } from "@/lib/widget/bridge";

/**
 * Opens Purify's own page in the phone's settings, where a reader who once said no can say yes: a phone does not ask twice.
 * An iPhone opens it by its address, which the shell hands to the system. Android opens its page of notifications through
 * the app's own bridge (WidgetBridgePlugin.java). Nothing happens on the website.
 */
export async function openPhoneSettings(): Promise<void> {
  if (!isNativeClient()) return;
  if (isIOSClient()) window.location.href = "app-settings:";
  else await openNotificationSettings();
}

import { isNativeClient } from "@/lib/platform/native";

/**
 * Where Today is: the apps' first screen, and on the website a page of its own, since "/" is the front page there. Asked of
 * the device, once the page is awake: in the browser the build's name is not known (lib/platform/buildTarget.ts).
 */
export const todayHref = (): string => (isNativeClient() ? "/" : "/prayers/today");

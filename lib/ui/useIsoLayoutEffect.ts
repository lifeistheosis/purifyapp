import { useEffect, useLayoutEffect } from "react";

/** Before the paint in a browser; on the server, where there is no layout to read, nothing. */
export const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

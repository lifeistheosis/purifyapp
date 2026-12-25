"use client";

import { Component, type ReactNode } from "react";

import { reportError } from "@/lib/errors/report";
import { reloadForStalePart, reloadMendsInPlace } from "@/lib/errors/staleReload";

/**
 * Minimal client error boundary. Catches render-time throws in a subtree
 * (e.g. a native billing plugin misbehaving) and shows a calm fallback
 * instead of white-screening the whole WebView. Async errors are handled
 * at their call sites; this covers the render path.
 *
 * Round a window that stands in the frame around every page (a release's
 * tour, a priest's welcome, the end of a free week), where the error screen
 * (app/error.tsx) does not reach and a failure took the page with it: the
 * fallback there is nothing, and `onError` puts the window away. A part of
 * the code that a tap asked for and that did not come loads the page again,
 * as everywhere else (lib/errors/staleReload.ts), and `onError` is not called.
 */
export class ClientErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[ClientErrorBoundary] caught:", error);
    if (reloadMendsInPlace(error)) {
      reloadForStalePart();
      return;
    }
    // The errors list (admin A10): the part of the screen that failed, once.
    reportError({ source: "screen", message: error });
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

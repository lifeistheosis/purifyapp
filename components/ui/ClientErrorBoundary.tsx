"use client";

import { Component, type ReactNode } from "react";

import { sayItDidNotLoad } from "@/lib/errors/didNotLoad";
import { reportError } from "@/lib/errors/report";
import { isStaleBuildError } from "@/lib/errors/staleBuild";
import { justTapped, mendByReload } from "@/lib/errors/staleReload";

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
 * the code that a tap asked for and that did not come loads the page again
 * where that takes nothing from the reader (lib/errors/staleReload.ts,
 * mendByReload), and `onError` is not called; where it would, a line says
 * that it did not load. `asked` says that a tap asked for what stands here,
 * however long ago (components/ui/openedByTap.tsx).
 */
export class ClientErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; onError?: () => void; asked?: boolean },
  { hasError: boolean }
> {
  state = { hasError: false };
  /** Taken off the page while the website was being asked. */
  private gone = false;

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[ClientErrorBoundary] caught:", error);
    const stale = isStaleBuildError(error);
    const asked = this.props.asked ?? (stale && justTapped());
    const lost = () => {
      // The errors list (admin A10): the part of the screen that failed, once.
      reportError({ source: "screen", message: error });
      if (asked) sayItDidNotLoad();
      this.props.onError?.();
    };
    if (!stale || !asked) return lost();
    void mendByReload(error, () => !this.gone).then((going) => {
      if (!going && !this.gone) lost();
    });
  }

  componentDidMount() {
    this.gone = false;
  }

  componentWillUnmount() {
    this.gone = true;
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

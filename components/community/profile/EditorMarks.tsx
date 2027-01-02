import type { ReactNode } from "react";

// The marks of the editor's tools, in the line of the app's own icons (components/ui/icons): 24 by 24, 1.6, round ends. Only
// those the app has no icon for: a church's banner, a page half in another light, a picture in its pearls, a censer, a
// letter with its color under it, a medal with its cross.

const Mark = ({ children }: { children: ReactNode }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

/** A banner as it is carried in a procession: the cloth on its bar, with its three tails and a cross. */
export const BannerMark = () => (
  <Mark>
    <path d="M4 4h16" />
    <path d="M6.2 4v13.4l2.9-1.9L12 19.4l2.9-3.9 2.9 1.9V4" />
    <path d="M12 6.9v5.4M9.8 8.8h4.4" />
  </Mark>
);

export const ThemeMark = () => (
  <Mark>
    <rect x="4.6" y="3.6" width="14.8" height="16.8" rx="3.6" />
    <path d="M12 3.6h3.8a3.6 3.6 0 0 1 3.6 3.6v9.6a3.6 3.6 0 0 1-3.6 3.6H12z" fill="currentColor" />
  </Mark>
);

export const FrameMark = () => (
  <Mark>
    <circle cx="12" cy="12" r="5.3" />
    <circle cx="12" cy="12" r="9" strokeWidth={2.3} strokeDasharray="0.01 4.702" />
  </Mark>
);

export const EffectMark = () => (
  <Mark>
    <path d="M7 14.6h10a5 5 0 0 1-10 0z" />
    <path d="M9.4 21h5.2M12 19.6V21" />
    <path d="M10 11.6c-1.7-2.1 1.7-3.5 0-5.7M14 11.6c-1.7-2.1 1.7-3.5 0-5.7" />
  </Mark>
);

export const NameMark = () => (
  <Mark>
    <path d="M6.6 14.8 12 3.6l5.4 11.2M8.5 10.9h7" />
    <path d="M5 19.8h14" strokeWidth={2.8} />
  </Mark>
);

export const BadgeMark = () => (
  <Mark>
    <path d="m8.9 14.1-1.5 6.6 4.6-2.5 4.6 2.5-1.5-6.6" />
    <circle cx="12" cy="9" r="5.9" />
    <path d="M12 6.3v5.4M9.9 8.1h4.2" />
  </Mark>
);

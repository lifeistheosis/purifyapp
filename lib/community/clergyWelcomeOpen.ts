// The bell's line about the clergy seal opens the welcome again (components/nav/bell/BellRows.tsx says it here, and
// components/community/ClergyWelcomeHost.tsx, mounted once for the whole app, hears it).

const listeners = new Set<() => void>();

export function openClergyWelcome(): void {
  for (const listener of [...listeners]) listener();
}

export function onClergyWelcomeAsked(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

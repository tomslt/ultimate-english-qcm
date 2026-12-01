import { useSyncExternalStore } from 'react';

// Routeur minimal basé sur le hash (#/grammar/present-perfect) : compatible GitHub Pages sans configuration.

export interface Route {
  path: string[];
  query: URLSearchParams;
  raw: string;
}

function parse(): Route {
  const raw = (globalThis.location?.hash ?? '').replace(/^#/, '') || '/';
  const [p, q = ''] = raw.split('?');
  const path = p.split('/').filter(Boolean).map(decodeURIComponent);
  return { path, query: new URLSearchParams(q), raw };
}

let current = parse();
const listeners = new Set<() => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    current = parse();
    listeners.forEach((l) => l());
    window.scrollTo({ top: 0 });
  });
}

export function useRoute(): Route {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => current,
    () => current,
  );
}

export function navigate(to: string) {
  const target = to.startsWith('#') ? to : `#${to}`;
  if (globalThis.location.hash === target) {
    current = parse();
    listeners.forEach((l) => l());
    return;
  }
  globalThis.location.hash = target;
}

export function href(to: string) {
  return to.startsWith('#') ? to : `#${to}`;
}

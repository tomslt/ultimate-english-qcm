// Statistiques de visite avec GoatCounter (https://www.goatcounter.com).
// Le tableau de bord GoatCounter est privé : seul le propriétaire du compte le voit.
// Aucun cookie n'est posé. Rien n'est envoyé en local, pendant les tests,
// ni tant que GOATCOUNTER_CODE est vide.

/** Code du compte GoatCounter (l'adresse du tableau de bord est https://CODE.goatcounter.com). Vide = statistiques désactivées. */
export const GOATCOUNTER_CODE = 'tomslt';

/** Clé qui exclut ce navigateur des statistiques (pour ne pas compter ses propres visites). */
export const SKIP_KEY = 'uqcm-ne-pas-compter';

interface GoatCounter {
  no_onload?: boolean;
  endpoint?: string;
  count?: (vars: { path: string }) => void;
}

declare global {
  interface Window {
    goatcounter?: GoatCounter;
  }
}

/** Page envoyée à GoatCounter : la route du site (#/grammar/passive → /grammar/passive), sans les paramètres. */
export function pagePath(hash: string): string {
  const route = hash.replace(/^#/, '').split('?')[0];
  if (!route || route === '/') return '/';
  return route.startsWith('/') ? route : `/${route}`;
}

/** Ouvrir le site avec `?moi` exclut ce navigateur des statistiques ; `?moi=0` l'y remet. */
export function isBrowserSkipped(search: string, storage: Storage | undefined): boolean {
  try {
    if (!storage) return false;
    const params = new URLSearchParams(search);
    if (params.has('moi')) {
      if (params.get('moi') === '0') storage.removeItem(SKIP_KEY);
      else storage.setItem(SKIP_KEY, '1');
    }
    return storage.getItem(SKIP_KEY) === '1';
  } catch {
    return false;
  }
}

function isLocalHost(host: string): boolean {
  return host === '' || host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

export function startAnalytics(code: string = GOATCOUNTER_CODE, enabled: boolean = import.meta.env.PROD): void {
  if (!code || !enabled || typeof window === 'undefined') return;
  if (isLocalHost(location.hostname)) return;
  if (isBrowserSkipped(location.search, globalThis.localStorage)) return;

  const endpoint = `https://${code}.goatcounter.com/count`;
  // no_onload : c'est le site qui envoie chaque page (routes en #/…), pas count.js.
  window.goatcounter = { no_onload: true, endpoint };

  let lastSent = '';
  const send = () => {
    const path = pagePath(location.hash);
    if (path === lastSent || !window.goatcounter?.count) return;
    lastSent = path;
    window.goatcounter.count({ path });
  };

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = endpoint;
  script.addEventListener('load', send);
  document.head.appendChild(script);
  window.addEventListener('hashchange', send);
}

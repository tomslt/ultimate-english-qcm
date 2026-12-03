import { describe, expect, it } from 'vitest';
import { SKIP_KEY, isBrowserSkipped, pagePath } from '../src/lib/analytics';

describe('statistiques de visite', () => {
  it('transforme la route du site en page GoatCounter', () => {
    expect(pagePath('')).toBe('/');
    expect(pagePath('#/')).toBe('/');
    expect(pagePath('#/grammar/present-perfect')).toBe('/grammar/present-perfect');
    expect(pagePath('#/session?mode=qcm&n=20')).toBe('/session');
    expect(pagePath('#exam')).toBe('/exam');
  });

  it('exclut le navigateur avec ?moi et le remet avec ?moi=0', () => {
    localStorage.removeItem(SKIP_KEY);
    expect(isBrowserSkipped('', localStorage)).toBe(false);
    expect(isBrowserSkipped('?moi', localStorage)).toBe(true);
    expect(isBrowserSkipped('', localStorage)).toBe(true);
    expect(isBrowserSkipped('?moi=0', localStorage)).toBe(false);
    expect(isBrowserSkipped('', localStorage)).toBe(false);
  });
});

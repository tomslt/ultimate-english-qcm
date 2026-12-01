import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QuestionView } from '../src/components/QuestionView';
import { present } from '../src/lib/sessions';
import { seeded } from '../src/lib/random';
import { __setStateForTests, emptyState, getState } from '../src/lib/store';
import { startPractice } from '../src/lib/launch';
import { SessionPage } from '../src/pages/Session';

afterEach(() => cleanup());

describe('QuestionView', () => {
  it('affiche quatre bulles A à D et transmet le choix', () => {
    const p = present('g-pp-1', seeded(1))!;
    let got: number | undefined;
    render(<QuestionView p={p} reveal={false} locked={false} onAnswer={(a) => (got = a.choice)} />);
    const buttons = screen.getAllByRole('button', { name: /^Réponse [A-D]/ });
    expect(buttons).toHaveLength(4);
    fireEvent.click(buttons[2]);
    expect(got).toBe(2);
  });
});

describe('série d\'entraînement', () => {
  beforeEach(() => {
    __setStateForTests(emptyState());
    window.location.hash = '#/';
  });

  it('répondre affiche la correction, enregistre la réponse et passe à la question suivante', async () => {
    act(() => {
      startPractice({ label: 'Test', back: '/', ids: ['g-pp-1', 'g-pp-2'], ordered: true, count: 2 });
    });
    render(<SessionPage />);
    expect(screen.getByText(/Question 1/)).toBeTruthy();
    const run = getState().active.practice!;
    const wrong = run.presented[0].order.findIndex((src) => src !== 0);
    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: /^Réponse/ })[wrong]);
    });
    expect(screen.getByText('Mauvaise réponse')).toBeTruthy();
    expect(screen.getByText('Pourquoi')).toBeTruthy();
    expect(getState().items['g-pp-1'].ko).toBe(1);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Question suivante' }));
    });
    expect(screen.getByText(/Question 2/)).toBeTruthy();
    const right = getState().active.practice!.presented[1].order.indexOf(0);
    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: /^Réponse/ })[right]);
    });
    expect(screen.getByText('Bonne réponse')).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Voir mon bilan' }));
    });
    expect(screen.getByText('Bilan de la série')).toBeTruthy();
    expect(getState().sessions).toHaveLength(1);
    expect(getState().sessions[0].correct).toBe(1);
  });
});

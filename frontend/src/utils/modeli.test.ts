import { describe, expect, it } from 'vitest';
import { delez, eksperimentov } from './modeli';

describe('eksperimentov', () => {
  it.each([
    [1, '1 eksperiment'],
    [2, '2 eksperimenta'],
    [3, '3 eksperimenti'],
    [4, '4 eksperimenti'],
    [5, '5 eksperimentov'],
    [11, '11 eksperimentov'],
    [101, '101 eksperiment'],
    [102, '102 eksperimenta'],
  ])('%i → %s', (n, besedilo) => {
    expect(eksperimentov(n)).toBe(besedilo);
  });
});

describe('delez', () => {
  it('prikaže odstotek brez predznaka', () => {
    expect(delez(62.5)).toBe('62,5 %');
  });

  it('nič prikaže kot 0 %', () => {
    expect(delez(0)).toBe('0 %');
  });

  it('brez vrednosti prikaže pomišljaj', () => {
    expect(delez(null)).toBe('–');
  });
});

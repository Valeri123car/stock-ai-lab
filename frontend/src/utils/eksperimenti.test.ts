import { describe, expect, it } from 'vitest';
import { STATUS, najboljsi, obdobje } from './eksperimenti';

describe('STATUS', () => {
  it('ima slovensko oznako za vsak status', () => {
    expect(STATUS).toEqual({
      CAKA: 'čaka na zagon',
      V_TEKU: 'v teku',
      KONCANO: 'končano',
      NEUSPESNO: 'neuspešno',
    });
  });
});

describe('obdobje', () => {
  it('pokaže datuma v slovenski obliki s pomišljajem', () => {
    expect(obdobje('2021-11-04', '2026-11-04').replace(/\s/g, ' ')).toBe('4. 11. 2021 – 4. 11. 2026');
  });
});

describe('najboljsi', () => {
  it('vrne donos s predznakom in model', () => {
    expect(najboljsi(44.43, 'Nemotron')).toEqual({ donos: '+44,43 %', model: 'Nemotron' });
  });

  it('negativen donos pokaže z minusom', () => {
    expect(najboljsi(-5, 'Gemma')?.donos).toBe('−5 %');
  });

  it('brez končanega zagona vrne null', () => {
    expect(najboljsi(null, null)).toBeNull();
  });

  it('starejši backend brez polja (undefined) vrne null, ne NaN', () => {
    expect(najboljsi(undefined, undefined)).toBeNull();
  });
});

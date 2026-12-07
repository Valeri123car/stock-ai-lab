import { describe, expect, it } from 'vitest';
import { STATUS, najboljsiText, obdobje } from './eksperimenti';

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

describe('najboljsiText', () => {
  it('pokaže donos s predznakom in model', () => {
    expect(najboljsiText(44.43, 'Nemotron')).toBe('+44,43 % (Nemotron)');
  });

  it('negativen donos pokaže z minusom', () => {
    expect(najboljsiText(-5, 'Gemma')).toBe('−5 % (Gemma)');
  });

  it('brez končanega zagona vrne pomišljaj', () => {
    expect(najboljsiText(null, null)).toBe('–');
  });

  it('starejši backend brez polja (undefined) vrne pomišljaj, ne NaN', () => {
    expect(najboljsiText(undefined, undefined)).toBe('–');
  });
});

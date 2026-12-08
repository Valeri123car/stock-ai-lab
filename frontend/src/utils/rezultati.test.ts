import { describe, expect, it } from 'vitest';
import type { ZagonRezultat } from '../types/types';
import { grafPortfeljev, razvrstiPoDonosu } from './rezultati';

const rezultat = (model: string, vrednosti: [string, number][]): ZagonRezultat => ({
  zagonId: 1,
  model,
  donos: 0,
  odlocitve: [],
  vrednosti: vrednosti.map(([datum, vrednost]) => ({ datum, vrednost })),
});

describe('razvrstiPoDonosu', () => {
  it('razvrsti padajoče, modele brez rezultata da na konec', () => {
    const zagoni = [{ donos: null }, { donos: -5 }, { donos: 30 }, { donos: 0 }];

    expect(razvrstiPoDonosu(zagoni).map((z) => z.donos)).toEqual([30, 0, -5, null]);
  });

  it('ne spremeni vhodnega seznama', () => {
    const zagoni = [{ donos: 1 }, { donos: 2 }];

    razvrstiPoDonosu(zagoni);

    expect(zagoni.map((z) => z.donos)).toEqual([1, 2]);
  });
});

describe('grafPortfeljev', () => {
  const option = grafPortfeljev(
    [
      rezultat('Gemma', [['2020-01-01', 1000], ['2020-01-08', 1500]]),
      rezultat('Claude', [['2020-01-01', 1000], ['2020-01-08', 900]]),
    ],
    1000,
  );

  it('naredi po eno krivuljo na model s pari datum–vrednost', () => {
    expect(option.series.map((s) => s.name)).toEqual(['Gemma', 'Claude']);
    expect(option.series[0].data).toEqual([['2020-01-01', 1000], ['2020-01-08', 1500]]);
    expect(option.legend.data).toEqual(['Gemma', 'Claude']);
  });

  it('začetni kapital označi z eno referenčno črto', () => {
    expect(option.series[0].markLine?.data).toEqual([{ yAxis: 1000 }]);
    expect(option.series[1].markLine).toBeUndefined();
  });

  it('referenčna črta ima oznako znotraj grafa, da ni odrezana', () => {
    expect(option.series[0].markLine?.label).toMatchObject({ formatter: 'kapital', position: 'insideEndTop' });
  });

  it('oznaka referenčne črte nima obrobe, da je berljiva v temni temi', () => {
    expect(option.series[0].markLine?.label).toMatchObject({ textBorderWidth: 0 });
  });

  it('os vrednosti je v slovenskem zapisu z evri', () => {
    expect(option.yAxis.axisLabel.formatter(17000).replace(/\s/g, ' ')).toBe('17.000 €');
  });

  it('vrednosti v namigu so v evrih', () => {
    // sl-SI loči tisočice šele od petih števk
    expect(option.tooltip.valueFormatter(15000).replace(/\s/g, ' ')).toBe('15.000,00 €');
  });
});

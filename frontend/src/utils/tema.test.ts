import { describe, expect, it } from 'vitest';
import { barveGrafa, zTemo } from './tema';

describe('barveGrafa', () => {
  it('ima za temno temo svetlejše besedilo kot za svetlo', () => {
    expect(barveGrafa(true).besedilo).toBe('#e7ebf3');
    expect(barveGrafa(false).besedilo).toBe('#141b2d');
  });

  it('serije niso zelene ali rdeče, ker sta barvi rezervirani za rast in padec', () => {
    for (const temna of [true, false]) {
      expect(barveGrafa(temna).serije).not.toContain(barveGrafa(temna).rast);
      expect(barveGrafa(temna).serije).not.toContain(barveGrafa(temna).padec);
    }
  });
});

describe('zTemo', () => {
  const osnova = {
    legend: { data: ['A'], top: 0 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'time' },
    yAxis: { type: 'value', scale: true, axisLabel: { formatter: 'x' } },
    dataZoom: [{ type: 'inside' }, { type: 'slider', height: 20 }],
    series: [{ name: 'A', data: [[1, 2]] }],
  };
  const barve = barveGrafa(true);
  const option = zTemo(osnova, barve);

  it('ohrani serije in obstoječe nastavitve osi', () => {
    expect(option.series).toBe(osnova.series);
    expect(option.yAxis.scale).toBe(true);
    expect(option.yAxis.axisLabel.formatter).toBe('x');
    expect(option.legend.data).toEqual(['A']);
  });

  it('nastavi prozorno ozadje in barve teme za besedilo, osi in namig', () => {
    expect(option.backgroundColor).toBe('transparent');
    expect(option.color).toEqual(barve.serije);
    expect(option.yAxis.axisLabel.color).toBe(barve.tiho);
    expect(option.xAxis.splitLine.lineStyle.color).toBe(barve.mreza);
    expect(option.legend.textStyle.color).toBe(barve.besedilo);
    expect(option.tooltip.backgroundColor).toBe(barve.povrsina);
    expect(option.dataZoom).toHaveLength(2);
  });

  it('brez legende je ne doda', () => {
    expect(zTemo({ series: [] }, barve).legend).toBeUndefined();
  });
});

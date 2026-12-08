/** US-08: priprava rezultatov za prikaz (razvrščanje in nastavitve grafa ECharts). */
import type { ZagonRezultat } from '../types/types';
import { eur } from './format';

/** Po donosu padajoče; zagoni brez rezultata so na koncu. Vrne kopijo. */
export const razvrstiPoDonosu = <T extends { donos: number | null }>(zagoni: T[]): T[] =>
  [...zagoni].sort((a, b) => (b.donos ?? -Infinity) - (a.donos ?? -Infinity) || 0);

/** Rast vrednosti portfelja vsakega modela; začetni kapital je črtkana referenčna črta. */
export function grafPortfeljev(zagoni: ZagonRezultat[], kapital: number) {
  return {
    grid: { left: 80, right: 20, top: 40, bottom: 60 },
    legend: { data: zagoni.map((z) => z.model), top: 0, type: 'scroll' },
    tooltip: { trigger: 'axis', valueFormatter: (v: number) => eur(v) },
    xAxis: { type: 'time' },
    yAxis: { type: 'value', scale: true, axisLabel: { formatter: (v: number) => `${v.toLocaleString('sl-SI')} €` } },
    dataZoom: [{ type: 'inside' }, { type: 'slider', height: 20, bottom: 10 }],
    series: zagoni.map((z, i) => ({
      type: 'line',
      name: z.model,
      showSymbol: false,
      lineStyle: { width: 1.5 },
      data: z.vrednosti.map((v) => [v.datum, v.vrednost]),
      markLine: i === 0
        ? {
            silent: true,
            symbol: 'none',
            lineStyle: { type: 'dashed', color: 'rgba(128, 138, 156, 0.9)' },
            label: { formatter: 'kapital', position: 'insideEndTop', color: 'rgba(128, 138, 156, 1)', textBorderWidth: 0 },
            data: [{ yAxis: kapital }],
          }
        : undefined,
    })),
  };
}

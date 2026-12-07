/** Barve grafov ECharts iz oblikovnega sistema (spec 004, K5). Vrednosti se ujemajo s spremenljivkami v index.css. */

export interface BarveGrafa {
  besedilo: string;
  tiho: string;
  mreza: string;
  povrsina: string;
  rast: string;
  padec: string;
  /** barve krivulj: brez zelene in rdeče, ki pomenita rast in padec */
  serije: string[];
}

const SVETLA: BarveGrafa = {
  besedilo: '#141b2d',
  tiho: '#566074',
  mreza: '#e3e8ef',
  povrsina: '#ffffff',
  rast: '#127a45',
  padec: '#be2d2d',
  serije: ['#2b45d4', '#c77700', '#0e8f8a', '#a8327a', '#5b6577'],
};

const TEMNA: BarveGrafa = {
  besedilo: '#e7ebf3',
  tiho: '#9aa4b8',
  mreza: '#232c40',
  povrsina: '#151c2c',
  rast: '#4fc48c',
  padec: '#f27a7a',
  serije: ['#8fa0ff', '#f5b451', '#4fd1c5', '#f08bc5', '#aeb6c4'],
};

export const barveGrafa = (temna: boolean): BarveGrafa => (temna ? TEMNA : SVETLA);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Nastavitve = Record<string, any>;

/** Os z barvami teme; obstoječe nastavitve osi ostanejo. */
const os = (o: Nastavitve | undefined, b: BarveGrafa) => o && {
  ...o,
  axisLine: { ...o.axisLine, lineStyle: { color: b.mreza } },
  axisTick: { ...o.axisTick, lineStyle: { color: b.mreza } },
  axisLabel: { ...o.axisLabel, color: b.tiho },
  splitLine: { ...o.splitLine, lineStyle: { color: b.mreza } },
};

/** Vrne kopijo nastavitev grafa z barvami teme; serije in podatki ostanejo nespremenjeni. */
export function zTemo(option: Nastavitve, b: BarveGrafa): Nastavitve {
  return {
    ...option,
    backgroundColor: 'transparent',
    color: b.serije,
    textStyle: { color: b.tiho, fontFamily: 'Schibsted Grotesk, system-ui, sans-serif' },
    xAxis: os(option.xAxis, b),
    yAxis: os(option.yAxis, b),
    legend: option.legend && { ...option.legend, textStyle: { color: b.besedilo }, pageTextStyle: { color: b.tiho } },
    tooltip: option.tooltip && {
      ...option.tooltip,
      backgroundColor: b.povrsina,
      borderColor: b.mreza,
      textStyle: { color: b.besedilo },
    },
    dataZoom: option.dataZoom?.map((d: Nastavitve) =>
      d.type === 'slider'
        ? { ...d, borderColor: b.mreza, textStyle: { color: b.tiho }, fillerColor: `${b.serije[0]}22` }
        : d),
  };
}

/** Pomožne funkcije za lestvico modelov (spec 004). */

/** Število eksperimentov s pravilno slovensko sklanjatvijo (ednina, dvojina, množina). */
export const eksperimentov = (n: number) => {
  const ostanek = n % 100;
  if (ostanek === 1) return `${n} eksperiment`;
  if (ostanek === 2) return `${n} eksperimenta`;
  if (ostanek === 3 || ostanek === 4) return `${n} eksperimenti`;
  return `${n} eksperimentov`;
};

/** Delež v % brez predznaka (delež pravilnih odločitev ni dobiček ali izguba). */
export const delez = (v: number | null) =>
  v === null ? '–' : `${v.toLocaleString('sl-SI', { maximumFractionDigits: 2 })} %`;

/** Pomožne funkcije za seznam in stran eksperimenta (spec 003). */
import type { Status } from '../types/types';
import { odstotek } from './format';

export const STATUS: Record<Status, string> = {
  CAKA: 'čaka na zagon',
  V_TEKU: 'v teku',
  KONCANO: 'končano',
  NEUSPESNO: 'neuspešno',
};

/** ISO datum (YYYY-MM-DD) v slovenski obliki, neodvisno od časovnega pasu brskalnika. */
const datum = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('sl-SI', { timeZone: 'UTC' });

/** Obdobje od odločitvenega datuma do konca vrednotenja. */
export const obdobje = (od: string, doDatuma: string) => `${datum(od)} – ${datum(doDatuma)}`;

/** Najboljši donos med končanimi zagoni in model, ki ga je dosegel; null, dokler noben zagon ni končan. */
export const najboljsi = (donos: number | null | undefined, model: string | null | undefined) =>
  donos === null || donos === undefined ? null : { donos: odstotek(donos), model: model ?? '' };

import { z } from 'zod';

/** Meje iz backenda (ExperimentValidator); preverimo jih že tu, da agent dobi napako pred klicem API. */
export const MAX_INSTRUMENTOV = 20;
export const MIN_LET_ZGODOVINE = 1;
export const MAX_LET_ZGODOVINE = 5;
export const MAX_KAPITAL = 1_000_000_000;

const id = z.number().int().positive();
const datum = z.iso.date().describe('datum v obliki YYYY-MM-DD');

export const idEksperimenta = { id: id.describe('številka eksperimenta (iz list_experiments)') };

export const iskanjeInstrumentov = {
  iskanje: z.string().trim().max(50).optional()
    .describe('del tickerja ali imena, npr. "AAPL" ali "Apple"; brez iskanja vrne vse instrumente'),
  omejitev: z.number().int().min(1).max(200).default(50).describe('največ toliko instrumentov v odgovoru'),
};

export const rezultatiEksperimenta = {
  ...idEksperimenta,
  vkljuciKrivuljo: z.boolean().default(false)
    .describe('vključi tedenske vrednosti portfelja za graf (dolg odgovor); privzeto samo odločitve in donosi'),
};

export const novEksperiment = {
  instrumentIds: z.array(id).min(1).max(MAX_INSTRUMENTOV)
    .refine(a => new Set(a).size === a.length, 'Instrumenti se ne smejo ponavljati')
    .describe(`id-ji instrumentov iz list_stocks (1–${MAX_INSTRUMENTOV})`),
  odlocitveniDatum: datum.describe('dan, ko model odloča (YYYY-MM-DD); model vidi samo podatke do tega dne'),
  letaZgodovine: z.number().int().min(MIN_LET_ZGODOVINE).max(MAX_LET_ZGODOVINE)
    .describe(`koliko let zgodovine pred odločitvenim datumom vidi model (${MIN_LET_ZGODOVINE}–${MAX_LET_ZGODOVINE})`),
  konecVrednotenja: datum.describe('do kdaj se meri uspešnost (YYYY-MM-DD), vsaj 1 leto po odločitvenem datumu'),
  kapital: z.number().positive().max(MAX_KAPITAL).describe('začetni kapital v evrih'),
  modelIds: z.array(z.number().int().positive()).min(1)
    .refine(a => new Set(a).size === a.length, 'Modeli se ne smejo ponavljati')
    .describe('id-ji modelov iz list_models'),
};

export type NovEksperiment = z.infer<z.ZodObject<typeof novEksperiment>>;

/** Pravila, ki povezujejo več polj; vrne napake po poljih (prazno, če je vnos veljaven). */
export function preveriObdobje(e: Pick<NovEksperiment, 'odlocitveniDatum' | 'konecVrednotenja'>,
                               razpon?: { zacetek: string; konec: string }): Record<string, string> {
  const napake: Record<string, string> = {};
  const odl = new Date(`${e.odlocitveniDatum}T00:00:00Z`);
  const najmanjKonec = new Date(odl);
  najmanjKonec.setUTCFullYear(najmanjKonec.getUTCFullYear() + 1);
  if (new Date(`${e.konecVrednotenja}T00:00:00Z`) < najmanjKonec) {
    napake.konecVrednotenja = 'Konec vrednotenja mora biti vsaj 1 leto po odločitvenem datumu';
  }
  if (razpon && e.konecVrednotenja > razpon.konec) {
    napake.konecVrednotenja = `Najpoznejši konec vrednotenja je ${razpon.konec}`;
  }
  if (razpon && e.odlocitveniDatum < razpon.zacetek) {
    napake.odlocitveniDatum = `Podatki se začnejo ${razpon.zacetek}`;
  }
  return napake;
}

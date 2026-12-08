import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { z } from 'zod';
import { novEksperiment, preveriObdobje } from '../src/sheme.ts';

const Nov = z.object(novEksperiment);

const VELJAVEN = {
  instrumentIds: [1, 2],
  odlocitveniDatum: '2020-01-02',
  letaZgodovine: 3,
  konecVrednotenja: '2021-01-04',
  kapital: 10000,
  modelIds: [1],
};

describe('novEksperiment', () => {
  it('veljavenVnos_jeSprejet', () => {
    assert.ok(Nov.safeParse(VELJAVEN).success);
  });

  for (const [polje, vrednost] of [
    ['instrumentIds', []],
    ['instrumentIds', Array.from({ length: 21 }, (_, i) => i + 1)],
    ['instrumentIds', [1, 1]],
    ['odlocitveniDatum', '2.1.2020'],
    ['letaZgodovine', 6],
    ['letaZgodovine', 0],
    ['kapital', 0],
    ['kapital', 2_000_000_000],
    ['modelIds', []],
  ] as const) {
    it(`neveljaven_${polje}_${JSON.stringify(vrednost)}_jeZavrnjen`, () => {
      const r = Nov.safeParse({ ...VELJAVEN, [polje]: vrednost });
      assert.equal(r.success, false);
      assert.equal(r.error?.issues[0].path[0], polje);
    });
  }
});

describe('preveriObdobje', () => {
  const RAZPON = { zacetek: '2011-01-03', konec: '2026-11-04' };

  it('veljavnoObdobje_brezNapak', () => {
    assert.deepEqual(preveriObdobje(VELJAVEN, RAZPON), {});
  });

  it('konecManjKotLetoPoOdlocitvi_napaka', () => {
    const n = preveriObdobje({ odlocitveniDatum: '2020-01-02', konecVrednotenja: '2020-12-31' });
    assert.match(n.konecVrednotenja, /vsaj 1 leto/);
  });

  it('konecPoRazponu_napaka', () => {
    const n = preveriObdobje({ odlocitveniDatum: '2024-01-02', konecVrednotenja: '2027-01-04' }, RAZPON);
    assert.match(n.konecVrednotenja, /2026-11-04/);
  });

  it('odlocitevPredRazponom_napaka', () => {
    const n = preveriObdobje({ odlocitveniDatum: '2005-01-03', konecVrednotenja: '2007-01-03' }, RAZPON);
    assert.match(n.odlocitveniDatum, /2011-01-03/);
  });
});

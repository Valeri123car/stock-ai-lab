import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ApiNapaka, StocklabApi } from '../src/api.ts';
import type { Config } from '../src/config.ts';

const CONFIG: Config = {
  apiUrl: 'http://api.test',
  supabaseUrl: 'https://sb.test',
  supabaseAnonKey: 'anon',
  email: 'agent@example.com',
  geslo: 'skrivnost',
};

type Klic = { url: string; init: RequestInit };

/** Lažen fetch: prijava vrne zaporedne žetone, API odgovarja po vrsti iz seznama. */
function lazenFetch(odgovori: Array<() => Response>) {
  const klici: Klic[] = [];
  let zeton = 0;
  const fn = (async (url: string | URL, init: RequestInit = {}) => {
    klici.push({ url: String(url), init });
    if (String(url).includes('/auth/v1/token')) {
      zeton += 1;
      return Response.json({ access_token: `zeton-${zeton}`, expires_in: 3600 });
    }
    const o = odgovori.shift();
    assert.ok(o, `nepričakovan klic ${url}`);
    return o();
  }) as typeof fetch;
  return { fn, klici };
}

describe('StocklabApi', () => {
  it('get_prijaviSeInPosljeBearerZeton', async () => {
    const { fn, klici } = lazenFetch([() => Response.json([{ id: 1 }])]);
    const api = new StocklabApi(CONFIG, fn);

    const r = await api.get('/api/models');

    assert.deepEqual(r, [{ id: 1 }]);
    assert.equal(klici[0].url, 'https://sb.test/auth/v1/token?grant_type=password');
    assert.deepEqual(JSON.parse(String(klici[0].init.body)), { email: 'agent@example.com', password: 'skrivnost' });
    assert.equal((klici[1].init.headers as Record<string, string>).Authorization, 'Bearer zeton-1');
  });

  it('get_veljavenZeton_seNePrijaviZnova', async () => {
    const { fn, klici } = lazenFetch([() => Response.json([]), () => Response.json([])]);
    const api = new StocklabApi(CONFIG, fn);

    await api.get('/api/models');
    await api.get('/api/experiments');

    assert.equal(klici.filter(k => k.url.includes('/auth/')).length, 1);
  });

  it('get_potekelZeton_seZnovaPrijavi', async () => {
    let zdaj = 0;
    const { fn, klici } = lazenFetch([() => Response.json([]), () => Response.json([])]);
    const api = new StocklabApi(CONFIG, fn, () => zdaj);

    await api.get('/api/models');
    zdaj = 3600 * 1000;   // žeton (z rezervo 60 s) je potekel
    await api.get('/api/models');

    assert.equal(klici.filter(k => k.url.includes('/auth/')).length, 2);
  });

  it('get_odgovor401_seZnovaPrijaviInPonovi', async () => {
    const { fn, klici } = lazenFetch([() => new Response(null, { status: 401 }), () => Response.json({ ok: true })]);
    const api = new StocklabApi(CONFIG, fn);

    const r = await api.get('/api/experiments');

    assert.deepEqual(r, { ok: true });
    assert.equal((klici[3].init.headers as Record<string, string>).Authorization, 'Bearer zeton-2');
  });

  it('get_izpustiPraznePametre', async () => {
    const { fn, klici } = lazenFetch([() => Response.json([])]);
    const api = new StocklabApi(CONFIG, fn);

    await api.get('/api/stocks', { q: undefined });

    assert.equal(klici[1].url, 'http://api.test/api/stocks');
  });

  it('post_napaka400_vrzeApiNapakoZNapakamiPoPoljih', async () => {
    const { fn } = lazenFetch([() => Response.json(
      { message: 'Neveljaven vnos', napake: { kapital: 'Kapital mora biti večji od 0 €' } }, { status: 400 })]);
    const api = new StocklabApi(CONFIG, fn);

    await assert.rejects(api.post('/api/experiments', {}), (e: unknown) => {
      assert.ok(e instanceof ApiNapaka);
      assert.equal(e.status, 400);
      assert.equal(e.message, 'Neveljaven vnos');
      assert.deepEqual(e.napake, { kapital: 'Kapital mora biti večji od 0 €' });
      return true;
    });
  });

  it('prijava_neuspesna_sporociloNeVsebujeGesla', async () => {
    const fn = (async () => new Response('{"error":"invalid_grant"}', { status: 400 })) as typeof fetch;
    const api = new StocklabApi(CONFIG, fn);

    await assert.rejects(api.get('/api/models'), (e: unknown) => {
      assert.ok(e instanceof ApiNapaka);
      assert.match(e.message, /Prijava agentnega računa ni uspela/);
      assert.doesNotMatch(e.message, /skrivnost/);
      return true;
    });
  });
});

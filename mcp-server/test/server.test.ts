import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { ApiNapaka } from '../src/api.ts';
import { ustvariStreznik } from '../src/server.ts';

type Klic = { metoda: 'GET' | 'POST'; pot: string; arg?: unknown };

/** Lažen API: beleži klice in vrača odgovore po poti. */
function lazenApi(odgovori: Record<string, unknown>) {
  const klici: Klic[] = [];
  const odgovor = (pot: string) => {
    const o = odgovori[pot];
    if (o instanceof Error) throw o;
    return o;
  };
  return {
    klici,
    api: {
      get: async <T>(pot: string, params?: unknown) => { klici.push({ metoda: 'GET', pot, arg: params }); return odgovor(pot) as T; },
      post: async <T>(pot: string, telo?: unknown) => { klici.push({ metoda: 'POST', pot, arg: telo }); return odgovor(pot) as T; },
    },
  };
}

async function povezi(odgovori: Record<string, unknown>) {
  const { api, klici } = lazenApi(odgovori);
  const [odjemalecT, streznikT] = InMemoryTransport.createLinkedPair();
  await ustvariStreznik(api).connect(streznikT);
  const client = new Client({ name: 'test', version: '1.0.0' });
  await client.connect(odjemalecT);
  return { client, klici };
}

const besedilo = (r: Awaited<ReturnType<Client['callTool']>>) =>
  (r.content as Array<{ type: string; text: string }>)[0].text;

const NOV = {
  instrumentIds: [1, 2], odlocitveniDatum: '2020-01-02', letaZgodovine: 3,
  konecVrednotenja: '2021-01-04', kapital: 10000, modelIds: [1],
};
const RAZPON = { zacetek: '2011-01-03', konec: '2026-11-04' };

describe('MCP strežnik', () => {
  it('listTools_vrneOrodjaZaBranjeInPisanje', async () => {
    const { client } = await povezi({});

    const { tools } = await client.listTools();

    const imena = tools.map(t => t.name).sort();
    assert.deepEqual(imena, ['create_experiment', 'get_experiment', 'get_experiment_results', 'get_model_comparison',
      'list_experiments', 'list_models', 'list_stocks', 'run_experiment']);
    for (const t of tools) assert.ok(t.description && t.description.length > 30, `${t.name} nima opisa`);
    assert.equal(tools.find(t => t.name === 'list_models')?.annotations?.readOnlyHint, true);
    assert.equal(tools.find(t => t.name === 'run_experiment')?.annotations?.readOnlyHint, false);
    assert.deepEqual(tools.find(t => t.name === 'create_experiment')?.inputSchema.required?.sort(),
      ['instrumentIds', 'kapital', 'konecVrednotenja', 'letaZgodovine', 'modelIds', 'odlocitveniDatum']);
  });

  it('listStocks_iskanjeInOmejitev', async () => {
    const vsi = Array.from({ length: 5 }, (_, i) => ({ id: i + 1, ticker: `T${i}` }));
    const { client, klici } = await povezi({ '/api/stocks': vsi });

    const r = await client.callTool({ name: 'list_stocks', arguments: { iskanje: 'T', omejitev: 2 } });

    assert.deepEqual(klici[0], { metoda: 'GET', pot: '/api/stocks', arg: { q: 'T' } });
    const data = JSON.parse(besedilo(r));
    assert.equal(data.skupaj, 5);
    assert.equal(data.instrumenti.length, 2);
  });

  it('createExperiment_veljaven_posljePost', async () => {
    const { client, klici } = await povezi({ '/api/stocks/range': RAZPON, '/api/experiments': { id: 9, status: 'CAKA' } });

    const r = await client.callTool({ name: 'create_experiment', arguments: NOV });

    assert.equal(r.isError, undefined);
    assert.deepEqual(klici[1], { metoda: 'POST', pot: '/api/experiments', arg: NOV });
    assert.equal(JSON.parse(besedilo(r)).id, 9);
  });

  it('createExperiment_neveljavnaShema_neKliceApi', async () => {
    const { client, klici } = await povezi({});

    const r = await client.callTool({ name: 'create_experiment', arguments: { ...NOV, letaZgodovine: 9 } });

    assert.equal(r.isError, true);
    assert.match(besedilo(r), /letaZgodovine/);
    assert.equal(klici.length, 0);
  });

  it('createExperiment_kratkoObdobje_neUstvari', async () => {
    const { client, klici } = await povezi({ '/api/stocks/range': RAZPON });

    const r = await client.callTool({ name: 'create_experiment', arguments: { ...NOV, konecVrednotenja: '2020-06-01' } });

    assert.equal(r.isError, true);
    assert.match(besedilo(r), /vsaj 1 leto/);
    assert.ok(klici.every(k => k.metoda === 'GET'));
  });

  it('runExperiment_napakaBackenda_vrneBerljivoNapako', async () => {
    const { client } = await povezi({ '/api/experiments/5/run': new ApiNapaka(409, 'Eksperiment je že zagnan') });

    const r = await client.callTool({ name: 'run_experiment', arguments: { id: 5 } });

    assert.equal(r.isError, true);
    assert.equal(besedilo(r), 'StockLab API 409: Eksperiment je že zagnan');
  });

  it('getExperimentResults_privzetoBrezKrivulje', async () => {
    const { client } = await povezi({ '/api/experiments/5/results': {
      eksperimentId: 5, kapital: 1000, zagoni: [{ model: 'Gemma', donos: 3, odlocitve: [], vrednosti: [{ datum: 'x' }] }],
    } });

    const brez = JSON.parse(besedilo(await client.callTool({ name: 'get_experiment_results', arguments: { id: 5 } })));
    const z = JSON.parse(besedilo(await client.callTool({
      name: 'get_experiment_results', arguments: { id: 5, vkljuciKrivuljo: true } })));

    assert.equal(brez.zagoni[0].vrednosti, undefined);
    assert.equal(brez.zagoni[0].model, 'Gemma');
    assert.equal(z.zagoni[0].vrednosti.length, 1);
  });

  it('viri_podatkovniModelInRazpon', async () => {
    const { client } = await povezi({ '/api/stocks/range': RAZPON });

    const { resources } = await client.listResources();
    const model = await client.readResource({ uri: 'stocklab://podatkovni-model' });
    const razpon = await client.readResource({ uri: 'stocklab://razpon-podatkov' });

    assert.deepEqual(resources.map(r => r.uri).sort(), ['stocklab://podatkovni-model', 'stocklab://razpon-podatkov']);
    assert.match(String((model.contents[0] as { text: string }).text), /Anonimizacija/);
    assert.deepEqual(JSON.parse(String((razpon.contents[0] as { text: string }).text)), RAZPON);
  });
});

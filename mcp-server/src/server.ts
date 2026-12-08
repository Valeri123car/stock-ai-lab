import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { ApiNapaka, type StocklabApi } from './api.ts';
import {
  idEksperimenta, iskanjeInstrumentov, novEksperiment, preveriObdobje, rezultatiEksperimenta,
} from './sheme.ts';
import { PODATKOVNI_MODEL } from './viri.ts';

type Api = Pick<StocklabApi, 'get' | 'post'>;

interface Razpon { zacetek: string; konec: string }
interface Instrument { id: number; ticker: string; ime: string; tip: string }
interface Rezultati {
  eksperimentId: number;
  kapital: number;
  zagoni: Array<{ vrednosti?: unknown[] } & Record<string, unknown>>;
}

const json = (data: unknown): CallToolResult => ({
  content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
});

const napaka = (sporocilo: string): CallToolResult => ({ isError: true, content: [{ type: 'text', text: sporocilo }] });

/** Napako backenda pretvori v berljiv rezultat orodja, da agent lahko popravi vnos in poskusi znova. */
async function varno(fn: () => Promise<CallToolResult>): Promise<CallToolResult> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ApiNapaka) {
      const polja = Object.entries(e.napake).map(([k, v]) => `- ${k}: ${v}`).join('\n');
      return napaka(`StockLab API ${e.status}: ${e.message}${polja ? `\n${polja}` : ''}`);
    }
    return napaka(`Klic StockLab API ni uspel: ${e instanceof Error ? e.message : String(e)}`);
  }
}

const BRANJE = { readOnlyHint: true, openWorldHint: true } as const;

export function ustvariStreznik(api: Api): McpServer {
  const server = new McpServer({ name: 'stocklab', version: '0.1.0' });

  // ---------- orodja za branje ----------

  server.registerTool('list_stocks', {
    title: 'Seznam instrumentov',
    description: 'Poišče instrumente (delnice, ETF), ki jih lahko uporabiš v eksperimentu. Vrne id, ticker, ime in tip. '
      + 'id-je potrebuješ za create_experiment.',
    inputSchema: iskanjeInstrumentov,
    annotations: BRANJE,
  }, async ({ iskanje, omejitev }) => varno(async () => {
    const vsi = await api.get<Instrument[]>('/api/stocks', { q: iskanje });
    return json({ skupaj: vsi.length, instrumenti: vsi.slice(0, omejitev) });
  }));

  server.registerTool('list_models', {
    title: 'Seznam modelov',
    description: 'Vrne aktivne LLM modele (id, ime, placljiv). Brezplačni modeli ne porabijo denarja na OpenRouterju. '
      + 'id-je potrebuješ za create_experiment.',
    inputSchema: {},
    annotations: BRANJE,
  }, async () => varno(async () => json(await api.get('/api/models'))));

  server.registerTool('list_experiments', {
    title: 'Moji eksperimenti',
    description: 'Vrne eksperimente agentnega računa, najnovejši prvi: status, obdobje, kapital, modeli in najboljši donos.',
    inputSchema: {},
    annotations: BRANJE,
  }, async () => varno(async () => json(await api.get('/api/experiments'))));

  server.registerTool('get_experiment', {
    title: 'Stanje eksperimenta',
    description: 'Vrne podrobnosti in status eksperimenta ter vsakega zagona (CAKA, V_TEKU, KONCANO, NEUSPESNO) '
      + 'z metrikami končanih zagonov. Uporabi za spremljanje po run_experiment.',
    inputSchema: idEksperimenta,
    annotations: BRANJE,
  }, async ({ id }) => varno(async () => json(await api.get(`/api/experiments/${id}`))));

  server.registerTool('get_experiment_results', {
    title: 'Rezultati eksperimenta',
    description: 'Vrne rezultate končanega eksperimenta: za vsak model donos in odločitve (KUPI/NE_KUPI) po instrumentih '
      + 'z utemeljitvami, razkritimi tickerji in dejanskim donosom. Nekončan eksperiment vrne napako 409.',
    inputSchema: rezultatiEksperimenta,
    annotations: BRANJE,
  }, async ({ id, vkljuciKrivuljo }) => varno(async () => {
    const r = await api.get<Rezultati>(`/api/experiments/${id}/results`);
    if (vkljuciKrivuljo) return json(r);
    return json({ ...r, zagoni: r.zagoni.map(({ vrednosti: _vrednosti, ...z }) => z) });
  }));

  server.registerTool('get_model_comparison', {
    title: 'Primerjava modelov',
    description: 'Lestvica modelov čez vse končane eksperimente agentnega računa (US-09): število eksperimentov, '
      + 'povprečni donos, povprečni delež pravilnih odločitev in eksperimenti posameznega modela.',
    inputSchema: {},
    annotations: BRANJE,
  }, async () => varno(async () => json(await api.get('/api/experiments/model-comparison'))));

  // ---------- orodja za pisanje ----------

  server.registerTool('create_experiment', {
    title: 'Nov eksperiment',
    description: 'Ustvari eksperiment s statusom CAKA (še ne kliče modelov). Pred tem z list_stocks in list_models '
      + 'pridobi id-je, razpon datumov pa iz vira stocklab://razpon-podatkov. Agentni račun mora imeti shranjen '
      + 'OpenRouter ključ. Zaženeš ga z run_experiment.',
    inputSchema: novEksperiment,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  }, async (vnos) => varno(async () => {
    const razpon = await api.get<Razpon>('/api/stocks/range');
    const napake = preveriObdobje(vnos, razpon);
    if (Object.keys(napake).length > 0) {
      return napaka(`Neveljaven vnos:\n${Object.entries(napake).map(([k, v]) => `- ${k}: ${v}`).join('\n')}`);
    }
    return json(await api.post('/api/experiments', vnos));
  }));

  server.registerTool('run_experiment', {
    title: 'Zaženi eksperiment',
    description: 'Zažene eksperiment s statusom CAKA: modeli v ozadju odločajo (10–60 s na model). PORABI KREDIT '
      + 'OpenRouter ključa agentnega računa, pri plačljivih modelih tudi denar. Vrne takoj; stanje spremljaj z '
      + 'get_experiment, rezultate preberi z get_experiment_results. Ponoven zagon vrne 409.',
    inputSchema: idEksperimenta,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  }, async ({ id }) => varno(async () => json(await api.post(`/api/experiments/${id}/run`))));

  // ---------- viri ----------

  server.registerResource('podatkovni-model', 'stocklab://podatkovni-model', {
    title: 'Podatkovni model in pravila StockLab',
    description: 'Entitete, statusi, metrike, anonimizacija (ADR 0005) in omejitve pri ustvarjanju eksperimenta.',
    mimeType: 'text/markdown',
  }, async (uri) => ({ contents: [{ uri: uri.href, mimeType: 'text/markdown', text: PODATKOVNI_MODEL }] }));

  server.registerResource('razpon-podatkov', 'stocklab://razpon-podatkov', {
    title: 'Razpon cenovnih podatkov',
    description: 'Prvi in zadnji dan, za katerega so v bazi cene; določa dovoljene datume eksperimenta.',
    mimeType: 'application/json',
  }, async (uri) => {
    const razpon = await api.get<Razpon>('/api/stocks/range');
    return { contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(razpon) }] };
  });

  return server;
}

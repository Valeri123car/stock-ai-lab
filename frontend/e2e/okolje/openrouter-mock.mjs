// Lažni OpenRouter za E2E-teste: backend ga kliče namesto https://openrouter.ai/api/v1
// (nastavitev openrouter.base-url). Ne porabi kredita in vrača vedno enake odločitve.
//
//   GET  /key               200 za vsak ključ, 401 za ključ, ki vsebuje "neveljaven"
//   POST /chat/completions  za vsako oznako iz prompta odločitev: KUPI za lihe, NE_KUPI za sode po vrsti
import { createServer } from 'node:http';

const PORT = Number(process.env.OPENROUTER_MOCK_PORT ?? 4010);

function json(res, status, telo) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(telo));
}

/** Oznake instrumentov iz uporabniškega sporočila (vrstice "S001 | donos ..."). */
export function oznake(prompt) {
  return [...prompt.matchAll(/^(\S+) \| donos/gm)].map(m => m[1]);
}

export function odgovor(prompt) {
  const odlocitve = oznake(prompt).map((oznaka, i) => ({
    oznaka,
    odlocitev: i % 2 === 0 ? 'KUPI' : 'NE_KUPI',
    utemeljitev: `E2E: ${i % 2 === 0 ? 'stabilna rast' : 'prevelika nihajnost'} za ${oznaka}.`,
  }));
  return JSON.stringify({ odlocitve });
}

const streznik = createServer((req, res) => {
  const avtorizacija = req.headers.authorization ?? '';

  if (req.method === 'GET' && req.url === '/key') {
    if (avtorizacija.includes('neveljaven')) return json(res, 401, { error: { message: 'Invalid key', code: 401 } });
    return json(res, 200, { data: { label: 'e2e' } });
  }

  if (req.method === 'POST' && req.url === '/chat/completions') {
    let telo = '';
    req.on('data', kos => { telo += kos; });
    req.on('end', () => {
      const zahtevek = JSON.parse(telo);
      const uporabnisko = zahtevek.messages.find(m => m.role === 'user')?.content ?? '';
      json(res, 200, { choices: [{ message: { role: 'assistant', content: odgovor(uporabnisko) } }] });
    });
    return undefined;
  }

  return json(res, 404, { error: { message: `Ni poti ${req.method} ${req.url}` } });
});

streznik.listen(PORT, () => console.log(`Lažni OpenRouter posluša na http://localhost:${PORT}`));

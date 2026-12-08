# StockLab MCP strežnik

MCP strežnik, prek katerega kodirni agent (npr. Claude Code) uporablja StockLab: poišče instrumente in modele,
ustvari in zažene eksperiment ter prebere rezultate. Strežnik kliče obstoječi REST API backenda; do baze ne dostopa.
Narejen je z uradnim [TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk), teče lokalno prek stdio.
Odločitev: [ADR 0012](../docs/adr/0012-mcp-streznik-z-agentnim-racunom.md).

## Orodja

| Orodje | Vrsta | Argumenti | Kaj naredi |
|---|---|---|---|
| `list_stocks` | branje | `iskanje?` (≤ 50 znakov), `omejitev` (1–200, privzeto 50) | instrumenti (id, ticker, ime, tip) |
| `list_models` | branje | – | aktivni LLM modeli (id, ime, plačljiv) |
| `list_experiments` | branje | – | eksperimenti agentnega računa z najboljšim donosom |
| `get_experiment` | branje | `id` | status eksperimenta in vsakega zagona, metrike |
| `get_experiment_results` | branje | `id`, `vkljuciKrivuljo` (privzeto `false`) | odločitve z utemeljitvami, razkriti tickerji, donosi |
| `get_model_comparison` | branje | – | lestvica modelov čez eksperimente (US-09, PR #12) |
| `create_experiment` | pisanje | `instrumentIds` (1–20), `odlocitveniDatum`, `letaZgodovine` (1–5), `konecVrednotenja`, `kapital` (> 0), `modelIds` | ustvari eksperiment s statusom CAKA |
| `run_experiment` | pisanje | `id` | zažene eksperiment v ozadju; **porabi kredit OpenRouter** |

Vhod vsakega orodja preveri shema `zod` (tipi, meje, datum `YYYY-MM-DD`, brez ponavljanja id-jev).
`create_experiment` pred klicem API preveri še, da je konec vrednotenja vsaj 1 leto po odločitvenem datumu in da sta
oba datuma znotraj razpona podatkov. Napake backenda (400 z napakami po poljih, 404, 409) vrne agentu kot berljivo
napako orodja (`isError`), da lahko vnos popravi.

## Viri

| URI | Vsebina |
|---|---|
| `stocklab://podatkovni-model` | entitete in povezave, statusi, pomen metrik, pravila anonimizacije (ADR 0005), omejitve eksperimenta |
| `stocklab://razpon-podatkov` | prvi in zadnji dan s cenami (živo iz `GET /api/stocks/range`), za izbiro datumov |

## Poverilnice

Strežnik se prijavi kot **ločen agentni račun** prek obstoječe prijave Supabase (e-pošta in geslo) in pošilja
dobljeni JWT backendu. Žeton hrani samo v pomnilniku, ga obnovi pred potekom in ob odgovoru 401.

1. V Supabase: **Authentication → Users → Add user → Create new user**, npr. `stocklab-agent@...`, z geslom in
   označenim **Auto Confirm User**.
2. Za `create_experiment` in `run_experiment` se v aplikaciji enkrat prijavi z agentnim računom in v **Nastavitvah**
   shrani OpenRouter ključ (lahko ločen ključ z nizko omejitvijo porabe).
3. Nastavi okoljske spremenljivke (predloga: [.env.example](.env.example)). V Windows trajno:

   ```powershell
   setx STOCKLAB_API_URL "http://localhost:8080"          # ali https://stocklab-backend-latest.onrender.com
   setx STOCKLAB_SUPABASE_URL "https://<projekt>.supabase.co"
   setx STOCKLAB_SUPABASE_ANON_KEY "<javni anon ključ, enak VITE_SUPABASE_ANON_KEY>"
   setx STOCKLAB_AGENT_EMAIL "stocklab-agent@..."
   setx STOCKLAB_AGENT_PASSWORD "<geslo>"
   ```

   Nato znova zaženi VS Code oziroma terminal, da novi procesi vidijo spremenljivke.

Poverilnic ni v repozitoriju: `.mcp.json` vsebuje samo sklice `${...}`, `.env` je v `.gitignore`.

## Zagon

Potrebuje Node 22.18 ali novejši (TypeScript se izvaja neposredno, brez gradnje).

```bash
cd mcp-server
npm ci
npm start            # stdio; sporočila o stanju gredo na stderr, stdout je za protokol MCP
```

Z datoteko `.env` namesto sistemskih spremenljivk: `node --env-file=.env src/index.ts`.
Brez potrebnih spremenljivk se strežnik ustavi in našteje, katere manjkajo (vrednosti ne izpiše).

Preverjanje:

```bash
npm test             # node --test: odjemalec API (prijava, 401), sheme, orodja in viri prek MCP odjemalca v pomnilniku
npm run typecheck    # tsc
npm run lint         # oxlint
```

Ročno preizkušanje z [MCP Inspector](https://github.com/modelcontextprotocol/inspector):
`npx @modelcontextprotocol/inspector node src/index.ts`.

## Uporaba z agentom

Strežnik je v korenski [`.mcp.json`](../.mcp.json) pod imenom `stocklab`. Claude Code ga ob zagonu v korenu
repozitorija naloži sam (ob prvi uporabi vpraša za odobritev projektnega MCP strežnika); stanje preveriš z `/mcp`.

Primer naloge, ki zahteva več klicev orodij:

> Z MCP strežnikom stocklab ustvari eksperiment s petimi velikimi tehnološkimi delnicami (AAPL, MSFT, NVDA, GOOGL,
> AMZN), odločitveni datum 2021-01-04, 3 leta zgodovine, konec vrednotenja 2023-01-03, kapital 10.000 € in enim
> brezplačnim modelom. Zaženi ga, počakaj, da se konča, in mi povzemi, katere delnice je model kupil in zakaj.

Agent pri tem pokliče:

1. `list_stocks` (večkrat ali z iskanjem) → id-ji petih delnic,
2. `list_models` → id brezplačnega modela,
3. prebere vir `stocklab://razpon-podatkov` (po potrebi),
4. `create_experiment` → eksperiment #N s statusom CAKA,
5. `run_experiment` → status V_TEKU,
6. `get_experiment` (nekajkrat, dokler ni KONCANO),
7. `get_experiment_results` → odločitve KUPI/NE_KUPI z utemeljitvami in donosi.

Krajša naloga samo z branjem: *»Kateri model ima v mojih eksperimentih najboljši povprečni donos in v katerih
eksperimentih je sodeloval?«* → `list_experiments`, `get_model_comparison`, `get_experiment_results`.

Zapis dejanske uporabe je v opisu PR-ja s tem strežnikom.

## Struktura

| Pot | Vsebina |
|---|---|
| `src/index.ts` | vstopna točka (stdio) |
| `src/server.ts` | registracija orodij in virov |
| `src/api.ts` | odjemalec StockLab API s prijavo agentnega računa |
| `src/sheme.ts` | sheme `zod` za vhod orodij in preverjanje obdobja |
| `src/config.ts` | branje okoljskih spremenljivk |
| `src/viri.ts` | besedilo vira s podatkovnim modelom |
| `test/` | testi (`node --test`) |

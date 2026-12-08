/** Besedilo vira stocklab://podatkovni-model: kontekst, ki ga agent potrebuje za smiselno uporabo orodij. */
export const PODATKOVNI_MODEL = `# StockLab – podatkovni model in pravila

StockLab preverja, kako dobro se LLM modeli odločajo o naložbah: model ob preteklem odločitvenem datumu za vsak
instrument odloči KUPI ali NE_KUPI, sistem pa z realnimi kasnejšimi cenami izračuna uspešnost.

## Entitete (kot jih vrača API)

| Entiteta | Polja | Opomba |
|---|---|---|
| Instrument (stock) | id, ticker, ime, tip (DELNICA, ETF …) | ~200 instrumentov, dnevne cene ~15 let |
| Model | id, ime, placljiv | aktivni LLM modeli prek OpenRouterja |
| Eksperiment | id, odlocitveniDatum, letaZgodovine, konecVrednotenja, kapital, status, instrumenti, zagoni | pripada uporabniku, ki ga je ustvaril |
| Zagon | id, modelId, model, status, napaka, koncnaVrednost, zasluzek, donos, cagr, delezPravilnih | en zagon na model v eksperimentu |
| Odločitev | oznaka, ticker, ime, odlocitev (KUPI/NE_KUPI), utemeljitev, donos, pravilna | ena na instrument v zagonu |

Povezave: Eksperiment 1:N Zagon, Zagon N:1 Model, Zagon 1:N Odločitev, Odločitev N:1 Instrument,
Eksperiment N:M Instrument.

## Statusi

CAKA (ustvarjen, ne zagnan) → V_TEKU (modeli odločajo, običajno 10–60 s na model) → KONCANO ali NEUSPESNO.
Status eksperimenta in vsakega zagona se spremlja posebej; eksperiment je KONCANO, ko so končani vsi zagoni.

## Metrike (vse v %, razen zneskov v €)

- **donos**: (končna vrednost − kapital) / kapital.
- **cagr**: povprečna letna rast med odločitvenim datumom in koncem vrednotenja.
- **delezPravilnih**: delež odločitev, kjer je KUPI pri instrumentu z donosom > 0 ali NE_KUPI pri donosu ≤ 0.
- Kapital se enakomerno razdeli med instrumente z odločitvijo KUPI; brez nakupa ostane nespremenjen.

## Anonimizacija (ADR 0005)

Model med odločanjem ne vidi tickerjev, imen, koledarskih datumov ali cen po odločitvenem datumu: instrumenti so
označeni z anonimnimi oznakami (npr. S042), časovna os je relativna. Pravi tickerji in imena se razkrijejo šele v
rezultatih po koncu zagona. Agent, ki uporablja ta strežnik, naj v utemeljitvah ali poročilih te ločitve ne briše.

## Omejitve pri ustvarjanju eksperimenta

- 1–20 instrumentov, 1–5 let zgodovine, kapital > 0 € in ≤ 1 milijarda €.
- Konec vrednotenja vsaj 1 leto po odločitvenem datumu; oba znotraj razpona podatkov (vir stocklab://razpon-podatkov).
- Pred odločitvenim datumom mora biti za vsak instrument dovolj zgodovine (letaZgodovine).
- Uporabnik mora imeti v nastavitvah shranjen OpenRouter ključ; zagon (run_experiment) porabi njegov kredit,
  pri plačljivih modelih tudi denar.

## Dostop

Vsak uporabnik vidi samo svoje eksperimente; tuj ali neobstoječ eksperiment vrne 404. Rezultatov ni mogoče urejati.
`;

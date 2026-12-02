# 001 – Tehnični načrt

Specifikacija: [spec.md](spec.md). Odločitev o API: [ADR 0010](../../adr/0010-rezultati-eksperimenta-ob-branju.md).

## API

`GET /api/experiments/{id}/results` (zaščiteno z obstoječim pravilom `/api/experiments/**`)

```json
{
  "eksperimentId": 5,
  "kapital": 10000.00,
  "zagoni": [
    {
      "zagonId": 10,
      "model": "Gemma",
      "donos": 25.00,
      "odlocitve": [
        { "stockId": 1, "oznaka": "S042", "ticker": "AAPL", "ime": "Apple Inc.",
          "odlocitev": "KUPI", "utemeljitev": "...", "donos": 50.00, "pravilna": true }
      ],
      "vrednosti": [ { "datum": "2018-01-02", "vrednost": 10000.00 } ]
    }
  ]
}
```

| Primer | Odgovor |
|---|---|
| brez žetona | 401 |
| tuj ali neobstoječ eksperiment | 404 |
| status `CAKA` ali `V_TEKU` | 409 |
| `KONCANO` ali `NEUSPESNO` | 200, v `zagoni` samo zagoni s statusom `KONCANO`, po donosu padajoče |

## Backend

| Datoteka | Naloga |
|---|---|
| `service/PortfeljSerija.java` (nova) | čist izračun vrednosti portfelja skozi čas: tedenske točke od odločitvenega datuma in zadnja točka na koncu vrednotenja; kapital enakomerno med `KUPI`; zadnja znana cena (`TreeMap.floorEntry`) |
| `service/RezultatiService.java` (nova) | `@Transactional(readOnly = true)`; lastništvo prek `findByIdAndUporabnikId`; 409 pred zaključkom; cene vsakega kupljenega instrumenta prebere enkrat |
| `dto/RezultatiDto.java` (nova) | zapisi odgovora |
| `controller/ExperimentController.java` | nova metoda `results` |

Brez migracij, brez novih odvisnosti, brez sprememb `SecurityConfig`.

Skladnost z US-07: začetna cena se prebere z isto poizvedbo kot v `EvaluationService` (zadnja znana na odločitveni
dan ali pred njim, tudi če je to vikend), nato se dodajo cene do konca vrednotenja. Zato se zadnja točka krivulje
ujema s `koncnaVrednost` na cent; to preverja test.

`ExperimentControllerTest` dobi `@MockitoBean RezultatiService`, ker controller dobi novo odvisnost.

## Frontend

| Datoteka | Naloga |
|---|---|
| `types/types.ts`, `api/client.ts` | tipi in `api.experimentResults(id)` |
| `utils/rezultati.ts` (nova) | razvrščanje po donosu in nastavitve grafa ECharts (testirano) |
| `components/RezultatiEksperimenta.tsx` (nova) | graf in odločitve po modelih |
| `pages/ExperimentPage.tsx`, `pages/Experiment.css` | razvrščena tabela, nalaganje rezultatov po statusu `KONCANO` |

## Testi

| Kriterij | Test |
|---|---|
| K1 | `rezultati.test.ts`: razvrstitev, modeli brez rezultata na koncu |
| K2, K3 | `RezultatiServiceTest`: odločitve, oznaka, ticker, ime, donos, pravilnost |
| K4 | `PortfeljSerijaTest`: ročni izračun, vikend, brez nakupa, ujemanje z `Vrednotenje`; `rezultati.test.ts`: serije grafa |
| K5, K6 | `ExperimentControllerTest`: 401, 404, 200, `PUT` ni dovoljen |
| K7 | `RezultatiServiceTest` in `ExperimentControllerTest`: 409 |

## Tveganja

- Supabase ni dosegljiv, zato preizkus s produkcijskimi podatki ni mogoč; celotno pot preverimo lokalno
  (PostgreSQL s testnimi podatki ali nadomestni API) in vmesnik v brskalniku.
- Pri dolgem obdobju (15 let) ima krivulja okoli 780 točk na model; za ECharts ni težava.

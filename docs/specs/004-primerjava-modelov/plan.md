# 004 – Tehnični načrt

Specifikacija: [spec.md](spec.md). Sprememba sheme ni potrebna: donos in delež pravilnih sta že shranjena pri zagonu
(`zagon.donos`, `zagon.delez_pravilnih`), zato ADR 0010 (izračun ob branju) tu ne velja: krivulj ne potrebujemo.

## API

`GET /api/experiments/model-comparison` (prijava obvezna; pravilo `/api/experiments/**` že obstaja, novo pravilo
v `SecurityConfig` ni potrebno). Dobesedna pot ima v Springu prednost pred `/{id}`.

```json
[
  {
    "modelId": 3,
    "model": "Llama 3.3 70B",
    "steviloEksperimentov": 2,
    "povprecniDonos": 4.15,
    "povprecniDelezPravilnih": 62.50,
    "eksperimenti": [
      { "id": 6, "odlocitveniDatum": "2020-01-02", "konecVrednotenja": "2021-01-04", "donos": 6.30 }
    ]
  }
]
```

## Backend

| Datoteka | Naloga |
|---|---|
| `service/PrimerjavaModelov.java` (nov, brez baze, vzor `Vrednotenje`) | iz seznama zagonov združi po modelu: število različnih eksperimentov, povprečni donos, povprečni delež pravilnih (2 decimalki, `HALF_UP`; delež brez vrednosti se ne šteje v povprečje deleža); razvrsti padajoče po donosu; eksperimenti modela najnovejši prvi |
| `PrimerjavaModelovTest` (nov) | povprečje čez več eksperimentov, filtriranje nekončanih in zagonov brez donosa, prazen vhod, razvrščanje, en model v istem eksperimentu ni štet dvakrat |
| `repository/ZagonRepository.java` | `findByEksperimentUporabnikIdAndStatus(UUID, Status)` z `@EntityGraph` za model in eksperiment |
| `dto/PrimerjavaModelaDto.java` (nov) | `record` z gnezdenim `EksperimentModelaDto`, statična `from(...)` |
| `service/ExperimentService.java` | `primerjavaModelov(Jwt)`: zagoni uporabnika → `PrimerjavaModelov` → DTO |
| `controller/ExperimentController.java` | `@GetMapping("/model-comparison")` |
| `ExperimentControllerTest` | `primerjavaModelov_brezZetona_vrne401`, `primerjavaModelov_prijavljen_vrne200` (oblika JSON) |

## Frontend

| Datoteka | Naloga |
|---|---|
| `types/types.ts` | `PrimerjavaModela`, `EksperimentModela` |
| `api/client.ts` | `api.modelComparison()` (+ test v `client.test.ts`) |
| `pages/ModelsPage.tsx`, `pages/Models.css` (nova) | lestvica, razpiranje vrstice (K4), prazno stanje in poziv k prijavi (K7) |
| `App.tsx`, `components/Header.tsx` | pot `/modeli`, povezava »Modeli« za prijavljene |
| `utils/modeli.ts` (+ test) | sklanjatev »eksperiment(a/i/ov)«, delež brez predznaka; donos s predznakom iz obstoječega `utils/format.ts` |

## Dokumentacija

`docs/05` (US-09 ✅), `docs/02` (F9 v celoti), `README.md`, če našteva strani.

## Preverjanje

Checkstyle in testi v backendu; oxlint, Vitest in gradnja v frontendu; brskalnik (Playwright) z lokalnim backendom:
lestvica, razpiranje modela, klik na eksperiment.

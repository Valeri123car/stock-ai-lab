---
name: pisanje-testov
description: Uporabi, ko pišeš ali popravljaš teste v StockLab (JUnit in MockMvc v backendu, Vitest v frontendu), tudi pred implementacijo nove funkcionalnosti ali popravkom napake.
---

# Pisanje testov po konvencijah projekta

## Potek

1. Za vsak pogoj sprejemljivosti iz zgodbe ali `spec.md` napiši vsaj en test.
2. Najprej test, ki pade iz pravega razloga, nato najmanjša implementacija, da uspe.
3. Testi ne smejo potrebovati baze, omrežja, OpenRouterja ali Supabase (v CI jih ni).

## Backend (`backend/src/test/java`, isti paket kot razred)

| Kaj testiraš | Kako | Vzor |
|---|---|---|
| čist izračun | navaden JUnit + AssertJ | `VrednotenjeTest` |
| service z repozitoriji | `@ExtendWith(MockitoExtension.class)`, repozitoriji `@Mock` | `StockServiceTest`, `SnapshotServiceTest` |
| endpoint in dostop | `@WebMvcTest` + `@Import(SecurityConfig.class)`, `@MockitoBean JwtDecoder` | `predloga-ControllerTest.java` |

- Ime: `metoda_pogoj_rezultat` (`najdi_tuj_vrne404`).
- Entitete imajo zaščitene konstruktorje: v testih servisov jih nadomesti z `mock(...)`. Vrednost drugega mocka
  preberi v spremenljivko **pred** `when(...).thenReturn(...)`, sicer Mockito javi `UnfinishedStubbing`.
- `BigDecimal` primerjaj z `isEqualByComparingTo("1500.00")`.
- Pričakovane vrednosti izračunaj ročno in izračun zapiši v komentar.
- Zagon: `./mvnw -B -ntp test "-Dtest=ImeTesta"`, na koncu vsi brez `StocklabApplicationTests`.

## Frontend (`frontend/src/**/*.test.ts`)

- Vitest teče v okolju `node` in zajame samo `*.test.ts`. Komponent ne testiramo z DOM-om: logiko za prikaz
  (razvrščanje, oblikovanje, priprava podatkov za graf) izloči v `utils/*.ts` in testiraj tam.
- API klient: `vi.mock('../config/supabase')` in `vi.stubGlobal('fetch', ...)`, vzor `api/client.test.ts`.
- `sl-SI` vstavi nedeljive presledke: pred primerjavo `s.replace(/\s/g, ' ')`. Tisočice loči šele od petih števk
  (`1500,00 €`, a `15.000,00 €`).
- Zagon: `npm test`, na koncu `npm run coverage`.

## Česa ne delaj

- Ne briši, ne preskakuj (`@Disabled`, `it.skip`) in ne rahljaj testa, da bi bil zelen.
- Ne testiraj, da mock vrne, kar si mu nastavil; testiraj vedenje.

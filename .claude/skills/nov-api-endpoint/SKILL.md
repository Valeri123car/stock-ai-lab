---
name: nov-api-endpoint
description: Uporabi, ko dodajaš novo REST končno točko ali spreminjaš odgovor obstoječe v StockLab backendu (controller, DTO, service, pravilo v SecurityConfig, testi in tip v frontendu).
---

# Nova API končna točka

Pred začetkom preberi ustrezno uporabniško zgodbo (`docs/05-uporabniske-zgodbe.md`) in ADR 0008 (plasti).
Vzor: `ExperimentController` → `ExperimentService` → `ExperimentDto` → `ExperimentControllerTest`.

## Koraki (v tem vrstnem redu)

1. **Pogodba.** Določi metodo, pot (`/api/...`), obliko odgovora, kdo sme klicati in napake (400, 401, 404, 409).
2. **Test controllerja najprej** (skill `pisanje-testov`, predloga `predloga-ControllerTest.java`). Najmanj:
   uspeh, brez žetona → 401 (za zaščitene), tuj ali neobstoječ vir → 404. Poženi in preveri, da pade.
3. **DTO** v `dto/`: `record` s statično `from(...)`. Nikoli ne vračaj entitet. Preveri, da DTO ne razkrije
   podatkov, ki jih uporabnik še ne sme videti (npr. tickerji ob anonimnih oznakah pred koncem zagona).
4. **Service** v `service/`: `@Transactional(readOnly = true)` za branje. Lazy zveze preslikaj v DTO znotraj
   transakcije (`spring.jpa.open-in-view=false`). Lastništvo preveri v poizvedbi (`findByIdAndUporabnikId`).
   Izračune brez baze loči v čist razred in jih testiraj posebej.
5. **Controller** v `controller/`: samo preslikava HTTP → service. Uporabnik pride iz
   `@AuthenticationPrincipal Jwt jwt`.
6. **SecurityConfig:** preveri, da pot pokriva pravilo; brez njega je `denyAll`. Obstoječih pravil ne rahljaj.
7. **Frontend:** tip v `types/types.ts`, funkcija v `api/client.ts`, test v `client.test.ts`.
8. **Preveri:** `./mvnw -B -ntp checkstyle:check` in `./mvnw -B -ntp test "-Dtest=!StocklabApplicationTests"`;
   v `frontend/`: `npm run lint`, `npm test`, `npm run build`.

## Pogoste napake

| Napaka | Posledica / rešitev |
|---|---|
| Manjka pravilo v `SecurityConfig` | 401/403 namesto odgovora |
| `LazyInitializationException` | preslikava v DTO je izven transakcije |
| `@WebMvcTest` brez `@Import(SecurityConfig.class)` | test ne preverja pravih pravil dostopa |
| Sprememba sheme | nova migracija `V<n>__`, najprej vprašaj uporabnika |

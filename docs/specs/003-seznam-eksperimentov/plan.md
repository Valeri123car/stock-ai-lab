# 003 – Tehnični načrt

Specifikacija: [spec.md](spec.md). Sprememba sheme ni potrebna: donos je že shranjen pri zagonu (`zagon.donos`).

## Backend

| Datoteka | Naloga |
|---|---|
| `dto/ExperimentSummaryDto.java` | novi polji `najboljsiDonos` (`BigDecimal`, lahko `null`) in `najboljsiModel` (`String`, lahko `null`): zagon z največjim donosom med končanimi zagoni; izračun v `from(...)` znotraj obstoječe transakcije `ExperimentService.moji` |
| `ExperimentSummaryDtoTest` (nov) | najboljši med več zagoni, zagoni brez donosa se prezrejo, brez končanih zagonov `null` |
| `ExperimentControllerTest` | `moji_prijavljen_vrne200ZNajboljsimDonosom` (oblika JSON) |

Pravilo v `SecurityConfig` že obstaja (`/api/experiments/**` zahteva prijavo); `moji` že filtrira po uporabniku.

## Frontend

| Datoteka | Naloga |
|---|---|
| `types/types.ts` | `ExperimentSummary`: `najboljsiDonos`, `najboljsiModel` |
| `utils/eksperimenti.ts` (+ test) | `STATUS` (oznake statusov, premaknjene iz `ExperimentPage`), `obdobje(od, do)` |
| `pages/ExperimentsPage.tsx`, `Experiments.css` (nova) | seznam, prazno stanje, poziv k prijavi |
| `App.tsx`, `components/Header.tsx` | pot `/eksperimenti`, povezava »Eksperimenti« |
| `pages/ExperimentPage.tsx` | uporabi skupni `STATUS` |
| `pages/Experiment.css` | prelom dolgega sporočila o napaki (K7) |

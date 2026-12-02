# 001 – Naloge

Iz [plan.md](plan.md). Pri vsaki nalogi: najprej test, ki pade, nato implementacija.

- [x] T1 `PortfeljSerija`: test z ročnim izračunom, vikendom, brez nakupa in ujemanjem z `Vrednotenje`; implementacija
- [x] T2 `RezultatiDto` in `RezultatiService`: test (odločitve, razkritje, razvrstitev, 404, 409); implementacija
- [x] T3 `GET /api/experiments/{id}/results`: test controllerja (200, 401, 404, 409, `PUT` ni dovoljen); implementacija
- [x] T4 Frontend: tipi, `api.experimentResults`, test klienta
- [x] T5 `utils/rezultati.ts`: test razvrščanja in nastavitev grafa; implementacija
- [x] T6 `RezultatiEksperimenta` in `ExperimentPage`: graf, odločitve, razvrščena tabela
- [x] T7 Preverjanje: Checkstyle, testi, oxlint, gradnja; preizkus v brskalniku (Playwright MCP)
- [x] T8 Dokumentacija: stanje US-08 v README, `docs/02`, `docs/05`, `docs/07`

## Preverjanje (T7)

- Testi: backend 81, frontend 25; Checkstyle, oxlint in gradnja brez napak.
- Od konca do konca: začasni PostgreSQL (Docker) z izmišljenimi cenami, pravi backend, nadomestek za Supabase JWKS in
  OpenRouter. Odločitveni datum na soboto; zadnja točka krivulje je enaka `koncnaVrednost`; preverjeni 200, 401, 404,
  405 in 409.
- Vmesnik: Playwright MCP in Microsoft Edge. Popravljeno: odrezana oznaka referenčne črte, angleški zapis na osi,
  lomljenje celic. Posnetek z demo podatki:

![Rezultati eksperimenta z demo podatki](rezultati-demo.png)

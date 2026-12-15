---
status: "sprejeto"
date: 2026-12-15
---

# E2E-testi s Playwright v izoliranem okolju CI

## Kontekst in problem

Glavne uporabniške tokove (prijava, ključ OpenRouter, ustvarjanje in zagon eksperimenta, rezultati) moramo ob vsakem
pull requestu v `main` preveriti v pravem brskalniku, ob neuspehu pa shraniti videoposnetek. Lokalni profil `local`
bere produkcijsko bazo, zagon eksperimenta pa kliče OpenRouter in porabi kredit (ADR 0006). Testi zato ne smejo pisati
v produkcijo ne klicati pravih modelov, prijava pa mora ostati prava (Supabase JWT, ADR 0004 in 0011).

## Dejavniki odločitve

* Testi ne smejo spremeniti podatkov demo računa v produkciji in ne smejo porabiti kredita.
* Ponovljiv rezultat: enaki podatki ob vsakem zagonu, brez hladnega zagona Renderja.
* Videoposnetek neuspelega testa brez dodatnih orodij.
* Ekipa že piše TypeScript (frontend, MCP strežnik).

## Obravnavane alternative

* Playwright proti izoliranemu okolju v CI (Postgres + testni podatki, backend iz JAR-a, lažni OpenRouter)
* Playwright proti produkciji (Render + Supabase baza)
* Cypress
* Playwright s prestrezanjem API klicev v brskalniku (`page.route`)

## Odločitev

Izbrana alternativa: "Playwright proti izoliranemu okolju v CI", ker preveri celoten sklad (frontend, backend, Flyway
migracije, baza, prava prijava) brez posega v produkcijo in brez stroškov, Playwright pa videoposnetke shrani sam
(`video: 'retain-on-failure'`).

Okolje v jobu `e2e` (`.github/workflows/ci-cd.yml`):

* storitev `postgres:17`; tabele ustvari Flyway ob zagonu backenda, nato `frontend/e2e/okolje/seed.sql` doda šest
  izmišljenih instrumentov s sintetičnimi cenami od 2015 do danes (ni migracija);
* backend JAR iz joba `build` z `--openrouter.base-url` na `frontend/e2e/okolje/openrouter-mock.mjs`, ki sprejme vsak
  ključ razen `...neveljaven...` in vrača vedno enake odločitve;
* frontend zgrajen z `VITE_API_URL=http://localhost:8080`, prijava z javnim demo računom prek pravega Supabase
  (backend žeton preveri prek JWKS, zato baza v CI ni pomembna).

### Posledice

* Dobro: testi ne pišejo v produkcijsko bazo in ne porabijo kredita; vsak zagon začne s prazno bazo.
* Dobro: pokrit je tudi zagon eksperimenta in vrednotenje, kar s pravimi modeli ne bi bilo ponovljivo.
* Slabo: testi so odvisni od dosegljivosti Supabase Auth in demo računa; sprememba gesla demo računa jih podre.
* Slabo: odjava v testu (`signOut`) prekliče seje demo računa tudi drugim obiskovalcem, tako kot gumb »Odjava«.
* Slabo: lažni OpenRouter ne preveri, ali je prompt smiseln za pravi model; to ostane na enotskih testih
  (`PromptBuilder`, `OdgovorValidator`).
* Slabo: nova razvojna odvisnost `@playwright/test` in prenos brskalnika Chromium v CI (~1 min).

## Prednosti in slabosti alternativ

### Playwright proti produkciji

* Dobro: najmanj nastavitev, preveri tudi pravo namestitev.
* Slabo: testi pišejo eksperimente in ključe v pravo bazo demo računa; hladni zagon Renderja povzroča nestabilnost.

### Cypress

* Dobro: znano orodje z dobrim vmesnikom za razhroščevanje.
* Slabo: videoposnetke in več brskalnikov ima omejeno ali plačljivo (Cypress Cloud); Playwright ima oboje vgrajeno.

### Playwright s prestrezanjem API klicev

* Dobro: brez backenda in baze, zelo hitro.
* Slabo: ne preveri backenda, varnostnih pravil ne migracij; to niso več E2E-testi.

## Dodatne informacije

Testi: `frontend/e2e/`, nastavitve: `frontend/playwright.config.ts`. Lokalni zagon proti lastnemu okolju:
`E2E_BASE_URL=http://localhost:5173 npx playwright test` (pozor: profil `local` piše v produkcijsko bazo).

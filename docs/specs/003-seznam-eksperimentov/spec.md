# 003 – Seznam mojih eksperimentov

## Zgodba

Kot prijavljen raziskovalec želim na enem mestu videti svoje eksperimente in njihov izid, da lahko odprem rezultate
prejšnjih eksperimentov brez poznavanja njihovega naslova.

Do zdaj je backend seznam že vračal (`GET /api/experiments`), frontend pa ga ni nikjer prikazal: do eksperimenta je
vodila le povezava takoj po ustvarjanju.

## Sprejemni kriteriji

| Št. | Kriterij |
|---|---|
| K1 | Prijavljen uporabnik ima v glavi povezavo »Eksperimenti«, ki odpre stran `/eksperimenti`. |
| K2 | Stran pokaže eksperimente prijavljenega uporabnika, najnovejše prvo: številko, status, odločitveni datum in konec vrednotenja, kapital, število instrumentov in modele. |
| K3 | Pri eksperimentu z vsaj enim končanim zagonom je prikazan najboljši donos (s predznakom in barvo) in model, ki ga je dosegel; sicer »–«. |
| K4 | Klik na vrstico odpre stran rezultatov eksperimenta. |
| K5 | Brez eksperimentov stran pokaže napotek in povezavo »Nov eksperiment«; neprijavljen obiskovalec vidi poziv k prijavi. |
| K6 | `GET /api/experiments` brez žetona vrne 401; vrne samo eksperimente prijavljenega uporabnika (obstoječe vedenje). |
| K7 | Dolgo sporočilo o napaki zagona na strani eksperimenta ne raztegne tabele modelov čez rob kartice. |

## Izven obsega

Brisanje, filtriranje in iskanje po eksperimentih; javni katalog (US-11); straničenje.

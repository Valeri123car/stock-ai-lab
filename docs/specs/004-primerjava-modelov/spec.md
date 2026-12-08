# 004 – Primerjava modelov (US-09)

## Zgodba

Kot raziskovalec želim primerjati modele čez vse svoje eksperimente, da vidim, kateri se na splošno odloča najbolje.

Do zdaj je bila uspešnost vidna samo znotraj enega eksperimenta (US-08) in kot najboljši donos v seznamu
eksperimentov (spec 003). Ni bilo mogoče videti, ali je nek model dober na splošno ali le v enem obdobju.

## Sprejemni kriteriji

| Št. | Kriterij |
|---|---|
| K1 | Prijavljen uporabnik ima v glavi povezavo »Modeli«, ki odpre stran `/modeli` z lestvico modelov. |
| K2 | Za vsak model lestvica prikaže število eksperimentov, povprečni donos (s predznakom in barvo) in povprečni delež pravilnih odločitev; razvrščena je po povprečnem donosu padajoče. |
| K3 | Upoštevani so samo uspešno končani zagoni (status `KONCANO` z izračunanim donosom). Neuspešni, čakajoči in zagoni v teku se ne štejejo; model brez končanega zagona ni na lestvici. |
| K4 | Klik na model razpre seznam eksperimentov, v katerih je sodeloval: številka, odločitveni datum, konec vrednotenja in donos modela v tem eksperimentu; klik na eksperiment odpre njegove rezultate. |
| K5 | Upoštevani so samo eksperimenti prijavljenega uporabnika. |
| K6 | `GET /api/experiments/model-comparison` brez žetona vrne 401. |
| K7 | Brez končanih zagonov stran pokaže napotek in povezavo »Nov eksperiment«; neprijavljen obiskovalec vidi poziv k prijavi. |

## Izven obsega

Primerjava z benchmarki (US-10), javna lestvica čez vse uporabnike, filtriranje po obdobju ali instrumentih,
mediana in raztros donosa, graf.

## Odprta vprašanja

Ni odprtih vprašanj. Odločitev: povprečje je navadno (vsak zagon šteje enako), ne tehtano s kapitalom, ker so
donosi v odstotkih in kapital ne vpliva na odločitev modela.

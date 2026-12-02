---
name: pisanje-adr
description: Uporabi, ko sprejmeš ali spreminjaš arhitekturno odločitev v StockLab (nova odvisnost ali storitev, oblika API ali podatkov, varnost, anonimizacija, namestitev) ali ko uporabnik prosi za ADR.
---

# Pisanje ADR

## Kdaj da, kdaj ne

Da: odločitev ima vsaj dve resni alternativi in bi jo bilo drago spremeniti.
Ne: slog kode, popravek napake, sprememba, ki jo že pokriva obstoječ ADR.

## Koraki

1. Preberi `docs/adr/README.md` in ADR-je, ki se dotikajo iste teme.
2. Naslednja zaporedna številka: `docs/adr/00NN-kratek-opis.md` (male črke, vezaji, brez šumnikov).
3. Kopiraj `docs/adr/adr-template.md` (oblika MADR) in izpolni vse razdelke:
   - kontekst v 2–4 stavkih, z dejanskimi omejitvami projekta,
   - vsaj 2 alternativi z dobro in slabo stranjo,
   - odločitev z razlogom, vezanim na dejavnike,
   - vsaj ena iskrena slaba posledica.
4. `status`: `predlagano`, dokler uporabnik ne potrdi, nato `sprejeto`. `date`: današnji datum.
5. Če nadomešča star ADR, v starem spremeni samo status v `nadomeščeno z ADR-00NN`; vsebine ne prepisuj.
6. Dodaj vrstico v kazalo `docs/adr/README.md`.

## Preveri

- V datoteki ni ostalo nič v `{zavitih oklepajih}`.
- Odločitev je razumljiva brez pogovora, iz katerega je nastala.

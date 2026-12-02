---
status: "predlagano"
date: 2026-12-02
---

# Rezultati eksperimenta z ločenim endpointom in izračunom krivulje portfelja ob branju

## Kontekst in problem

US-08 zahteva odločitve z utemeljitvami, razkrite instrumente in graf rasti portfelja vsakega modela.
Odločitve in končne metrike so že v bazi, dnevne vrednosti portfelja pa niso. Stran eksperimenta med izvajanjem
vsake 3 sekunde bere `GET /api/experiments/{id}`.

## Dejavniki odločitve

* Odgovor, ki se bere vsake 3 sekunde, mora ostati majhen.
* Krivulja se mora na koncu ujemati s shranjeno končno vrednostjo (US-07).
* Baza je na brezplačnem Supabase planu (ADR 0003), migracije pa so tveganje za produkcijo.

## Obravnavane alternative

* Ločen `GET /api/experiments/{id}/results`, krivulja se izračuna ob branju iz tedenskih točk
* Razširitev obstoječega `GET /api/experiments/{id}` z odločitvami in krivuljami
* Shranjevanje krivulje v novo tabelo ob vrednotenju

## Odločitev

Izbrana alternativa: "Ločen endpoint z izračunom ob branju", ker podrobnosti prenese samo enkrat po zaključku,
ne zahteva spremembe sheme in deluje tudi za že izvedene eksperimente.

### Posledice

* Dobro: obstoječi odgovor in osveževanje statusa ostaneta nespremenjena.
* Dobro: brez migracije in brez podvajanja podatkov, ki jih je mogoče izračunati iz cen.
* Slabo: vsak ogled rezultatov znova prebere cene vseh kupljenih instrumentov.
* Slabo: če se cene v bazi naknadno popravijo, se krivulja lahko razlikuje od shranjene končne vrednosti.

## Prednosti in slabosti alternativ

### Razširitev obstoječega odgovora

* Dobro: en sam klic in manj kode v frontendu.
* Slabo: utemeljitve in stotine točk na model bi se prenašale ob vsakem osveževanju statusa.

### Shranjevanje krivulje ob vrednotenju

* Dobro: hitro branje, rezultat je zamrznjen skupaj z metrikami.
* Slabo: nova migracija in tabela, starejši eksperimenti krivulje ne bi imeli brez dodatnega polnjenja.

## Dodatne informacije

Specifikacija: [docs/specs/001-rezultati-eksperimenta](../specs/001-rezultati-eksperimenta/spec.md).
Ponovni pregled, če bo US-09 potreboval iste podatke za več eksperimentov hkrati.

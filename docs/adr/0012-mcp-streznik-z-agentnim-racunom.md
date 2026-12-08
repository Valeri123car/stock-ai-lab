---
status: "sprejeto"
date: 2026-12-08
---

# MCP strežnik v TypeScriptu, ki kliče obstoječi API z ločenim agentnim računom

## Kontekst in problem

Kodirni agent (Claude Code) naj aplikacijo uporablja tako kot raziskovalec: pregleda instrumente in modele, ustvari in
zažene eksperiment ter prebere rezultate. Potrebujemo MCP strežnik v `mcp-server/`, ki uporablja obstoječi REST API,
ne baze neposredno. API zahteva Supabase JWT (ADR 0004, 0011), zagon eksperimenta pa porabi kredit OpenRouter ključa
(ADR 0006). Poverilnice ne smejo biti v repozitoriju.

## Dejavniki odločitve

* Brez spremembe varnostnih pravil backenda (`SecurityConfig`) in brez nove poti mimo prijave.
* Agent vidi in spreminja samo svoje podatke; demo račun in računi ljudi ostanejo ločeni.
* Ekipa že piše TypeScript (frontend); manj novih orodij in jezikov.
* Strežnik teče lokalno prek stdio; namestitev v oblak ni nujna.

## Obravnavane alternative

* TypeScript SDK (`@modelcontextprotocol/sdk` + `zod`), prijava z ločenim Supabase računom (e-pošta in geslo)
* Python SDK (`mcp`), prijava z ločenim Supabase računom
* API ključ v backendu (nova glava, npr. `X-Api-Key`) namesto prijave

## Odločitev

Izbrana alternativa: "TypeScript SDK z ločenim agentnim računom", ker ne zahteva nobene spremembe backenda ali
`SecurityConfig`, agent pa dobi enake pravice in omejitve kot vsak raziskovalec (samo svoji eksperimenti, 404 za tuje).
Node 24 izvaja TypeScript neposredno (odstranjevanje tipov), zato strežnik ne potrebuje koraka gradnje. `zod` je že
odvisnost SDK in služi za sheme in validacijo vhoda orodij.

### Posledice

* Dobro: backend in njegova varnostna pravila ostanejo nespremenjeni; agentni račun je mogoče kadarkoli onemogočiti
  v Supabase, ne da bi to vplivalo na ljudi.
* Dobro: isti jezik kot frontend; sheme orodij so hkrati JSON Schema za agenta in validacija vhoda.
* Slabo: geslo agentnega računa mora biti v okoljski spremenljivki na vsakem računalniku, kjer teče strežnik.
* Slabo: agentni račun potrebuje svoj OpenRouter ključ, sicer ne more ustvariti ali zagnati eksperimenta.
* Slabo: nova mapa z lastnimi odvisnostmi (`mcp-server/package.json`), ki jih CI še ne preverja.

## Prednosti in slabosti alternativ

### Python SDK

* Dobro: skripte za uvoz podatkov so že v Pythonu.
* Slabo: druga verzija validacije in tipov poleg frontendovih; virtualno okolje na vsakem računalniku.

### API ključ v backendu

* Dobro: brez gesla in brez poteka žetona.
* Slabo: nova pot za avtentikacijo v `SecurityConfig`, ki jo je treba varovati in testirati; ključ bi moral biti
  vezan na uporabnika, sicer bi agent obšel pravilo »vsak vidi samo svoje«.

## Dodatne informacije

Navodila za zagon: [mcp-server/README.md](../../mcp-server/README.md). Povezano: ADR 0005 (anonimizacija),
ADR 0011 (prijava z e-pošto). Ponovni pregled, če bo strežnik nameščen v oblak za več uporabnikov (takrat OAuth).

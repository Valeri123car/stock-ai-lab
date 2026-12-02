---
status: "predlagano"
date: 2026-12-02
---

# Dodatna prijava z e-pošto in geslom za testne račune

## Kontekst in problem

ADR 0004 predvideva samo prijavo z Google računom. Za demonstracijo in preizkušanje je potrebna prijava, ki ni vezana
na osebni Google račun in seznam testnih uporabnikov v Google Cloud. Repozitorij je javen, `main` pa se samodejno
namesti.

## Dejavniki odločitve

* V kodi ne sme biti skrivnosti.
* Preverjanje žetonov v backendu se ne sme oslabiti.
* Čim manjša sprememba.

## Obravnavane alternative

* Obrazec za prijavo z e-pošto in geslom (Supabase Auth), računi ustvarjeni ročno
* Gumb za demo prijavo z uporabnikom in geslom, zapisanima v kodi
* Poseben uporabnik, ki ga backend sprejme brez Supabase žetona

## Odločitev

Izbrana alternativa: "Obrazec za prijavo z e-pošto in geslom", ker geslo ostane zunaj kode, backend pa še naprej
sprejema samo veljavne Supabase žetone. Dopolnjuje ADR 0004; Google prijava ostane.

### Posledice

* Dobro: brez sprememb backenda in baze.
* Dobro: dostop je mogoče odvzeti z brisanjem računa v Supabase.
* Slabo: šibko geslo testnega računa je mogoče uganiti; tak račun naj ima samo OpenRouter ključ brez kreditov.
* Slabo: račune je treba ustvarjati ročno, pozabljenega gesla v aplikaciji ni mogoče ponastaviti.

## Prednosti in slabosti alternativ

### Gumb z uporabnikom v kodi

* Dobro: prijava z enim klikom.
* Slabo: vsak obiskovalec lahko uporablja račun in na njem shranjeni ključ.

### Uporabnik mimo Supabase

* Dobro: ne potrebuje računa v Supabase.
* Slabo: v backendu nastane stranska pot mimo preverjanja prijave.

---
status: "sprejeto"
date: 2026-12-02
---

# Prijava z e-pošto in geslom namesto Googla

## Kontekst in problem

ADR 0004 je predvidel prijavo z Google računom. Aplikacija je raziskovalni portfelj: obiskovalci jo morajo
preizkusiti brez osebnega Google računa in brez vpisa na seznam testnih uporabnikov v Google Cloud. Repozitorij je
javen, `main` pa se samodejno namesti.

## Dejavniki odločitve

* Obiskovalec portfelja se mora prijaviti brez lastnega računa in brez dodatnih korakov.
* Preverjanje žetonov v backendu se ne sme oslabiti.
* Čim manjša sprememba; en sam način prijave je enostavnejši za vzdrževanje.

## Obravnavane alternative

* E-pošta in geslo kot edina prijava (Supabase Auth), en vnaprej pripravljen demo račun, ustvarjen ročno
* Google prijava ostane poleg e-pošte in gesla
* Poseben uporabnik, ki ga backend sprejme brez Supabase žetona

## Odločitev

Izbrana alternativa: "E-pošta in geslo kot edina prijava", ker obiskovalcu ne zahteva nobenega zunanjega računa,
backend pa še naprej sprejema samo veljavne Supabase žetone (ES256), ne glede na način prijave. Google prijava je iz
aplikacije odstranjena v celoti. Demo račun `test123@example.com` / `geslo123` ustvari skrbnik v Supabase; obrazec
je z njim predizpolnjen in kaže namig, zato je geslo namenoma javno v repozitoriju (samo za demo račun). Registracije
v aplikaciji ni. Ta ADR nadomešča del ADR 0004, ki se nanaša na Google; preverjanje JWT ostane v veljavi.

### Posledice

* Dobro: brez sprememb backenda in baze.
* Dobro: obiskovalec se prijavi z enim klikom, brez zunanjega računa.
* Dobro: dostop je mogoče odvzeti z brisanjem ali spremembo računa v Supabase.
* Slabo: geslo je javno, zato demo račun uporablja vsak; imeti mora omejene pravice in ne sme imeti lastnega
  OpenRouter ključa s krediti, saj bi ga lahko uporabljal kdorkoli.
* Slabo: v nadzorni plošči Supabase je treba ročno izklopiti Google ponudnika (OAuth) in registracije, sicer ostane
  Google prijava mogoča mimo aplikacije.
* Slabo: račune je treba ustvarjati ročno, pozabljenega gesla v aplikaciji ni mogoče ponastaviti.
* Slabo: ker je račun skupen, eksperimenti različnih obiskovalcev niso ločeni.

## Prednosti in slabosti alternativ

### Google prijava ostane poleg e-pošte

* Dobro: obiskovalec z Google računom ima lasten račun.
* Slabo: dva načina prijave, Google Cloud konfiguracija in seznam testnih uporabnikov, nepotrebno za demonstracijo.

### Uporabnik mimo Supabase

* Dobro: ne potrebuje računa v Supabase.
* Slabo: v backendu nastane stranska pot mimo preverjanja prijave.

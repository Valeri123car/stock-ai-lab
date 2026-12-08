# 004 – Prenova vmesnika

## Zgodba

Kot obiskovalec (tudi v temni temi) želim berljiv in enoten vmesnik, ki takoj pove, kaj StockLab dela, da ga lahko
preizkusim brez razlage.

## Težave pred prenovo

- Vsaka stran ima svoje fiksne svetle barve (`#fff`, `#ccc`, `#1f2937`); v temni temi brskalnik gumbom nastavi svetlo
  besedilo, zato so napisi na gumbih in poljih nevidni (sivo na sivem, belo na belem).
- Tabela modelov štrli čez kartico.
- Ostanki predloge Vite (`App.css`, `.counter`, `.hero`, naslov »frontend«, `lang="en"`), vse sredinsko poravnano.
- Domača stran je samo seznam instrumentov in ne pove, čemu aplikacija služi.

## Sprejemni kriteriji

| Št. | Kriterij |
|---|---|
| K1 | Vse barve prihajajo iz enega nabora spremenljivk v `index.css` s svetlo in temno različico; v page CSS ni fiksnih barv. |
| K2 | Vsak gumb, polje, oznaka in tabela je berljiva v svetli in temni temi (kontrast besedila vsaj 4,5 : 1). |
| K3 | Domača stran na vrhu pove, kaj je StockLab, v treh korakih pokaže potek slepega testa in ponudi začetek (»Nov eksperiment« ali »Prijava«). |
| K4 | Tabele so znotraj kartic; na ozkem zaslonu se vodoravno drsijo namesto da štrlijo. |
| K5 | Grafi uporabljajo barve teme (berljive osi v temni temi). |
| K6 | Vidna tipkovnična izbira (`:focus-visible`), spoštovan `prefers-reduced-motion`, uporabno do širine 375 px. |
| K7 | `lang="sl"`, naslov zavihka »StockLab«, odstranjeni ostanki predloge Vite. |

## Izven obsega

Nove funkcionalnosti, spremembe backenda, ročni preklop teme.

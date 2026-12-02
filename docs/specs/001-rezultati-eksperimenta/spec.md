# 001 – Rezultati eksperimenta (US-08)

## Zgodba

Kot raziskovalec želim na enem mestu videti odločitve, utemeljitve in uspešnost vseh modelov v eksperimentu.
Vir: [US-08](../../05-uporabniske-zgodbe.md), funkcionalnost F9, wireframe 1 in 3 v [06](../../06-wireframe.md).

## Izhodišče

Stran `/eksperimenti/:id` že kaže status in metrike zagonov. Odločitve z utemeljitvami so shranjene v tabeli
`odlocitev` (skupaj z donosom instrumenta in oznako pravilnosti), a jih API ne vrača.

## Zahteve in sprejemni kriteriji

| Št. | Kriterij |
|---|---|
| K1 | Tabela za vsak model prikaže končno vrednost, zaslužek v € s predznakom, donos, CAGR in delež pravilnih odločitev; privzeto razvrščena po donosu padajoče, modeli brez rezultata so na koncu. |
| K2 | Za vsak uspešno zaključen model so vidne odločitve po instrumentih (`KUPI` / `NE_KUPI`) z utemeljitvami. |
| K3 | Po zaključku so pri odločitvah razkriti ticker in ime instrumenta ob anonimni oznaki, ki jo je videl model, ter dejanski donos instrumenta in ali je bila odločitev pravilna. |
| K4 | Graf prikazuje rast vrednosti portfelja vsakega uspešnega modela od odločitvenega datuma do konca vrednotenja. Začetna točka je kapital, zadnja se ujema s končno vrednostjo v tabeli. |
| K5 | Rezultate vidi samo avtor: brez žetona 401, tuj ali neobstoječ eksperiment 404. |
| K6 | Rezultatov in utemeljitev ni mogoče urejati: obstaja samo `GET`. |
| K7 | Dokler eksperiment ni zaključen, rezultati še ne obstajajo in API vrne 409 (delnih rezultatov ne prikazujemo). |

## Robni primeri

- Model, ki ne kupi ničesar: vrednost portfelja je ves čas enaka kapitalu.
- Vikendi in prazniki: uporabi se zadnja znana cena na dan ali pred njim (enako kot pri vrednotenju, US-07).
- Neuspešni modeli v rezultatih nimajo odločitev in krivulje; razlog neuspeha je že v tabeli modelov.
- Eksperiment, v katerem niso uspeli nobeni modeli, nima razdelka z rezultati.

## Izven obsega

- Primerjava modelov čez več eksperimentov (US-09), benchmark S&P 500 (US-10), izvoz (US-15).
- Nihajnost in največji padec z wireframa.
- Spremembe sheme baze in prompta za LLM.

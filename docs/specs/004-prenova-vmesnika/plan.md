# 004 – Načrt oblikovanja

## Ideja

StockLab je **slepi test**: model vidi `S119`, ne `AMZN`. Ta zamenjava je edini izstopajoči element oblikovanja:
domača stran jo pokaže kot »razkritje« (oznaka, ki jo je videl model, ob pravem tickerju), enak motiv se ponovi pri
odločitvah v rezultatih. Vse ostalo je mirno, poravnano levo in podrejeno podatkom.

## Barve

| Vloga | Svetla | Temna |
|---|---|---|
| ozadje | `#F3F5F8` | `#0D1220` |
| površina (kartice, polja) | `#FFFFFF` | `#151C2C` |
| črnilo (besedilo) | `#141B2D` | `#E7EBF3` |
| tiho besedilo | `#566074` | `#9AA4B8` |
| črta | `#D8DEE7` | `#283249` |
| poudarek (kobalt) | `#2B45D4` | `#8FA0FF` |
| rast / padec | `#127A45` / `#BE2D2D` | `#4FC48C` / `#F27A7A` |

Kobalt ni zelen in ne rdeč, zato se ne meša z barvama rasti in padca.

## Pisava

Ena družina: **Schibsted Grotesk** (Google Fonts), številke `tabular-nums`. Lestvica 1,25:
14 / 16 / 20 / 25 / 31 / 39 px; naslov strani 39 px, debelina 700, tesen razmik.

## Postavitev

```
┌ StockLab ─ Instrumenti  Eksperimenti  Nov eksperiment  Nastavitve ───── e-pošta [Odjava] ┐
│                                                                                         │
│  Ali jezikovni model zna izbrati        ┌ model vidi │ v resnici ┐                        │
│  delnice, ki jih ne prepozna?           │ S119       │ AMZN  +53 %│                        │
│  (opis, 3 koraki, [Nov eksperiment])    │ S120       │ TSLA   −6 %│                        │
│                                          └───────────────────────┘                        │
│  Instrumenti  [iskanje.....................]                                             │
│  tabela                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

Vsebina levo poravnana, največ 1080 px. Kartice samo za zaključene sklope (parametri, modeli, graf),
tabele brez senc, ločene s črtami.

## Datoteke

| Datoteka | Naloga |
|---|---|
| `index.html` | `lang="sl"`, naslov, pisava |
| `index.css` | spremenljivke, osnovni slogi (`button`, `input`, `select`, `table`, `a`, fokus, gibanje) |
| `App.css` | odstrani (ni uvožen) |
| `Header.css`, page CSS | samo spremenljivke; razred `gumb--glavni` za glavno dejanje |
| `StockListPage.tsx` | uvod s slepim testom (K3) |
| `utils/tema.ts` (+ test) | barve grafov iz teme (K5) |
| `StockDetailPage.tsx`, `utils/rezultati.ts` | prozorno ozadje in barve grafov |

## Odločitve med izvedbo

- **Števke brez `tabular-nums`:** Schibsted Grotesk ima pri števkah fiksne širine široka tudi ločila (»10.000,00 €«
  je bil razvlečen), zato so številke poravnane le desno.
- **Pisava prek Google Fonts** (povezava v `index.html`), ne kot paket npm: brez nove odvisnosti v `package.json`;
  če pisava ne naloži, ostane sistemska (`system-ui`).
- **Tema grafov:** `utils/tema.ts` (čista funkcija, testirana) in `hooks/useTemnaTema.ts` (sledi nastavitvi sistema).

# Preizkus skilla `pregled-skladnosti` na PR #12

Skill: [.claude/skills/pregled-skladnosti/SKILL.md](../../.claude/skills/pregled-skladnosti/SKILL.md).
Zagon: Claude Code, 15. 12. 2026, ukaz »pregled-skladnosti PR #12«. Spodaj je neurejen izpis agenta.

---

## Pregled skladnosti: PR #12 feat: primerjava modelov čez eksperimente (US-09)

**Merila:** spec `docs/specs/004-primerjava-modelov/` (spec, plan, tasks), US-09, ADR 0004/0011, 0008, 0009, 0010
**Povzetek:** PR je v jedru skladen s spec 004: vseh 7 kriterijev je implementiranih, plast backenda sledi ADR 0008,
izračun je v čistem razredu s testi. Eno odstopanje (nova povezava v glavi v širinah nad 1100 px prekrije
»Nastavitve«), en kriterij brez testa (K5) in ena nejasnost v dokumentaciji (dve mapi `004-*`).

| # | Stanje | Mesto v kodi | Zahteva / ADR | Ugotovitev | Predlagani popravek |
|---|---|---|---|---|---|
| 1 | ❌ | `frontend/src/components/Header.css:41` | spec 004, K1; AGENTS.md (»Ko dodaš povezavo v glavo …«) | PR je dodal peto povezavo »Modeli« in premaknil prelom na 1100 px, a `.header__nav` ima `flex: 1; min-width: 0`, zato se nad 1100 px povezave skrčijo pod e-pošto in oznako vloge: »Nastavitve« ni klikljiva (E2E-test v CI pri 1280 px, reproducirano od 1101 do 1440 px). | Navigacija naj se ne krči (`flex: 1 0 auto`), krči naj se e-pošta (`min-width: 0; text-overflow: ellipsis`). Popravljeno v PR #14 (`fix(ui)`). |
| 2 | ⚠️ | `backend/src/main/java/com/example/stocklab/service/ExperimentService.java:110` | spec 004, K5 | Omejitev na eksperimente prijavljenega uporabnika je v poizvedbi `findByEksperimentUporabnikIdAndStatus(uporabnikId(jwt), …)`, a je ne preveri noben test: `ExperimentControllerTest` servis nadomesti z mockom, `PrimerjavaModelovTest` dobi že filtrirane zapise. | Test servisa (Mockito): repozitorij pokliče z `sub` iz JWT; ali `@DataJpaTest`, da tuj zagon ni v rezultatu. |
| 3 | ❓ | `docs/specs/004-primerjava-modelov/`, `docs/specs/004-prenova-vmesnika/` | AGENTS.md (»docs/specs/<nnn>-<ime>/«) | Dve specifikaciji imata isto številko 004; sklic »spec 004« v kodi (`PrimerjavaModelov.java:16`, `ModelsPage.tsx:12`) je dvoumen. Iz dokumentacije ni razvidno, katera je bila prva. | Preštevilčiti eno mapo (npr. `005-primerjava-modelov`) in posodobiti sklice; v AGENTS.md zapisati, da je številka unikatna. |

**Skladno (na kratko):**

- K1: povezava »Modeli« samo za prijavljene (`Header.tsx:23`), pot `/modeli` (`App.tsx:24`).
- K2: število eksperimentov, povprečni donos s predznakom in barvo (`ModelsPage.tsx`, `odstotek` + `barva`),
  povprečni delež; razvrščanje padajoče (`PrimerjavaModelov.java:43`, test `lestvica_razvrstiPoPovprecnemDonosuPadajoce`).
- K3: samo `KONCANO` z donosom (poizvedba s statusom in filter `PrimerjavaModelov.java:38`; test
  `lestvica_nekoncaniInBrezDonosa_seNeStejejo`); model brez končanega zagona ni v rezultatu.
- K4: razpiranje vrstice s številko, obdobjem, donosom in povezavo na `/eksperimenti/{id}` (`ModelsPage.tsx`);
  vrstni red najnovejši prvi (test `lestvica_eksperimentiModela_najnovejsiPrvi`).
- K6: test `primerjavaModelov_brezZetona_vrne401`; pravilo `/api/experiments/**` je `authenticated()`, novo pravilo ni
  potrebno (ADR 0004/0011).
- K7: prazno stanje z »Nov eksperiment« in poziv k prijavi (`ModelsPage.tsx`).
- Plan: povprečje na 2 decimalki `HALF_UP`, delež brez vrednosti se ne šteje (testa
  `lestvica_povprecjeZaokrozenoNaDveDecimalki`, `lestvica_delezBrezVrednosti_neZnizaPovprecja`).
- ADR 0008: controller samo kliče servis (`ExperimentController.java:47-50`), API vrača `PrimerjavaModelaDto`
  (`record` s `from`), izračun v čistem razredu `PrimerjavaModelov` po vzoru `Vrednotenje`; `@EntityGraph` prepreči N+1.
- ADR 0009: navaden CSS z razredi `modeli__*`, klic prek `api.modelComparison()` (`client.ts:92`, test v
  `client.test.ts`), tipi v `types/types.ts`.
- ADR 0010: plan izrecno utemelji, zakaj ne velja (donos je že shranjen); skladno.
- Brez nove odvisnosti in brez spremembe migracij.

Ali naj odstopanja 2 in 3 zapišem kot issue (`gh issue create --repo Valeri123car/stock-ai-lab`)? Odstopanje 1 je
že popravljeno v PR #14.

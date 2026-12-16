---
status: "sprejeto"
date: 2026-12-16
---

# Agentna zanka: Pullfrog piše, Claude pregleda, Merge Queue združi

## Kontekst in problem

Naloga »Loop engineering« zahteva zanko issue → agent odpre PR → ločen pregledovalec → popravki → merge prek Merge
Queue, s človekom samo tam, kjer je tveganje večje. Agent sme narediti največ 2–3 poskuse popravka, nato se zanka
ustavi z oznako `needs-human`. Merge Queue GitHub ponuja samo repozitorijem v lasti organizacije, zato je bil
repozitorij prenesen v organizacijo `stock-ai-lab`.

## Dejavniki odločitve

* pregledovalec mora biti ločen od avtorja (drug model, ki ne pregleduje lastne kode),
* število poskusov mora biti omejeno, ker nobeno orodje agenta tega ne omeji samo,
* samodejni merge le za majhne popravke (Bug/Task + `size:small`) brez datotek iz tabele »Brez izrecne potrditve
  uporabnika ne spreminjaj« v AGENTS.md; ob manjkajočih podatkih odloči človek,
* brez novih plačljivih storitev: agent teče na obstoječi naročnini ChatGPT, pregledovalec na naročnini Claude.

## Obravnavane alternative

* Pullfrog (GPT) kot avtor + Claude (`claude-code-action`) kot pregledovalec v lastnem workflowu
* Pullfrog kot avtor in pregledovalec (vgrajena avtomatizacija »Review PRs«)
* Pullfrog kot avtor + Copilot code review

## Odločitev

Izbrana alternativa: »Pullfrog (GPT) + Claude v lastnem workflowu«, ker sta avtor in pregledovalec različna modela
različnih ponudnikov in ker lastni workflow omogoča števec poskusov in pravilo za merge, ki ju Pullfrog ne ponuja.

Potek (`.github/workflows/claude-pregled.yml`):

1. Človek odpre issue s tipom (Bug, Task, Feature) in oznako `size:small` ali `size:large` ter pokliče `@pullfrog`.
2. Pullfrog odpre PR z »Closes #n« (stalno navodilo v konzoli Pullfrog).
3. Job `claude-pregled` (samo PR-ji `pullfrog[bot]`): Claude z bralnimi orodji vrne strukturirano odločitev, workflow
   odda review. Na REQUEST_CHANGES Pullfrog sam popravi in potisne (»Address reviews«), kar pregled sproži znova.
4. Ob tretji zavrnitvi workflow ne odda reviewa (ta bi agenta sprožil znova), ampak komentar in oznako `needs-human`.
5. Job `merge-politika` za odobren PR presodi `.github/scripts/merge_politika.py` (vzet iz `main`, ne iz PR):
   samodejno → `gh pr merge --auto` z žetonom GitHub App (Merge Queue); sicer `needs-human` in komentar z razlogi.
6. Merge Queue požene obvezna preverjanja (`lint`, `build`, `test`, `e2e`, `megalinter`) na `merge_group`.

Varnost (koda PR je nezaupanja vredna):

* Claude teče v delovni mapi `main`; koda PR je samo podatek (podmapa `pr/`, `pr.diff`). Hooki in MCP iz `.claude/`
  ali `.mcp.json` v PR se zato ne naložijo. Claude ima samo `Read`, `Grep`, `Glob`, `gh pr view` in `gh issue view`.
* Pravilo za merge je privzeto zavrnjeno: samodejno gredo samo spremembe v mapah z izvorno kodo, testi in
  dokumentacijo; `SecurityConfig.java` in datoteke s skrivnostmi vedno potrdi človek.
* Merge je pripet na pregledani commit (`--match-head-commit`); ob novem potisku job `preklic-merge` samodejni merge
  izklopi, preden se pregled začne, in ob napaki ustavi pregled.
* Sprožilec je `pull_request_target`: definicija workflowa je vedno iz `main`, zato je agent v PR ne more spremeniti.
* Skrivnosti zanke (`CLAUDE_CODE_OAUTH_TOKEN`, `ZANKA_APP_ID`, `ZANKA_APP_PRIVATE_KEY`) so v okolju `zanka`, omejenem
  na vejo `main`. Skrivnosti repozitorija bi dobil tudi nov workflow, ki bi ga agent dodal v svoj PR; okolja ne.
* Branje je omejeno na delovno mapo (`/proc`, `/tmp`, `~/.claude`, `.git` … prepovedani), izhod modela pa se pred
  objavo skrajša in preveri za vzorce žetonov in ključev; ob zadetku se nič ne objavi (prompt injection v kodi PR).
* Samodejno gre samo issue, ki mu je tip in velikost nastavil človek (dogodki na časovnici issueja, akter `User`):
  agent ima prek aplikacije Pullfrog pravico do issuejev in bi si sicer lahko sam omogočil samodejni merge.
* Ostane: odločitev APPROVE je odločitev modela; tveganje omejuje pravilo (samo majhen Bug/Task, ki ga je razvrstil
  človek, samo izvorna koda) in Merge Queue z vsemi obveznimi preverjanji. Feature in `size:large` vedno potrdi človek.

V konzoli Pullfrog sta izklopljeni »Review PRs« (agent ne pregleduje sebe) in »Fix CI failures« (druga zanka brez
omejitve poskusov; rdeč CI zavrne Claude).

### Posledice

* Dobro: ločen pregled, omejeno število poskusov in strogo pravilo za merge, ki ga agent ne more spremeniti.
* Dobro: pravilo je čista funkcija s testi (`test_merge_politika.py`).
* Slabo: del nastavitev je zunaj repozitorija (konzola Pullfrog, zaščita veje), zato jih koda ne dokumentira sama.
* Slabo: pregled porablja omejitve naročnine Claude; ob izčrpanju job pade in PR čaka na človeka.
* Slabo: samodejnega merge, ki ga vklopi `GITHUB_TOKEN`, GitHub ne uvrsti v Merge Queue (PR #27: dogodek
  »auto-merge enabled« brez »added to merge queue«). Zato uvrstitev opravi GitHub App (`actions/create-github-app-token`),
  ki je dodatna identiteta s ključem, ki ga je treba varovati in občasno zamenjati.

## Prednosti in slabosti alternativ

### Pullfrog (GPT) + Claude v lastnem workflowu

* Dobro: različna modela, števec poskusov in pravilo za merge v kodi, ki jo pregledamo kot vsako drugo.
* Slabo: več lastne kode v workflowu in dodatna skrivnost (`CLAUDE_CODE_OAUTH_TOKEN`).

### Pullfrog kot avtor in pregledovalec

* Dobro: brez lastnega workflowa, nastavitev v konzoli.
* Slabo: isti model pregleduje lastno kodo; ni omejitve poskusov, zato zanka ni zaprta.

### Pullfrog + Copilot code review

* Dobro: pregled brez lastnega workflowa.
* Slabo: potrebna naročnina Copilot; števca poskusov in pravila za merge ni, zato bi ju vseeno pisali sami.

## Dodatne informacije

Povezano: ADR 0013 (e2e v CI), AGENTS.md (tabela občutljivih datotek, ki jo zrcali `merge_politika.py`).

# AGENTS.md

StockLab je raziskovalna spletna aplikacija: LLM modeli ob preteklem datumu odločijo, katere instrumente bi kupili,
sistem pa z realnimi kasnejšimi cenami izračuna uspešnost. Monorepo: Spring Boot backend (Java 21), React + TypeScript
frontend, Supabase (PostgreSQL), Python skripte za uvoz podatkov.

## Ukazi

Backend (v mapi `backend/`; v PowerShellu `.\mvnw.cmd` namesto `./mvnw`):

| Namen | Ukaz |
|---|---|
| Namestitev in gradnja | `./mvnw -B -ntp package -DskipTests` |
| Zagon (profil `local`, potrebuje bazo) | `./mvnw spring-boot:run "-Dspring-boot.run.profiles=local"` |
| Lint (Checkstyle) | `./mvnw -B -ntp checkstyle:check` |
| Testi (enako kot CI) | `./mvnw -B -ntp test "-Dtest=!StocklabApplicationTests"` |
| En testni razred | `./mvnw -B -ntp test "-Dtest=VrednotenjeTest"` |

`StocklabApplicationTests` je integracijski test proti pravi bazi. V CI se preskoči (ni `application-local.properties`),
lokalno pa pade, če baza ni dosegljiva.

Frontend (v mapi `frontend/`):

| Namen | Ukaz |
|---|---|
| Namestitev | `npm ci` |
| Zagon (http://localhost:5173) | `npm run dev` |
| Lint (oxlint, opozorilo = napaka) | `npm run lint` |
| Testi | `npm test` |
| Testi s pokritostjo | `npm run coverage` |
| Preverjanje tipov in gradnja | `npm run build` |
| E2E-testi (Playwright, ADR 0013) | v CI job `e2e`; lokalno `npx playwright test --list` (zagon potrebuje izolirano okolje) |

MCP strežnik (v mapi `mcp-server/`): `npm ci`, `npm test`, `npm run typecheck`, `npm run lint`; zagon `npm start`
(potrebuje okoljske spremenljivke iz `mcp-server/.env.example`).

Hooki agenta (iz korena): `node --test .claude/hooks/hooks.test.mjs`.

Pravilo za samodejni merge agentne zanke (ADR 0014, iz korena): `python -m unittest discover -s .github/scripts`.

## Pred oddajo spremembe (obvezno)

Preden narediš commit ali rečeš, da je delo končano, **sam poženi** in preveri izpis:

1. backend (če si spremenil `backend/`): `checkstyle:check` in teste,
2. frontend (če si spremenil `frontend/`): `npm run lint`, `npm test`, `npm run build`.
3. MCP strežnik (če si spremenil `mcp-server/`): `npm run lint`, `npm test`, `npm run typecheck`.

Spremembo vmesnika preveri še v brskalniku (MCP `playwright`). Napako, ki jo najdeš med klikanjem, pred popravkom
reproduciraj brez interakcije (vlečenje po grafu spremeni povečavo). Posnetkov zaslona ne puščaj v korenu repozitorija.

- Razvojni strežnik teče na `http://localhost:5173/` brez predpone `/stock-ai-lab/` (ta velja samo za GitHub Pages);
  na napačni poti se izriše samo glava.
- Prijava: demo račun je v obrazcu »Prijava« že predizpolnjen; lokalni backend (`local` profil) bere pravo bazo.
- Posnetke shrani v `.playwright-mcp/` (je v `.gitignore`); MCP `playwright` drugam (npr. v začasno mapo) ne sme pisati.
- Ko dodaš povezavo v glavo, preveri širino ~1024 px: navigacija se lahko prekriva z e-pošto (prelom v `Header.css`).

Če kaj pade, popravi vzrok. Pravil linta, testov in preverjanj ne izklapljaj, da bi bil izpis zelen.

Hook po urejanju preveri vsako vmesno stanje: uvoz in njegovo uporabo dodaj v istem urejanju (ali najprej uporabo),
sicer javi neuporabljen uvoz.

## Struktura

| Pot | Vsebina |
|---|---|
| `backend/src/main/java/com/example/stocklab/` | `controller/`, `service/`, `repository/`, `model/`, `dto/`, `config/` |
| `backend/src/main/resources/db/migration/` | Flyway migracije `V<n>__opis.sql`, `R__llm_modeli.sql` (seznam modelov) |
| `backend/src/test/java/` | JUnit 5, MockMvc, Mockito, AssertJ |
| `frontend/src/` | `pages/`, `components/`, `hooks/`, `config/`, `api/client.ts`, `types/types.ts`, `utils/` |
| `scripts/`, `data/tickers.csv` | uvoz cen (yfinance → CSV → baza) |
| `mcp-server/` | MCP strežnik za agenta: orodja v `src/server.ts`, sheme v `src/sheme.ts`, kliče samo REST API |
| `docs/` | dokumentacija, ADR, specifikacije |
| `.github/workflows/ci-cd.yml` | CI/CD: lint, build, test, deploy |

## Dokumentacija: kdaj kaj prebrati

| Dokument | Preberi, ko |
|---|---|
| `docs/05-uporabniske-zgodbe.md` | začneš funkcionalnost: pogoji sprejemljivosti so merilo, da je končana |
| `docs/specs/<nnn>-<ime>/` | delaš na funkcionalnosti s specifikacijo (`spec.md`, `plan.md`, `tasks.md`) |
| `docs/adr/` (kazalo v `docs/adr/README.md`) | spreminjaš arhitekturo, odvisnosti, varnost, podatke za LLM |
| `docs/03-podatkovni-model.md` in migracije | delaš z entitetami ali poizvedbami |
| `docs/02-funkcionalnosti-in-obseg.md` | nisi prepričan, ali je nekaj v obsegu |
| `docs/06-wireframe.md` | delaš nov zaslon ali večjo spremembo vmesnika |
| `README.md` | postavljaš okolje ali namestitev |

Nova funkcionalnost gre po toku **spec → plan → tasks → implementacija**. Po `plan.md` počakaj na pregled
uporabnika, razen če je izrecno rekel, da nadaljuj brez njega.

## Konvencije

- Domenski izrazi so slovenski brez šumnikov v identifikatorjih (`Eksperiment`, `Zagon`, `Odlocitev`, `ovrednoti`);
  tehnične pripone angleške (`...Controller`, `...Service`, `...Repository`, `...Dto`).
- Besedila za uporabnika, komentarji in dokumentacija so v slovenščini s šumniki.
- Backend plasti (ADR 0008): controller brez poslovne logike; API vrača samo DTO-je (`record` s statično `from`),
  nikoli entitet; čisti izračuni v razredih brez baze (vzor `Vrednotenje`).
- Vsak endpoint mora imeti pravilo v `config/SecurityConfig.java`, sicer je zavrnjen (`denyAll`).
- Tuj ali neobstoječ vir vrne 404, ne 403.
- Anonimizacija (ADR 0005): v prompt za LLM nikoli tickerji, imena, koledarski datumi ali cene po odločitvenem datumu.
- Imena testov: `metoda_pogoj_rezultat`, npr. `run_brezZetona_vrne401`.
- Frontend: funkcijske komponente, navaden CSS (ADR 0009) z razredi `blok__element--modifikator`; klici API samo
  prek `api/client.ts`; tipi API v `types/types.ts`; logika, ki jo testiramo, v `utils/*.ts` s testom `*.test.ts`.
- Vrstice v Javi do 140 znakov.

## Git

- Delaj v veji (`feat/...`, `fix/...`, `docs/...`, `test/...`, `chore/...`), nikoli neposredno na `main`.
- Commiti po [Conventional Commits](https://www.conventionalcommits.org/): `feat(api): rezultati eksperimenta`.
- PR gre v `main` repozitorija `stock-ai-lab/stock-ai-lab`. Remote `upstream` je izvorni projekt: tja ne pošiljaj
  ničesar. Pri `gh` vedno dodaj `--repo stock-ai-lab/stock-ai-lab`.
- Cevovod (`lint`, `build`, `test`) mora biti zelen. PR pregleda in združi človek.

## Brez izrecne potrditve uporabnika ne spreminjaj

| Kaj | Zakaj |
|---|---|
| obstoječe migracije `db/migration/V*.sql` | izvedene migracije se ne spreminjajo (checksum); nova sprememba = nova `V<n>__`, tudi zanjo vprašaj |
| `.github/workflows/` | CI/CD in namestitev v produkcijo |
| `application.properties`, `Dockerfile`, `.env*`, `application-local.properties` | konfiguracija okolja in skrivnosti |
| `backend/checkstyle.xml`, `frontend/.oxlintrc.json` | pravil kakovosti se ne rahlja |
| `.claude/settings.json`, `.claude/hooks/`, `.mcp.json` | varnostne omejitve agenta |
| obstoječa pravila v `SecurityConfig` | dodajanje pravila za nov endpoint je dovoljeno, rahljanje obstoječih ne |
| nove odvisnosti (`pom.xml`, `package.json`) | vsaka je odločitev, večje zapiši kot ADR |

## Varnostne omejitve (Claude Code)

Nastavljene so v `.claude/settings.json` in `.claude/hooks/`:

- **Zavrnjeno branje:** `.env`, `.env.local` in druge `.env.*` datoteke z vrednostmi (`.env.example` je dovoljen),
  `application-local.properties`, zasebni ključi v projektni mapi (`*.pem`, `*.key`, `*.p12`, `id_rsa*`,
  `id_ed25519*`). Ključev zunaj projekta (npr. `~/.ssh/`) ta pravila ne pokrivajo: tja ne posegaj.
- **Zavrnjeni ukazi:** rekurzivno prisilno brisanje (`rm -rf`, `Remove-Item -Recurse -Force`), `git push --force`
  (tudi `-f` in `+veja`), `git reset --hard`, `git clean -f`.
- **Potrditev uporabnika:** urejanje migracij, workflowov, lint pravil, konfiguracije okolja in nastavitev agenta;
  `gh pr merge`. Za navaden `git push` posebnega pravila ni; veljajo dovoljenja izbranega načina.
- **Hook po urejanju:** `.claude/hooks/lint-po-urejanju.mjs` za spremenjeno datoteko požene oxlint (frontend)
  ali Checkstyle (backend) in kršitve vrne agentu.

Omejitve so varovalo, ne peskovnik: ne obhajaj jih z drugimi ukazi. Če je kaj blokirano, to povej uporabniku.
Skrivnosti ne izpisuj in ne zapisuj v datoteke, ki so v gitu.

## Skilli in MCP

- Skilli v `.claude/skills/`: `nov-api-endpoint`, `pisanje-testov`, `pisanje-adr`, `pregled-skladnosti`
  (skladnost PR s spec in ADR). Uporabi jih, ko naloga ustreza.
- MCP `stocklab` (naš strežnik iz `mcp-server/`): uporabi ga, ko moraš v aplikaciji kaj preveriti z resničnimi
  podatki (eksperimenti, rezultati, primerjava modelov). `run_experiment` porabi kredit OpenRouter: zaženi ga samo,
  če uporabnik to izrecno zahteva. Novo orodje dobi shemo `zod`, opis in test v `mcp-server/test/server.test.ts`.
- MCP strežniki v `.mcp.json`: `github` (issueji, PR-ji, zagoni CI; samo branje; žeton iz `GITHUB_PAT`)
  in `playwright` (preverjanje vmesnika v brskalniku). Če se `github` ne poveže (manjka ali napačen `GITHUB_PAT`),
  uporabi `gh` z `--repo stock-ai-lab/stock-ai-lab`; to povej uporabniku, ne obhajaj z drugimi žetoni.

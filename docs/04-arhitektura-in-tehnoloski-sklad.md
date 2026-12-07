# 04 – Arhitektura in tehnološki sklad

## Arhitektura sistema

Sistem je zasnovan kot večslojna spletna aplikacija z ločenim sprednjim in zadnjim delom.

### Glavni deli sistema

1. **Frontend (React SPA):** Uporabniški vmesnik za konfiguracijo eksperimentov, prikaz grafov uspešnosti ter branje utemeljitev AI agentov.
2. **Backend (Spring Boot API):** Strežniška aplikacija z večslojno arhitekturo (_Controller -> Service -> Repository_), ki skrbi za pripravo anonimiziranih posnetkov, komunikacijo z LLM API-ji in preračun finančnih kazalnikov.
3. **Podatkovna baza (Supabase / PostgreSQL):** Hramba lokalno uvoženih tečajev delnic, agentov in izvedenih napovedi z utemeljitvami.

---

### Komunikacija med deli sistema

- **Frontend <-> Backend:** REST API preko HTTPS (JSON format).
- **Backend <-> LLM API:** REST klici na OpenRouter z uporabnikovim ključem.
- **Backend <-> Baza podatkov:** Spring Data JPA / JDBC povezava do Supabase PostgreSQL baze.

---

### Podatkovna baza in uvoz podatkov

Uporabljena je relacijska baza **PostgreSQL** na platformi **Supabase**. Finančni podatki (tečaji in delnice) se iz zunanjih virov (npr. Yahoo Finance) **enkratno uvozijo in shranijo neposredno v bazo**. Aplikacija med delovanjem ne potrebuje zunanjih klicov za pridobivanje cenovnih serij.

---

### Upravljanje uporabnikov in avtentikacija

Prijava je mogoča z e-pošto in geslom prek Supabase Auth ([ADR 0011](adr/0011-prijava-z-e-posto-za-testne-racune.md)); backend preverja JWT ([ADR 0004](adr/0004-supabase-auth-z-google-prijavo-in-jwt.md)). Pregled instrumentov je javen, eksperimenti zahtevajo prijavo. Vsak raziskovalec shrani svoj OpenRouter ključ, ki je v bazi šifriran ([ADR 0006](adr/0006-openrouter-za-dostop-do-llm.md)).

---

### Arhitekturni diagram (Mermaid)

```mermaid
graph TD
    A[Uporabnik / Brskalnik] -->|REST / JSON| B[React Frontend]
    B -->|REST API| C[Spring Boot Backend]

    subgraph Spring Boot Architecture
        C --> D[Controller Layer]
        D --> E[Service Layer]
        E --> F[Repository Layer]
    end

    E -->|Prompt / Response| G[Zunanji LLM API]
    F -->|JPA / SQL| H[(Supabase PostgreSQL)]
    I[YFinance / CSV Seed Data] -->|Enkratni uvoz| H

```

# Tehnološki sklad

| Sklop               | Tehnologija / Orodje                      | Opis                                                 |
| ------------------- | ----------------------------------------- | ---------------------------------------------------- |
| **Frontend**        | React, TypeScript, Vite, navaden CSS, ECharts | Interaktivni grafi in pregleden uporabniški vmesnik. |
| **Backend**         | Java 21, Spring Boot, Spring Data JPA     | Večslojna struktura za poslovno logiko in API.       |
| **Podatkovna baza** | Supabase (PostgreSQL)                     | Relacijska baza za uvožene cene, agente in napovedi. |
| **Podatki**         | Yahoo Finance (YFinance API / CSV)        | Enkratni uvoz zgodovinskih tečajev v bazo.           |
| **Avtentikacija**   | Supabase Auth (e-pošta, geslo), JWT                    | Backend preverja žetone kot OAuth2 Resource Server.             |
| **Lokalni razvoj**  | Maven, Node.js / Vite                     | Enostaven lokalni zagon sprednjega in zadnjega dela. |

---

## Arhitekturne odločitve

1. **Spring Boot (Layered Architecture):** Ločitev Controller-Service-Repository omogoča čisto logiko in enostavno vzdrževanje.
2. **Lokalno shranjeni podatki v bazi:** Enkratni uvoz odpravi odvisnost od zunanjih finančnih API-jev med izvajanjem eksperimentov.
3. **Supabase (PostgreSQL):** Omogoča hitro relacijsko poizvedovanje po cenah ter shranjevanje portfeljev v `JSON` formatu.
4. **Prijava z e-pošto in geslom:** Ščiti eksperimente, ki porabljajo plačljive LLM kredite.

---

## Način lokalnega zagona

### 1. Zagon ozadja (Backend)

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### 2. Zagon čelnega dela (Frontend)

```bash
cd frontend
npm install
npm run dev
```

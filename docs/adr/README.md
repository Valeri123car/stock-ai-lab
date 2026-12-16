# Arhitekturne odločitve (ADR)

Predloga: [adr-template.md](adr-template.md) (oblika MADR).

| ADR | Odločitev | Status |
|---|---|---|
| [0001](0001-monorepo-v-enem-git-repozitoriju.md) | Backend, frontend in dokumentacija v enem repozitoriju | sprejeto |
| [0002](0002-spring-boot-za-backend.md) | Java Spring Boot kot backend | sprejeto |
| [0003](0003-supabase-postgres-kot-edina-baza.md) | Supabase (PostgreSQL) kot edina baza | sprejeto |
| [0004](0004-supabase-auth-z-google-prijavo-in-jwt.md) | Prijava z Google (Supabase Auth) in JWT | nadomeščeno z ADR 0011 (del o JWT velja) |
| [0005](0005-anonimizacija-delnic-in-casovna-meja-za-llm.md) | Anonimne oznake in časovna meja podatkov za LLM | sprejeto |
| [0006](0006-openrouter-za-dostop-do-llm.md) | OpenRouter z lastnim ključem uporabnika | sprejeto |
| [0007](0007-omejitev-obsega-podatkov-na-200-delnic-in-15-let.md) | Omejitev podatkov na ~200 instrumentov in ~15 let | sprejeto |
| [0008](0008-plastna-arhitektura-backenda.md) | Plastna arhitektura backenda | sprejeto |
| [0009](0009-react-z-navadnim-css.md) | React z navadnim CSS | sprejeto |
| [0010](0010-rezultati-eksperimenta-ob-branju.md) | Rezultati eksperimenta: ločen endpoint, krivulja ob branju | sprejeto |
| [0011](0011-prijava-z-e-posto-za-testne-racune.md) | Prijava z e-pošto in geslom namesto Googla (demo račun) | sprejeto |
| [0012](0012-mcp-streznik-z-agentnim-racunom.md) | MCP strežnik v TypeScriptu z ločenim agentnim računom | sprejeto |
| [0013](0013-e2e-testi-s-playwright-v-izoliranem-okolju.md) | E2E-testi s Playwright v izoliranem okolju CI | sprejeto |
| [0014](0014-agentna-zanka-pullfrog-claude-merge-queue.md) | Agentna zanka: Pullfrog piše, Claude pregleda, Merge Queue združi | sprejeto |

# 002 – Tehnični načrt

Specifikacija: [spec.md](spec.md), odločitev: [ADR 0011](../../adr/0011-prijava-z-e-posto-za-testne-racune.md).

Supabase Auth izda za prijavo z geslom enak JWT (ES256) kot za Google, zato backend ostane nespremenjen.

| Datoteka (frontend) | Naloga |
|---|---|
| `utils/prijava.ts` (nova) | preverjanje vnosa, klic `signInWithPassword`, slovenska sporočila napak |
| `utils/prijava.test.ts` (nova) | testi za K2, K3 z nadomestnim odjemalcem |
| `hooks/useAuth.tsx` | `signInZEposto(email, geslo)` |
| `components/PrijavaZEposto.tsx` (nova) | gumb in obrazec |
| `components/Header.tsx`, `Header.css` | obrazec ob Google gumbu |

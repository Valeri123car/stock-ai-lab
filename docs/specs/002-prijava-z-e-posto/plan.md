# 002 – Tehnični načrt

Specifikacija: [spec.md](spec.md), odločitev: [ADR 0011](../../adr/0011-prijava-z-e-posto-za-testne-racune.md).

Supabase Auth izda za prijavo z geslom JWT (ES256), ki ga backend preveri enako kot prej, zato backend ostane
nespremenjen.

| Datoteka (frontend) | Naloga |
|---|---|
| `utils/prijava.ts` | preverjanje vnosa, klic `signInWithPassword`, slovenska sporočila napak; izvozi `DEMO_EMAIL` in `DEMO_GESLO` |
| `utils/prijava.test.ts` | testi za K2, K3 z nadomestnim odjemalcem |
| `hooks/useAuth.tsx` | odstrani `signIn` (`signInWithOAuth` Google) in avatar `slika`; ostane `signInZEposto(email, geslo)` |
| `components/PrijavaZEposto.tsx` | gumb »Prijava« in obrazec, predizpolnjen z demo računom, z namigom |
| `components/Header.tsx` | samo `PrijavaZEposto` (brez Google gumba) |
| `components/Header.css` | odstrani `.header__avatar` |
| `pages/NewExperimentPage.tsx`, `pages/SettingsPage.tsx` | besedila brez omembe Googla |

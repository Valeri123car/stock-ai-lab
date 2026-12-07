/** Prijava z e-pošto in geslom (ADR 0011), edini način prijave. Računi so ustvarjeni v Supabase; registracije ni. */

/** Javni demo račun za obiskovalce portfolia: obrazec je z njim predizpolnjen (ADR 0011). */
export const DEMO_EMAIL = 'test123@example.com';
export const DEMO_GESLO = 'geslo123';

interface GesloAuth {
  signInWithPassword: (podatki: { email: string; password: string }) => Promise<{ error: { message: string } | null }>;
}

const SPOROCILA: Record<string, string> = {
  'Invalid login credentials': 'Napačna e-pošta ali geslo.',
  'Email not confirmed': 'Račun še ni potrjen.',
};

const neuspeh = (razlog: string) => SPOROCILA[razlog] ?? `Prijava ni uspela: ${razlog}`;

/** Vrne null ob uspehu, sicer sporočilo za uporabnika. Gesla ne spreminja. */
export async function prijaviZEposto(auth: GesloAuth, email: string, geslo: string): Promise<string | null> {
  const naslov = email.trim();
  if (!/^[^\s@]+@[^\s@]+$/.test(naslov)) return 'Vpiši veljavno e-pošto.';
  if (!geslo) return 'Vpiši geslo.';
  try {
    const { error } = await auth.signInWithPassword({ email: naslov, password: geslo });
    return error ? neuspeh(error.message) : null;
  } catch (e) {
    return neuspeh(e instanceof Error ? e.message : String(e));
  }
}

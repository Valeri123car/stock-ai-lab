import { useState, type FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';
import { DEMO_EMAIL, DEMO_GESLO } from '../utils/prijava';

/** Gumb in obrazec za prijavo z e-pošto in geslom, predizpolnjen z demo računom (ADR 0011). */
export default function PrijavaZEposto() {
  const { signInZEposto } = useAuth();
  const [odprt, setOdprt] = useState(false);
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [geslo, setGeslo] = useState(DEMO_GESLO);
  const [napaka, setNapaka] = useState<string | null>(null);
  const [prijavljam, setPrijavljam] = useState(false);

  async function oddaj(e: FormEvent) {
    e.preventDefault();
    setPrijavljam(true);
    setNapaka(null);
    // ob uspehu se seja spremeni in glava ta obrazec odstrani
    setNapaka(await signInZEposto(email, geslo));
    setPrijavljam(false);
  }

  return (
    <div className="prijava">
      <button type="button" className="gumb--glavni" aria-expanded={odprt} onClick={() => setOdprt(!odprt)}>
        Prijava
      </button>
      {odprt && (
        <form className="prijava__obrazec" onSubmit={oddaj} noValidate>
          <label>
            E-pošta
            <input type="email" autoComplete="username" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            Geslo
            <input type="password" autoComplete="current-password" value={geslo} onChange={(e) => setGeslo(e.target.value)} />
          </label>
          <p className="prijava__demo">Demo račun: {DEMO_EMAIL} / {DEMO_GESLO}</p>
          {napaka && <p className="prijava__napaka" role="alert">{napaka}</p>}
          <button type="submit" className="gumb--glavni" disabled={prijavljam}>{prijavljam ? 'Prijavljam …' : 'Prijava'}</button>
        </form>
      )}
    </div>
  );
}

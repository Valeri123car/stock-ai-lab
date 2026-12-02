import { useState, type FormEvent } from 'react';
import { useAuth } from '../hooks/useAuth';

/** Gumb in obrazec za prijavo z e-pošto in geslom (ADR 0011). */
export default function PrijavaZEposto() {
  const { signInZEposto } = useAuth();
  const [odprt, setOdprt] = useState(false);
  const [email, setEmail] = useState('');
  const [geslo, setGeslo] = useState('');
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
      <button type="button" aria-expanded={odprt} onClick={() => setOdprt(!odprt)}>
        Prijava z e-pošto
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
          {napaka && <p className="prijava__napaka" role="alert">{napaka}</p>}
          <button type="submit" disabled={prijavljam}>{prijavljam ? 'Prijavljam …' : 'Prijava'}</button>
        </form>
      )}
    </div>
  );
}

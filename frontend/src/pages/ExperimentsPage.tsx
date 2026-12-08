import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import type { ExperimentSummary } from '../types/types';
import { STATUS, najboljsi, obdobje } from '../utils/eksperimenti';
import { barva, eur } from '../utils/format';
import './Experiment.css';
import './Experiments.css';

/** Spec 003: seznam eksperimentov prijavljenega uporabnika, najnovejši prvi (vrstni red določi backend). */
export default function ExperimentsPage() {
  const { session, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [seznam, setSeznam] = useState<ExperimentSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) return;
    api.experiments()
      .then(s => { setSeznam(s); setError(null); })
      .catch(e => setError(e.message));
  }, [session]);

  if (authLoading) return <main className="exp"><p>Nalagam …</p></main>;
  if (!session) {
    return (
      <main className="exp">
        <h1>Eksperimenti</h1>
        <p>Za pregled eksperimentov se prijavi.</p>
      </main>
    );
  }

  return (
    <main className="exp">
      <h1>Eksperimenti</h1>
      {error && <p className="exp__error">Eksperimentov ni mogoče naložiti: {error}</p>}
      {!error && seznam === null && <p>Nalagam …</p>}
      {seznam?.length === 0 && (
        <section className="exp__card eksperimenti__prazno">
          <p>Še nimaš nobenega eksperimenta.</p>
          <Link to="/eksperimenti/nov" className="gumb gumb--glavni">Nov eksperiment</Link>
        </section>
      )}
      {seznam && seznam.length > 0 && (
        <section className="exp__card">
          <div className="drsnik">
          <table className="exp__table eksperimenti__tabela">
            <thead>
              <tr>
                <th>Eksperiment</th>
                <th>Status</th>
                <th>Obdobje</th>
                <th className="exp__num">Kapital</th>
                <th>Modeli</th>
                <th>Najboljši donos</th>
              </tr>
            </thead>
            <tbody>
              {seznam.map(e => {
                const naj = najboljsi(e.najboljsiDonos, e.najboljsiModel);
                return (
                  <tr key={e.id} className="eksperimenti__vrstica" onClick={() => navigate(`/eksperimenti/${e.id}`)}>
                    <td>
                      <Link to={`/eksperimenti/${e.id}`} onClick={ev => ev.stopPropagation()}>#{e.id}</Link>
                      <div className="exp__muted">{e.steviloInstrumentov} instrumentov</div>
                    </td>
                    <td>
                      <span className={`exp__status exp__status--${e.status.toLowerCase()}`}>{STATUS[e.status]}</span>
                    </td>
                    <td className="eksperimenti__obdobje">{obdobje(e.odlocitveniDatum, e.konecVrednotenja)}</td>
                    <td className="exp__num">{eur(e.kapital)}</td>
                    <td>{e.modeli.join(', ')}</td>
                    <td>
                      {naj === null ? <span className="tiho">–</span> : (
                        <>
                          <span className={`stevilka ${barva(e.najboljsiDonos ?? null)}`}>{naj.donos}</span>
                          <div className="exp__muted">{naj.model}</div>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </section>
      )}
    </main>
  );
}

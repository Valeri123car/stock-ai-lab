import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import type { PrimerjavaModela } from '../types/types';
import { obdobje } from '../utils/eksperimenti';
import { barva, odstotek } from '../utils/format';
import { delez, eksperimentov } from '../utils/modeli';
import './Experiment.css';
import './Models.css';

/** Spec 004 (US-09): lestvica modelov čez vse končane zagone prijavljenega uporabnika. */
export default function ModelsPage() {
  const { session, loading: authLoading } = useAuth();
  const [lestvica, setLestvica] = useState<PrimerjavaModela[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [odprt, setOdprt] = useState<number | null>(null);

  useEffect(() => {
    if (!session) return;
    api.modelComparison()
      .then(l => { setLestvica(l); setError(null); })
      .catch(e => setError(e.message));
  }, [session]);

  if (authLoading) return <main className="exp"><p>Nalagam …</p></main>;
  if (!session) {
    return (
      <main className="exp">
        <h1>Primerjava modelov</h1>
        <p>Za primerjavo modelov se prijavi.</p>
      </main>
    );
  }

  const preklopi = (id: number) => setOdprt(o => (o === id ? null : id));

  return (
    <main className="exp">
      <h1>Primerjava modelov</h1>
      <p className="exp__muted">Povprečja čez vse tvoje uspešno končane zagone. Klikni model za seznam eksperimentov.</p>
      {error && <p className="exp__error">Lestvice ni mogoče naložiti: {error}</p>}
      {!error && lestvica === null && <p>Nalagam …</p>}
      {lestvica?.length === 0 && (
        <section className="exp__card modeli__prazno">
          <p>Še nimaš nobenega končanega eksperimenta, zato modelov ni mogoče primerjati.</p>
          <Link to="/eksperimenti/nov" className="gumb gumb--glavni">Nov eksperiment</Link>
        </section>
      )}
      {lestvica && lestvica.length > 0 && (
        <section className="exp__card">
          <div className="drsnik">
            <table className="exp__table modeli__tabela">
              <thead>
                <tr>
                  <th className="exp__num">#</th>
                  <th>Model</th>
                  <th className="exp__num">Eksperimenti</th>
                  <th className="exp__num">Povprečni donos</th>
                  <th className="exp__num">Pravilne odločitve</th>
                </tr>
              </thead>
              <tbody>
                {lestvica.map((m, i) => {
                  const jeOdprt = odprt === m.modelId;
                  return (
                    <Fragment key={m.modelId}>
                      <tr className="modeli__vrstica" onClick={() => preklopi(m.modelId)}>
                        <td className="exp__num">{i + 1}</td>
                        <td>
                          <button
                            type="button"
                            className="modeli__preklop"
                            aria-expanded={jeOdprt}
                            onClick={ev => { ev.stopPropagation(); preklopi(m.modelId); }}
                          >
                            <span aria-hidden="true" className="modeli__puscica">{jeOdprt ? '▾' : '▸'}</span>
                            {m.model}
                          </button>
                        </td>
                        <td className="exp__num">{m.steviloEksperimentov}</td>
                        <td className={`exp__num stevilka ${barva(m.povprecniDonos)}`}>{odstotek(m.povprecniDonos)}</td>
                        <td className="exp__num">{delez(m.povprecniDelezPravilnih)}</td>
                      </tr>
                      {jeOdprt && (
                        <tr className="modeli__podrobno">
                          <td />
                          <td colSpan={4}>
                            <p className="exp__muted">{eksperimentov(m.steviloEksperimentov)} z modelom {m.model}, najnovejši prvi:</p>
                            <ul className="modeli__eksperimenti">
                              {m.eksperimenti.map(e => (
                                <li key={e.id}>
                                  <Link to={`/eksperimenti/${e.id}`}>#{e.id}</Link>
                                  <span className="modeli__obdobje">{obdobje(e.odlocitveniDatum, e.konecVrednotenja)}</span>
                                  <span className={`stevilka ${barva(e.donos)}`}>{odstotek(e.donos)}</span>
                                </li>
                              ))}
                            </ul>
                          </td>
                        </tr>
                      )}
                    </Fragment>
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

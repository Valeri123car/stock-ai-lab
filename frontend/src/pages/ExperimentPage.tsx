import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import RezultatiEksperimenta from '../components/RezultatiEksperimenta';
import { useAuth } from '../hooks/useAuth';
import type { Experiment, ExperimentResults, Status } from '../types/types';
import { barva, eur, odstotek, zasluzekText } from '../utils/format';
import { razvrstiPoDonosu } from '../utils/rezultati';
import './Experiment.css';

const STATUS: Record<Status, string> = {
  CAKA: 'čaka na zagon',
  V_TEKU: 'v teku',
  KONCANO: 'končano',
  NEUSPESNO: 'neuspešno',
};

const OSVEZEVANJE_MS = 3000;

/** #67: podrobnosti eksperimenta, zagon in spremljanje statusa; po zaključku rezultati (US-08). */
export default function ExperimentPage() {
  const { id } = useParams();
  const { me } = useAuth();
  const [exp, setExp] = useState<Experiment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [zaganjam, setZaganjam] = useState(false);
  const [rezultati, setRezultati] = useState<ExperimentResults | null>(null);
  const [napakaRezultatov, setNapakaRezultatov] = useState<{ id: number; sporocilo: string } | null>(null);

  const nalozi = useCallback(() => {
    api.experiment(Number(id))
      .then(e => { setExp(e); setError(null); })
      .catch(e => setError(e.message));
  }, [id]);

  useEffect(nalozi, [nalozi]);

  // med izvajanjem osvežuj status vsake 3 s
  useEffect(() => {
    if (exp?.status !== 'V_TEKU') return;
    const t = setInterval(nalozi, OSVEZEVANJE_MS);
    return () => clearInterval(t);
  }, [exp?.status, nalozi]);

  // odločitve in krivulje preberemo enkrat, ko je eksperiment iz naslova zaključen
  const zakljucen = exp?.id === Number(id) && exp.status === 'KONCANO';
  useEffect(() => {
    if (!zakljucen) return;
    let preklicano = false;   // zakasnel odgovor za prejšnji eksperiment zavržemo
    api.experimentResults(Number(id))
      .then(r => { if (!preklicano) { setRezultati(r); setNapakaRezultatov(null); } })
      .catch(e => { if (!preklicano) setNapakaRezultatov({ id: Number(id), sporocilo: e.message }); });
    return () => { preklicano = true; };
  }, [id, zakljucen]);

  async function zazeni() {
    setZaganjam(true);
    setError(null);
    try {
      setExp(await api.runExperiment(Number(id)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Zagon ni uspel');
    } finally {
      setZaganjam(false);
    }
  }

  if (!exp) {
    return (
      <main className="exp">
        {error
          ? <p className="exp__error">Eksperimenta ni mogoče naložiti: {error}</p>
          : <p>Nalagam …</p>}
      </main>
    );
  }

  const brezKljuca = me !== null && !me.imaKljuc;
  const placljivi = exp.zagoni.filter(z => z.placljiv).length;

  return (
    <main className="exp">
      <h1>Eksperiment #{exp.id}</h1>

      <div className="exp__actions">
        <span className={`exp__status exp__status--${exp.status.toLowerCase()}`}>
          {exp.status === 'V_TEKU' && <span className="exp__spinner" />}
          {STATUS[exp.status]}
        </span>

        {exp.status === 'CAKA' && (
          <button type="button" className="exp__run" onClick={zazeni} disabled={zaganjam || brezKljuca}>
            {zaganjam ? 'Zaganjam …' : 'Zaženi eksperiment'}
          </button>
        )}
        {exp.status === 'CAKA' && placljivi > 0 && (
          <span className="exp__muted">{placljivi} plačljivi model(i) bodo porabili kredit na tvojem OpenRouter računu.</span>
        )}
        {exp.status === 'V_TEKU' && (
          <span className="exp__muted">Modeli se kličejo eden za drugim, kar lahko traja nekaj minut. Stran se osvežuje sama.</span>
        )}
      </div>

      {brezKljuca && exp.status === 'CAKA' && (
        <p className="exp__warning">
          Za zagon potrebuješ OpenRouter ključ. <Link to="/nastavitve">Shrani ga v nastavitvah.</Link>
        </p>
      )}
      {error && <p className="exp__error">{error}</p>}

      <section className="exp__card">
        <h2>Modeli</h2>
        <table className="exp__table">
          <thead>
            <tr>
              <th>Model</th>
              <th>Status</th>
              <th className="exp__num">Končna vrednost</th>
              <th className="exp__num">Zaslužek</th>
              <th className="exp__num">Donos</th>
              <th className="exp__num">CAGR</th>
              <th className="exp__num">Pravilnih</th>
            </tr>
          </thead>
          <tbody>
            {razvrstiPoDonosu(exp.zagoni).map(z => (
              <tr key={z.id}>
                <td>
                  {z.model}{' '}
                  <span className={`exp__badge ${z.placljiv ? 'exp__badge--paid' : 'exp__badge--free'}`}>
                    {z.placljiv ? 'plačljiv' : 'brezplačen'}
                  </span>
                </td>
                <td>
                  {z.status === 'V_TEKU' && <span className="exp__spinner" />}
                  {STATUS[z.status]}
                  {z.napaka && <div className="exp__error">{z.napaka}</div>}
                </td>
                <td className="exp__num">{eur(z.koncnaVrednost)}</td>
                <td className={`exp__num ${barva(z.zasluzek)}`}>{zasluzekText(z.zasluzek)}</td>
                <td className={`exp__num ${barva(z.donos)}`}>{odstotek(z.donos)}</td>
                <td className={`exp__num ${barva(z.cagr)}`}>{odstotek(z.cagr)}</td>
                <td className="exp__num">
                  {z.delezPravilnih === null ? '–' : `${z.delezPravilnih.toLocaleString('sl-SI')} %`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {napakaRezultatov?.id === exp.id && (
        <p className="exp__error">Rezultatov ni mogoče naložiti: {napakaRezultatov.sporocilo}</p>
      )}
      {rezultati?.eksperimentId === exp.id && <RezultatiEksperimenta rezultati={rezultati} />}

      <section className="exp__card">
        <h2>Parametri</h2>
        <dl className="exp__params">
          <dt>Odločitveni datum</dt><dd>{exp.odlocitveniDatum}</dd>
          <dt>Zgodovina za model</dt><dd>{exp.letaZgodovine} {exp.letaZgodovine === 1 ? 'leto' : 'let'}</dd>
          <dt>Konec vrednotenja</dt><dd>{exp.konecVrednotenja}</dd>
          <dt>Kapital</dt><dd>{eur(exp.kapital)}</dd>
        </dl>
      </section>

      <section className="exp__card">
        <h2>Instrumenti ({exp.instrumenti.length})</h2>
        <div className="exp__chips">
          {exp.instrumenti.map(s => (
            <Link key={s.id} to={`/stocks/${s.id}`} className="exp__chip" title={s.ime}>{s.ticker}</Link>
          ))}
        </div>
      </section>
    </main>
  );
}

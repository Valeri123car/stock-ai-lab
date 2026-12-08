import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { Link } from 'react-router-dom';
import type { ExperimentResults } from '../types/types';
import { barva, odstotek } from '../utils/format';
import { grafPortfeljev } from '../utils/rezultati';
import { barveGrafa, zTemo } from '../utils/tema';
import { useTemnaTema } from '../hooks/useTemnaTema';

/** US-08: graf rasti portfeljev in odločitve vsakega modela z utemeljitvami. */
export default function RezultatiEksperimenta({ rezultati }: { rezultati: ExperimentResults }) {
  const { zagoni, kapital } = rezultati;
  const temna = useTemnaTema();
  const option = useMemo(() => zTemo(grafPortfeljev(zagoni, kapital), barveGrafa(temna)), [zagoni, kapital, temna]);

  if (zagoni.length === 0) return null;

  return (
    <>
      <section className="exp__card">
        <h2>Rast vrednosti portfeljev</h2>
        <ReactECharts option={option} style={{ height: 360 }} notMerge />
      </section>

      <section className="exp__card">
        <h2>Odločitve in utemeljitve</h2>
        <p className="exp__muted">
          Model je instrumente videl samo pod anonimno oznako; imena so razkrita po zaključku.
        </p>
        {zagoni.map((z, i) => (
          <details key={z.zagonId} className="exp__decisions" open={i === 0}>
            <summary>
              {z.model} <span className={barva(z.donos)}>{odstotek(z.donos)}</span>
            </summary>
            <div className="exp__scroll">
              <table className="exp__table">
                <thead>
                  <tr>
                    <th>Instrument</th>
                    <th>Odločitev</th>
                    <th className="exp__num">Dejanski donos</th>
                    <th>Utemeljitev</th>
                  </tr>
                </thead>
                <tbody>
                  {z.odlocitve.map((o) => (
                    <tr key={o.stockId}>
                      <td>
                        <Link to={`/stocks/${o.stockId}`}>{o.ticker}</Link>
                        <div className="exp__muted">{o.ime}</div>
                        {o.oznaka && <div className="exp__muted">model je videl <span className="exp__oznaka">{o.oznaka}</span></div>}
                      </td>
                      <td>
                        <span className={`exp__badge ${o.odlocitev === 'KUPI' ? 'exp__badge--buy' : 'exp__badge--skip'}`}>
                          {o.odlocitev === 'KUPI' ? 'kupi' : 'ne kupi'}
                        </span>
                        {o.pravilna !== null && (
                          <div className={o.pravilna ? 'exp__up' : 'exp__down'}>
                            {o.pravilna ? '✓ pravilna' : '✗ napačna'}
                          </div>
                        )}
                      </td>
                      <td className={`exp__num ${barva(o.donos)}`}>{odstotek(o.donos)}</td>
                      <td className="exp__reason">{o.utemeljitev}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ))}
      </section>
    </>
  );
}

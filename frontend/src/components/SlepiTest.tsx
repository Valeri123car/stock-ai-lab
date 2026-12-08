import type { CSSProperties } from 'react';
import { odstotek } from '../utils/format';
import './SlepiTest.css';

/** Resnične odločitve iz eksperimenta #6 (Nemotron 3 Ultra, odločitveni datum 4. 11. 2021, vrednotenje do 4. 11. 2026). */
const PRIMER = [
  { oznaka: 'S119', ticker: 'AMZN', kupi: true, donos: 53.02 },
  { oznaka: 'S117', ticker: 'AXP', kupi: false, donos: 104.98 },
  { oznaka: 'S120', ticker: 'TSLA', kupi: false, donos: -6.04 },
  { oznaka: 'S183', ticker: 'VFC', kupi: false, donos: -66.31 },
];

/** Uvodni prikaz slepega testa: kaj je model videl in kaj se je zgodilo v resnici (spec 004, K3). */
export default function SlepiTest() {
  return (
    <figure className="slepi">
      <table className="slepi__tabela">
        <thead>
          <tr>
            <th scope="col">Model je videl</th>
            <th scope="col">Odločil se je</th>
            <th scope="col">V resnici</th>
          </tr>
        </thead>
        <tbody>
          {PRIMER.map((p, i) => {
            const pravilna = p.kupi ? p.donos > 0 : p.donos <= 0;
            return (
              <tr key={p.oznaka} style={{ '--zamik': `${400 + i * 180}ms` } as CSSProperties}>
                <td className="slepi__oznaka">{p.oznaka}</td>
                <td>
                  <span className={p.kupi ? 'oznaka oznaka--poudarek' : 'oznaka'}>{p.kupi ? 'kupi' : 'ne kupi'}</span>
                </td>
                <td>
                  <span className="slepi__razkritje">
                    <span className="slepi__ticker">{p.ticker}</span>
                    <span className={p.donos > 0 ? 'slepi__donos slepi__donos--rast' : 'slepi__donos slepi__donos--padec'}>
                      {odstotek(p.donos)}
                    </span>
                    <span className="slepi__ocena" aria-label={pravilna ? 'pravilna odločitev' : 'napačna odločitev'}>
                      {pravilna ? '✓' : '✗'}
                    </span>
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <figcaption className="slepi__opis">
        Eksperiment #6: Nemotron 3 Ultra se je 4. 11. 2021 odločal o osmih instrumentih; tukaj štirje.
        Imena je izvedel šele StockLab, pet let pozneje.
      </figcaption>
    </figure>
  );
}

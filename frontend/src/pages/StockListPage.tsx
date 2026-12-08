import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import SlepiTest from '../components/SlepiTest';
import { useAuth } from '../hooks/useAuth';
import type { Stock } from '../types/types';
import './StockListPage.css';

export default function StockListPage() {
  const { session } = useAuth();
  const [query, setQuery] = useState('');
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      setError(null);
      api.stocks(query)
        .then(setStocks)
        .catch(e => setError(e.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <main className="stock-list">
      <section className="uvod" aria-labelledby="uvod-naslov">
        <div className="uvod__besedilo">
          <h1 id="uvod-naslov">Ali jezikovni model zna izbrati delnice, ki jih ne prepozna?</h1>
          <p className="uvod__opis">
            StockLab postavi model v preteklost in mu skrije imena. Odloča se samo na podlagi cen do izbranega dne,
            potem pa resnične kasnejše cene pokažejo, koliko bi zaslužil.
          </p>
          <ol className="uvod__koraki">
            <li>Izbereš instrumente, datum v preteklosti in kapital.</li>
            <li>Modeli vidijo samo anonimne oznake in cene do tega datuma, za vsako oznako pa odločijo, ali kupiti.</li>
            <li>StockLab izračuna donos vsakega modela in razkrije, kaj je bilo za oznakami.</li>
          </ol>
          {session ? (
            <div className="uvod__dejanja">
              <Link to="/eksperimenti/nov" className="gumb gumb--glavni">Nov eksperiment</Link>
              <Link to="/eksperimenti" className="gumb">Moji eksperimenti</Link>
            </div>
          ) : (
            <p className="uvod__prijava">Za preizkus klikni <strong>Prijava</strong> desno zgoraj: demo račun je že vpisan.</p>
          )}
        </div>
        <SlepiTest />
      </section>

      <h2 className="stock-list__naslov">Instrumenti v bazi</h2>
      <input
        className="stock-list__search"
        type="search"
        placeholder="Išči po imenu ali tickerju …"
        value={query}
        onChange={e => setQuery(e.target.value)}
      />

      {error && <p className="stock-list__error">Napaka pri nalaganju: {error}</p>}
      {loading && <p>Nalagam …</p>}

      {!loading && !error && (
        <>
          <p className="stock-list__count">{stocks.length} instrumentov, dnevne cene od leta 2011</p>
          {stocks.length === 0 ? (
            <p>Ni zadetkov.</p>
          ) : (
            <div className="kartica stock-list__kartica">
            <table className="stock-list__table">
              <thead>
                <tr><th>Ticker</th><th>Ime</th><th>Tip</th></tr>
              </thead>
              <tbody>
                {stocks.map(s => (
                  <tr key={s.id}>
                    <td><Link to={`/stocks/${s.id}`}>{s.ticker}</Link></td>
                    <td><Link to={`/stocks/${s.id}`}>{s.ime}</Link></td>
                    <td>
                      <span className={`badge badge--${s.tip.toLowerCase()}`}>
                        {s.tip === 'DELNICA' ? 'Delnica' : 'Sklad'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </>
      )}
    </main>
  );
}
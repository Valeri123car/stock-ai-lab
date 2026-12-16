import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import { format, subYears } from 'date-fns';
import { api } from '../api/client';
import type { Price, Stock } from '../types/types';
import { useTemnaTema } from '../hooks/useTemnaTema';
import { odstotek } from '../utils/format';
import { barveGrafa, zTemo } from '../utils/tema';
import './StockDetailPage.css';

type Period = '1L' | '5L' | 'VSE';

const PERIODS: { key: Period; label: string; years?: number }[] = [
  { key: '1L', label: '1 leto', years: 1 },
  { key: '5L', label: '5 let', years: 5 },
  { key: 'VSE', label: 'Vse' },
];

export default function StockDetailPage() {
  const { id } = useParams();
  const stockId = Number(id);

  const [stock, setStock] = useState<Stock | null>(null);
  const [prices, setPrices] = useState<Price[]>([]);
  const [period, setPeriod] = useState<Period>('1L');
  // nalaganje je izpeljano: ali so prikazane cene že za trenutni instrument in obdobje
  const kljuc = `${stockId}:${period}`;
  const [nalozenKljuc, setNalozenKljuc] = useState<string | null>(null);
  const loading = nalozenKljuc !== kljuc;
  const [error, setError] = useState<string | null>(null);

  // podatki o instrumentu (ime, ticker, tip)
  useEffect(() => {
    api.stocks()
      .then(list => setStock(list.find(s => s.id === stockId) ?? null))
      .catch(e => setError(e.message));
  }, [stockId]);

  // cene za izbrano obdobje
  useEffect(() => {
    let preklicano = false;
    const years = PERIODS.find(p => p.key === period)?.years;
    const from = years ? format(subYears(new Date(), years), 'yyyy-MM-dd') : undefined;

    const k = `${stockId}:${period}`;
    api.prices(stockId, from)
      .then(p => {
        if (preklicano) return;
        setPrices(p);
        setError(null);
      })
      .catch(e => { if (!preklicano) setError(e.message); })
      .finally(() => { if (!preklicano) setNalozenKljuc(k); });

    return () => { preklicano = true; };
  }, [stockId, period]);

  const change = useMemo(() => {
    if (prices.length < 2) return null;
    const first = prices[0].cena;
    const last = prices[prices.length - 1].cena;
    return ((last - first) / first) * 100;
  }, [prices]);

  const temna = useTemnaTema();
  const option = useMemo(() => zTemo({
    grid: { left: 60, right: 20, top: 20, bottom: 60 },
    tooltip: {
      trigger: 'axis',
      valueFormatter: (v: number) => v.toFixed(2),
    },
    xAxis: { type: 'time' },
    yAxis: { type: 'value', scale: true },
    dataZoom: [{ type: 'inside' }, { type: 'slider', height: 20, bottom: 10 }],
    series: [{
      type: 'line',
      name: stock?.ticker ?? 'Cena',
      showSymbol: false,
      lineStyle: { width: 1.5 },
      areaStyle: { opacity: 0.08 },
      data: prices.map(p => [p.datum, p.cena]),
    }],
  }, barveGrafa(temna)), [prices, stock, temna]);

  return (
    <main className="stock-detail">
      <Link to="/" className="stock-detail__back">← Nazaj na seznam</Link>

      <header className="stock-detail__header">
        <div>
          <h1>{stock ? stock.ime : 'Instrument'}</h1>
          {stock && (
            <p className="stock-detail__meta">
              <span className="stock-detail__ticker">{stock.ticker}</span>
              <span className={stock.tip === 'DELNICA' ? 'oznaka oznaka--poudarek' : 'oznaka oznaka--rast'}>
                {stock.tip === 'DELNICA' ? 'Delnica' : 'Sklad'}
              </span>
            </p>
          )}
        </div>
        {change !== null && (
          <div className={`stock-detail__change ${change >= 0 ? 'up' : 'down'}`}>
            {odstotek(Math.round(change * 10) / 10)}
          </div>
        )}
      </header>

      <div className="stock-detail__periods">
        {PERIODS.map(p => (
          <button
            key={p.key}
            type="button"
            aria-pressed={p.key === period}
            className={p.key === period ? 'active' : ''}
            onClick={() => setPeriod(p.key)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {error && <p className="stock-detail__error">Napaka pri nalaganju: {error}</p>}
      {loading && <p>Nalagam …</p>}
      {!loading && !error && prices.length === 0 && <p>Ni podatkov za izbrano obdobje.</p>}
      {!loading && !error && prices.length > 0 && (
        <div className="kartica stock-detail__graf">
          <ReactECharts option={option} style={{ height: 420 }} notMerge />
        </div>
      )}
    </main>
  );
}

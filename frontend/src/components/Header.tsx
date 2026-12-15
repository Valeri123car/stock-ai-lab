import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PrijavaZEposto from './PrijavaZEposto';
import './Header.css';

const povezava = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'header__povezava header__povezava--aktivna' : 'header__povezava';

export default function Header() {
  const { session, loading, ime, me, signOut } = useAuth();

  return (
    <header className="header">
      <div className="header__vsebina">
        <Link to="/" className="header__logo" aria-label="StockLab, domov">
          <span className="header__znak" aria-hidden="true">S</span>
          StockLab
        </Link>
        <nav className="header__nav" aria-label="Glavni meni">
          <NavLink to="/" end className={povezava}>Instrumenti</NavLink>
          {session && <NavLink to="/eksperimenti" end className={povezava}>Eksperimenti</NavLink>}
          {session && <NavLink to="/eksperimenti/nov" className={povezava}>Nov eksperiment</NavLink>}
          {session && <NavLink to="/modeli" className={povezava}>Modeli</NavLink>}
          {session && <NavLink to="/nastavitve" className={povezava}>Nastavitve</NavLink>}
        </nav>

        <div className="header__auth">
          {loading ? null : session ? (
            <>
              <span className="header__ime" title={ime ?? undefined}>{ime}</span>
              {me && (
                <span className="oznaka oznaka--poudarek">
                  {me.vloga === 'ADMINISTRATOR' ? 'admin' : 'raziskovalec'}
                </span>
              )}
              <button type="button" onClick={signOut}>Odjava</button>
            </>
          ) : (
            <PrijavaZEposto />
          )}
        </div>
      </div>
    </header>
  );
}

import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PrijavaZEposto from './PrijavaZEposto';
import './Header.css';

export default function Header() {
  const { session, loading, ime, me, signOut } = useAuth();

  return (
    <header className="header">
      <nav className="header__nav">
        <Link to="/" className="header__logo">StockLab</Link>
        <Link to="/">Instrumenti</Link>
        {session && <Link to="/eksperimenti">Eksperimenti</Link>}
        {session && <Link to="/eksperimenti/nov">Nov eksperiment</Link>}
        {session && <Link to="/nastavitve">Nastavitve</Link>}
      </nav>

      <div className="header__auth">
        {loading ? null : session ? (
          <>
            <span>{ime}</span>
            {me && (
              <span className="header__role">
                {me.vloga === 'ADMINISTRATOR' ? 'admin' : 'raziskovalec'}
              </span>
            )}
            <button onClick={signOut}>Odjava</button>
          </>
        ) : (
          <PrijavaZEposto />
        )}
      </div>
    </header>
  );
}

import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PrijavaZEposto from './PrijavaZEposto';
import './Header.css';

export default function Header() {
  const { session, loading, ime, slika, me, signIn, signOut } = useAuth();

  return (
    <header className="header">
      <nav className="header__nav">
        <Link to="/" className="header__logo">StockLab</Link>
        <Link to="/">Instrumenti</Link>
        {session && <Link to="/eksperimenti/nov">Nov eksperiment</Link>}
        {session && <Link to="/nastavitve">Nastavitve</Link>}
      </nav>

      <div className="header__auth">
        {loading ? null : session ? (
          <>
            {slika && (
              <img src={slika} alt="" className="header__avatar" referrerPolicy="no-referrer" />
            )}
            <span>{ime}</span>
            {me && (
              <span className="header__role">
                {me.vloga === 'ADMINISTRATOR' ? 'admin' : 'raziskovalec'}
              </span>
            )}
            <button onClick={signOut}>Odjava</button>
          </>
        ) : (
          <>
            <button onClick={signIn}>Prijava z Google</button>
            <PrijavaZEposto />
          </>
        )}
      </div>
    </header>
  );
}

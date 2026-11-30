// src/App.js
import React, { useState, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  Navigate
} from 'react-router-dom';
import './App.css';
import NeonSideArt from './components/NeonSideArt';
import Login from './Login';
import { auth } from './firebase';
import { onIdTokenChanged, signOut } from 'firebase/auth';
import Home from './components/Home';
import Admin from './components/Admin';
import Booking from './components/booking';
import GamesCatalog from './components/GamesCatalog'
import BookingEdit from "./components/BookingEdit";
import logo from './img/logo.png';
import { FaInstagram, FaTiktok, FaMapMarkerAlt } from 'react-icons/fa';


function ProtectedAdmin() {
  const [state, setState] = useState('loading');
  useEffect(() => {
    let active = true;
    let sequence = 0;
    const unsubscribe = onIdTokenChanged(auth, async user => {
      const current = ++sequence;
      let next = 'login';
      if (user) {
        try { next = (await user.getIdTokenResult()).claims.admin === true ? 'admin' : 'denied'; }
        catch { next = 'denied'; }
      }
      if (active && current === sequence) setState(next);
    });
    return () => { active = false; unsubscribe(); };
  }, []);
  if (state === 'loading') return <p>Проверяем доступ…</p>;
  if (state === 'denied') return <div className="login-form"><p>У этой учётной записи нет прав администратора.</p><button onClick={() => signOut(auth)}>Выйти</button></div>;
  if (state !== 'admin') return <Login />;
  return <><div className="admin-session"><button className="neo-button secondary" onClick={() => signOut(auth)}>Выйти из админ-панели</button></div><Admin /></>;
}

function PublicArt() {
  const { pathname } = useLocation();
  return /^\/(?:booking(?:\/edit)?|gamescatalog)?\/?$/i.test(pathname) ? <NeonSideArt key={pathname} /> : null;
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <Router>
      {/* Фон-обертка: кирпич + неон-импульсы */}
      <div className="site-bg">
        <div className="site-shell">
          <PublicArt />
          <header className="site-header">
            <div className="header-inner">
            <Link to="/" className="brand-link" aria-label="Neon Oasis — главная"><img src={logo} alt=""/><span className="brand-wordmark">NEON OASIS<small>GAMING & ENTERTAINMENT</small></span></Link>
            <nav className="desktop-nav" aria-label="Главное меню">
              <NavLink className="link" to="/" end>Главная</NavLink>
              <NavLink className="link" to="/booking">Бронирование</NavLink>
              <NavLink className="link" to="/GamesCatalog">Каталог игр</NavLink>
            </nav>
            <Link className="neo-button primary" to="/booking">Забронировать →</Link>

            {/* Гамбургер-кнопка */}
            <button type="button" className="hamburger" aria-label="Меню" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              <span></span>
              <span></span>
              <span></span>
            </button>
            </div>

            {/* Мобильное меню */}
            <nav className={`mobile-nav ${menuOpen ? 'active' : ''}`}>
              <Link className="link" to="/" onClick={() => setMenuOpen(false)}>Главная</Link>
              <Link className="link" to="/booking" onClick={() => setMenuOpen(false)}>Бронирование</Link>
              <Link className="link" to="/GamesCatalog" onClick={() => setMenuOpen(false)}> Каталог игр</Link>
            </nav>

          </header>

          <main className="main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/booking" element={<div className="art-route"><Booking /></div>} />
              <Route path="/admin" element={<ProtectedAdmin />} />
              <Route path="/GamesCatalog" element={<div className="art-route"><GamesCatalog /></div>} />
              <Route path="*" element={<Navigate to="/" replace />} />
              <Route path="/booking/edit" element={<div className="art-route"><BookingEdit /></div>} />
            </Routes>
          </main>

          <footer className="footer">
                <img src={logo} alt="Neon Oasis" />

                <div className="footer-info">
                  <div className="footer-line">
                    <span className="footer-label"></span>
                    <a
                      className="footer-link"
                      href="https://maps.app.goo.gl/Y3tEmM1bNQzSNhpR6"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      г. Бельцы, ул. Индепенденцей 64А
                    </a>
                  </div>

                  <div className="footer-line">
                    <span className="footer-label">Телефон:</span>
                    <a className="footer-link" href="tel:+37367103505">
                      +373 67 103 505
                    </a>
                  </div>
                </div>

                <div className="footer-media">
                  <a
                    href="https://www.instagram.com/neon_0asis?igsh=MWJyczZ0Ynd0YXUzcQ=="
                    target="_blank"
                    rel="noopener noreferrer"
                    className="media-link"
                  >
                    <FaInstagram className="icon neon" />
                    <span className="media-label">Наш Instagram</span>
                  </a>

                  <a
                    href="https://www.tiktok.com/@_neon_oasis_?_t=ZM-8xYVqXTaDzk&_r=1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="media-link"
                  >
                    <FaTiktok className="icon neon" />
                    <span className="media-label">Наш TikTok</span>
                  </a>

                  <a
                    href="https://maps.app.goo.gl/Y3tEmM1bNQzSNhpR6"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="media-link"
                  >
                    <FaMapMarkerAlt className="icon neon" />
                    <span className="media-label">Геолокация</span>
                  </a>
                </div>
              </footer>

        </div>
      </div>
    </Router>
  );
}

export default App;

import React, { useState } from 'react';
import { FaMapMarkerAlt, FaClock, FaPhoneAlt, FaDirections, FaStar } from 'react-icons/fa';

const address = 'Neon Oasis, Strada Independenței 64A, Bălți, Moldova';
const placeId = 'ChIJ5z1QzpRny0ARYROV5jJ-F4w';
const maps = 'https://maps.app.goo.gl/Y3tEmM1bNQzSNhpR6';
const embed = `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=17&output=embed`;
const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}&destination_place_id=${placeId}`;

export default function FindUs() {
  const [darkMap, setDarkMap] = useState(true);
  return (
    <section className="find-us-section" id="find-us" aria-labelledby="find-us-title">
      <div className="section-heading">
        <div className="eyebrow">03 / КОНТАКТЫ</div>
        <h2 id="find-us-title">Как нас <span>найти</span></h2>
        <p>Приходи в Neon Oasis — мы ждём тебя каждый день.</p>
      </div>
      <div className="find-us-panel">
        <div className="find-us-details">
          <h3>Neon Oasis</h3>
          <p className="find-us-subtitle">Игровой и развлекательный центр</p>
          <div className="find-us-detail"><FaMapMarkerAlt aria-hidden="true"/><div><span>Адрес</span><a href={maps} target="_blank" rel="noreferrer">г. Бельцы, ул. Индепенденцей 64А</a></div></div>
          <div className="find-us-detail"><FaClock aria-hidden="true"/><div><span>Режим работы</span><strong>Ежедневно, 12:00–00:00</strong></div></div>
          <div className="find-us-detail"><FaPhoneAlt aria-hidden="true"/><div><span>Телефон</span><a href="tel:+37367103505">+373 67 103 505</a></div></div>
          <div className="find-us-actions">
            <a className="neo-button primary" href={directions} target="_blank" rel="noreferrer"><FaDirections aria-hidden="true"/> Построить маршрут</a>
            <a className="neo-button secondary" href={maps} target="_blank" rel="noreferrer"><FaStar aria-hidden="true"/> Google Maps и отзывы</a>
          </div>
        </div>
        <div className="find-us-map-wrap">
          <div className="find-us-map-toolbar"><span><FaMapMarkerAlt aria-hidden="true"/> Бельцы · Neon Oasis</span><button type="button" onClick={() => setDarkMap(v => !v)} aria-pressed={darkMap}>{darkMap ? 'Светлая карта' : 'Тёмная карта'}</button></div>
          <iframe className={`find-us-map${darkMap ? ' is-dark' : ''}`} src={embed} title="Neon Oasis на Google Maps" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/>
          <a className="find-us-map-link" href={maps} target="_blank" rel="noreferrer">Открыть в Google Maps ↗</a>
        </div>
      </div>
    </section>
  );
}

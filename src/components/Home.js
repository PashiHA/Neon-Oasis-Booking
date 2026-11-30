import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import ps5 from '../img/ps5.png';
import vr from '../img/vr.png';
import billiard from '../img/billiard.png';
import autosimIcon from '../img/autosim_actyvity.png';
import pcIcon from '../img/pc.png';
import vrBooking from '../img/vr_booking.png';
import psBooking from '../img/ps5_booking.png';
import billiardBooking from '../img/billiard_booking.png';
import autosimBooking from '../img/autosim.png';
import pcBooking from '../img/pc_booking.png';
import ActivitiesSection from './ActivitiesSection';
import HomeSlider from './HomeSlider';
import GoogleReviews from './GoogleReviews';
import FindUs from './FindUs';
import { db } from '../firebase';
import { ref, onValue } from 'firebase/database';
import s1 from '../img/s1.jpg';
import s2 from '../img/s2.jpg';
import s3 from '../img/s3.jpg';
import s4 from '../img/s4.jpg';
import s5 from '../img/s5.jpg';
import s6 from '../img/s6.jpg';

const photos = [s1,s2,s3,s4,s5,s6];
const zones = [
  {key:'vr', name:'Виртуальная реальность', short:'VR', count:4, image:vrBooking},
  {key:'ps', name:'PlayStation 5', short:'PS5', count:2, image:psBooking},
  {key:'billiard', name:'Бильярд', short:'Стол', count:2, image:billiardBooking},
  {key:'autosim', name:'Автосимуляторы', short:'Симулятор', count:2, image:autosimBooking},
  {key:'pc', name:'Игровые ПК', short:'ПК', count:10, image:pcBooking}
];

function Home() {
  const homeRef = useRef(null);
  const [status, setStatus] = useState({});
  useEffect(() => {
    if (!homeRef.current || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('v4-entered'); observer.unobserve(entry.target); }
      });
    }, {threshold:0.12});
    homeRef.current.querySelectorAll('.section-heading, .gallery-section .photo-grid, .closing-banner').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  const [connection, setConnection] = useState('loading');
  const [now, setNow] = useState(Date.now());
  const [expandedZones, setExpandedZones] = useState({});
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 760px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)');
    const sync = () => setCompact(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    const statusesRef = ref(db, 'statuses');
    const unsubscribe = onValue(statusesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) setStatus(data);
      setConnection('ready');
    }, () => setConnection('error'));
    return () => unsubscribe();
  }, []);
  // Только отображение обратного отсчёта: не меняет статусы в Firebase.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const renderBox = (zone, idx) => {
    const key = `${zone.key}${idx + 1}`;
    const item = status[key];
    const itemStatus = item?.status || 'Свободно';
    const until = item?.until || null;
    const timeLeft = until ? Math.max(0, until - now) : 0;
    const totalMinutes = Math.floor(timeLeft / 60000);
    const timeDisplay = totalMinutes >= 60 ? `${Math.floor(totalMinutes / 60)} ч ${totalMinutes % 60} мин` : `${totalMinutes} мин`;
    const busy = itemStatus === 'Занято';
    const known = connection === 'ready';
    return (
      <article className={`equipment-card ${known ? (busy ? 'is-busy' : 'is-free') : 'is-unknown'}`} key={key}>
        <div className="equipment-picture"><img src={zone.image} alt="" loading="lazy"/><span className="equipment-number">{String(idx+1).padStart(2,'0')}</span></div>
        <div className="equipment-info">
          <h4>{zone.short} {idx+1}</h4>
          <span className="equipment-state"><i/>{known ? (busy ? 'Занято' : 'Свободно') : 'Нет данных'}</span>
          <span className="equipment-time">{known ? (busy ? (until ? `Осталось ${timeDisplay}` : 'Время не указано') : 'Доступно сейчас') : 'Ожидаем статус'}</span>
        </div>
      </article>
    );
  };

  return (
    <div ref={homeRef} className="home neon-home">
      <section className="oasis-hero" aria-label="Neon Oasis">
        <HomeSlider images={photos} interval={5000}/>
        <div className="hero-copy">
          <div className="eyebrow"><span/> ИГРОВОЙ И РАЗВЛЕКАТЕЛЬНЫЙ ЦЕНТР · БЕЛЬЦЫ</div>
          <h1>Твой мир<br/><span>без границ.</span></h1>
          <p>VR, PlayStation 5, бильярд, автосимуляторы и игровые ПК — всё в одном месте. Собирай друзей и погружайся в Neon Oasis.</p>
          <div className="hero-actions"><Link className="neo-button primary" to="/booking">Забронировать <span>→</span></Link><a className="neo-button secondary" href="#availability">Свободные места</a></div>
          <div className="hero-meta"><span>Бельцы, Индепенденцей 64А</span><span>12:00–00:00</span></div>
        </div>
        <div className="hero-photo-label">NEON OASIS <span> / </span> РЕАЛЬНЫЕ ФОТО</div>
      </section>

      <ActivitiesSection vr={vr} ps5={ps5} billiard={billiard} pcIcon={pcIcon} autosimIcon={autosimIcon}/>

      <section className="availability-section" id="availability">
        <div className="section-heading split-heading"><div><div className="eyebrow">01 / В РЕАЛЬНОМ ВРЕМЕНИ</div><h2>Занятость <span>в заведении</span></h2><p>Выбери своё место. Статусы поступают из системы администратора.</p></div><span role="status" className={`live-label ${connection === 'ready' ? '' : 'offline'}`}><i/>{connection === 'ready' ? 'LIVE · СТАТУСЫ' : connection === 'error' ? 'НЕТ ДАННЫХ' : 'ЗАГРУЗКА'}</span></div>
        <div className="status-legend"><span><i className="legend-free"/> Свободно</span><span><i className="legend-busy"/> Занято</span><span>Время — до окончания текущего сеанса</span></div>
        <div className="zone-list">
          {zones.map(zone => {
            const busyCount = Array.from({length:zone.count},(_,i)=>status[`${zone.key}${i+1}`]?.status === 'Занято').filter(Boolean).length;
            const isOpen = !compact || !!expandedZones[zone.key];
            const summary = connection === 'ready' ? (compact ? `${busyCount} из ${zone.count} занято` : `${zone.count-busyCount} из ${zone.count} свободно`) : connection === 'error' ? 'Нет данных' : `${zone.count} мест · загрузка`;
            const summaryNode = <span className={`zone-summary ${connection !== 'ready' ? 'summary-unknown' : busyCount === zone.count ? 'summary-full' : busyCount ? 'summary-partial' : 'summary-free'}`}><i/>{summary}</span>;
            return <div className={`zone-panel zone-${zone.key} ${isOpen ? 'zone-open' : 'zone-collapsed'}`} key={zone.key}>
              {compact ? <h3 className="zone-mobile-heading"><button type="button" className="zone-toggle" aria-expanded={isOpen} aria-controls={`zone-equipment-${zone.key}`} onClick={() => setExpandedZones(prev => ({...prev,[zone.key]:!prev[zone.key]}))}><span className="zone-mobile-name">{zone.name}</span>{summaryNode}<span className="zone-chevron" aria-hidden="true"/></button></h3> : <div className="zone-title"><h3>{zone.name}</h3>{summaryNode}</div>}
              <div className="zone-equipment" id={`zone-equipment-${zone.key}`} hidden={!isOpen}><div className="equipment-grid">{Array.from({length:zone.count},(_,i)=>renderBox(zone,i))}</div></div>
            </div>;
          })}
        </div>
        <div className="availability-end"><span>Хочешь гарантировать себе место?</span><Link to="/booking" className="neo-button primary">Выбрать время →</Link></div>
      </section>
      <section className="gallery-section"><div className="section-heading"><div className="eyebrow">02 / АТМОСФЕРА</div><h2>Внутри <span>Neon Oasis</span></h2><p>Посмотри, как выглядит наше пространство.</p></div><div className="photo-grid">{photos.map((photo,i)=><img key={photo} src={photo} alt={`Neon Oasis — фото ${i+1}`} loading="lazy"/>)}</div></section>
      <FindUs/>
      <GoogleReviews/>
      <section className="closing-banner"><div><div className="eyebrow">ТВОЯ СЛЕДУЮЩАЯ ИГРА</div><h2>Готов к новым впечатлениям?</h2><p>Забронируй время и приходи в Neon Oasis.</p></div><Link className="neo-button primary" to="/booking">Забронировать →</Link></section>
    </div>
  );
}
export default Home;

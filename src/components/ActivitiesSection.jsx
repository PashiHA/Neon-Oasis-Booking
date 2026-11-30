import React, { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './ActivitiesSection.css';

export default function ActivitiesSection({vr,ps5,billiard,pcIcon,autosimIcon}) {
  const items = [
    {key:'vr', title:'VR-игры', img:vr, desc:'Погрузись в другой мир', tint:'cyan'},
    {key:'ps', title:'PlayStation 5', img:ps5, desc:'Играй вместе с друзьями', tint:'violet'},
    {key:'billiard', title:'Бильярд', img:billiard, desc:'Точность и азарт', tint:'cyan'},
    {key:'pc', title:'Игровые ПК', img:pcIcon, desc:'Твой следующий уровень', tint:'violet'},
    {key:'autosim', title:'Автосимуляторы', img:autosimIcon, desc:'Почувствуй скорость', tint:'pink'},
  ];
  const track = useRef(null);
  const drag = useRef(null);
  const ignoreClick = useRef(false);
  const wrapTimer = useRef(0);
  const period = () => {
    const el = track.current;
    return el && el.children.length >= 6 ? el.children[5].offsetLeft - el.children[0].offsetLeft : 0;
  };
  const normalize = () => {
    const el = track.current;
    const width = period();
    if (!el || !width) return;
    if (el.scrollLeft < width * .5) el.scrollLeft += width;
    else if (el.scrollLeft > width * 1.5) el.scrollLeft -= width;
  };
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    el.scrollLeft = period();
    let lastPeriod = period();
    const resize = () => {
      const next = period();
      if (lastPeriod && next && next !== lastPeriod) el.scrollLeft = (el.scrollLeft / lastPeriod) * next;
      lastPeriod = next;
    };
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    observer?.observe(el);
    window.addEventListener('resize', resize);
    return () => { observer?.disconnect(); window.removeEventListener('resize', resize); clearTimeout(wrapTimer.current); };
  }, []);
  const onScroll = () => {
    clearTimeout(wrapTimer.current);
    if (!drag.current?.moved) wrapTimer.current = setTimeout(normalize, 110);
  };
  const slide = direction => {
    const el = track.current;
    if (!el) return;
    normalize();
    const step = period() / items.length;
    el.scrollBy({left:direction * step,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  };
  const onPointerDown = event => {
    ignoreClick.current = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    clearTimeout(wrapTimer.current);
    drag.current = {id:event.pointerId, start:event.clientX, last:event.clientX, moved:false};
  };
  const onPointerMove = event => {
    const state = drag.current;
    const el = track.current;
    if (!state || !el || event.pointerId !== state.id) return;
    if (!(event.buttons & 1)) { endDrag(event); return; }
    if (!state.moved && Math.abs(event.clientX - state.start) < 6) return;
    if (!state.moved) { state.moved = true; ignoreClick.current = true; el.setPointerCapture(event.pointerId); el.classList.add('is-dragging'); }
    el.scrollLeft -= event.clientX - state.last;
    state.last = event.clientX;
    normalize();
    event.preventDefault();
  };
  const endDrag = event => {
    const state = drag.current;
    const el = track.current;
    if (!state || !el || event.pointerId !== state.id) return;
    drag.current = null;
    el.classList.remove('is-dragging');
    if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
    normalize();
  };
  return <section className="activities" id="activities">
    <div className="section-heading"><div className="eyebrow">ВЫБЕРИ СВОЁ РАЗВЛЕЧЕНИЕ</div><h2>Играй. Гоняй. <span>Отдыхай.</span></h2><p>Пять игровых направлений — одна атмосфера.</p></div>
    <div className="activity-carousel" role="region" aria-label="Карусель развлечений">
      <button type="button" className="activity-arrow previous" aria-label="Предыдущее развлечение" onClick={()=>slide(-1)}>‹</button>
      <div ref={track} className="activity-grid activity-track" onScroll={onScroll} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onPointerLeave={event=>{if(drag.current&&!drag.current.moved)endDrag(event);}} onDragStart={event=>event.preventDefault()} onClickCapture={event=>{if(ignoreClick.current&&event.detail!==0){event.preventDefault();event.stopPropagation();ignoreClick.current=false;}}}>
        {[0,1,2].flatMap(copy=>items.map(item=><Link key={`${copy}-${item.key}`} to={`/Booking?activity=${encodeURIComponent(item.key)}`} tabIndex={copy===1?0:-1} aria-hidden={copy!==1?true:undefined} className={`activity-tile tint-${item.tint}`}><div className="activity-image"><img src={item.img} alt="" loading="lazy" draggable={false}/></div><div className="activity-copy"><h3>{item.title}</h3><p>{item.desc}</p><span>Выбрать <b>↗</b></span></div></Link>))}
      </div>
      <button type="button" className="activity-arrow next" aria-label="Следующее развлечение" onClick={()=>slide(1)}>›</button>
    </div>
    <div className="activity-scroll-hint"><span aria-hidden="true">↔</span> <span className="hint-mouse">Листай стрелками или перетаскивай карточки</span><span className="hint-touch">Листай пальцем в любую сторону</span></div>
  </section>;
}

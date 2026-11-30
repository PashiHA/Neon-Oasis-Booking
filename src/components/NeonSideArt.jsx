import React, { useEffect, useState } from 'react';

const shapes = {
  ps: <><path d="M22 13 37 8l7 7v73l-8 7-14-6zM37 8v80M22 89l-5 5h33M44 16l9 7v61l-9 4"/><path d="M57 58c-5 0-8 5-10 13l-3 10c-2 8 4 11 9 7l8-8h13l8 8c5 4 11 1 9-7l-3-10c-2-8-5-13-10-13zM54 70h10m-5-5v10"/><circle cx="78" cy="69" r="2"/><circle cx="84" cy="74" r="2"/></>,
  vr: <><path d="M16 35q-8 0-8 15v17q0 12 12 12h19l11-8 11 8h19q12 0 12-12V50q0-15-8-15zM18 35V27q32-21 64 0v8M8 50H2v15h6m84-15h6v15h-6"/><rect x="18" y="45" width="64" height="24" rx="9"/><path d="M29 56h10m22 0h10M44 27h12"/></>,
  mouse: <><path d="M50 10c-18 0-30 13-30 33v21c0 20 12 33 30 33s30-13 30-33V43C80 23 68 10 50 10zM21 43h58M50 10v33"/><rect x="45" y="21" width="10" height="17" rx="5"/><path d="M50 10V5m-19 58q0 20 16 23"/></>,
  keyboard: <><rect x="5" y="25" width="90" height="52" rx="8"/>{Array.from({length:3},(_,r)=>Array.from({length:7},(_,c)=><rect key={`${r}-${c}`} x={12+c*11} y={32+r*10} width="8" height="7" rx="1"/>))}<rect x="26" y="63" width="48" height="7" rx="2"/><path d="M10 81h80"/></>,
  controller: <><path d="M26 29c-12 0-17 15-22 37-3 15 5 20 14 12l15-13h34l15 13c9 8 17 3 14-12-5-22-10-37-22-37zM20 48h18m-9-9v18M44 38h12"/><circle cx="76" cy="42" r="3"/><circle cx="84" cy="50" r="3"/><circle cx="76" cy="58" r="3"/><circle cx="68" cy="50" r="3"/><circle cx="40" cy="56" r="5"/><circle cx="60" cy="56" r="5"/></>,
  racing: <><circle cx="50" cy="50" r="39"/><circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="10"/><path d="M22 38l19 8m18 0 19-8M50 60v20M44 17h12"/></>
};
const decorations = [
  {shape:'ps', side:'left', top:23, color:'#cf70f7', angle:-12, at:100},
  {shape:'vr', side:'right', top:24, color:'#68def8', angle:12, at:160},
  {shape:'mouse', side:'left', top:49, color:'#67dcf6', angle:14, at:360},
  {shape:'keyboard', side:'right', top:50, color:'#ea71cf', angle:-15, at:430},
  {shape:'controller', side:'left', top:76, color:'#ea71cf', angle:-9, at:700},
  {shape:'racing', side:'right', top:77, color:'#aa8fff', angle:12, at:780}
];

export default function NeonSideArt() {
  const [depth, setDepth] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => { frame = 0; const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); const depth = Math.max(window.scrollY, window.scrollY / range * 800); setDepth(previous => Math.max(previous, depth)); };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); if (frame) window.cancelAnimationFrame(frame); };
  }, []);
  return <div className="neon-side-art" aria-hidden="true">{decorations.map(item => <div key={item.shape} className={`neon-side-item ${item.side} ${depth >= item.at ? 'has-arrived' : ''}`} style={{'--art-top':`${item.top}%`,'--art-color':item.color,'--art-angle':`${item.angle}deg`}}><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" focusable="false">{shapes[item.shape]}</svg></div>)}</div>;
}

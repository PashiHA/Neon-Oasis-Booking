import React, {useEffect,useState,useRef} from 'react';
import './HomeSlider.css';
export default function HomeSlider({images=[],interval=5000}) {
 const [index,setIndex]=useState(0);
 const [paused,setPaused]=useState(false);
 const startX=useRef(null);
 const count=images.length;
 useEffect(()=>{if(count<2||paused||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const id=setInterval(()=>setIndex(i=>(i+1)%count),Math.max(interval,800));return()=>clearInterval(id);},[count,interval,paused]);
 const step=(n)=>setIndex(i=>(i+n+count)%count);
 if(!count)return null;
 return <div className="slider" aria-label="Фотографии Neon Oasis" aria-roledescription="карусель" onTouchStart={e=>{startX.current=e.changedTouches[0].clientX;}} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-(startX.current??e.changedTouches[0].clientX);if(Math.abs(dx)>40)step(dx<0?1:-1);startX.current=null;}}>
 {images.map((src,i)=><div key={src} className={`slide ${i===index?'is-active':''}`} aria-hidden={i!==index} style={{backgroundImage:`url(${src})`}}/>)}
 <div className="slider-controls"><button type="button" aria-label="Предыдущее фото" onClick={()=>step(-1)}>‹</button><div className="dots">{images.map((_,i)=><button type="button" key={i} className={`dot ${i===index?'active':''}`} aria-label={`Фото ${i+1}`} aria-pressed={i===index} onClick={()=>setIndex(i)}/>)}</div><button type="button" aria-label="Следующее фото" onClick={()=>step(1)}>›</button><button type="button" aria-label={paused?'Продолжить слайдер':'Остановить слайдер'} onClick={()=>setPaused(p=>!p)}>{paused?'▶':'Ⅱ'}</button></div>
 </div>;
}

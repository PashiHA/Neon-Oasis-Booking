import React,{useState} from 'react';
import {ref,push,set} from 'firebase/database';
import {db,auth} from '../firebase';
import {useCatalogSections} from './GamesCatalog';
import './CatalogAdmin.css';
export default function CatalogAdmin(){
 const [open,setOpen]=useState(false);
 return <section className="catalog-admin"><button type="button" className="neo-button secondary" onClick={()=>setOpen(!open)} aria-expanded={open}>{open?'Свернуть каталог':'Управление каталогом игр'}</button>{open&&<Editor/>}</section>;
}
function Editor(){
 const {sections,catalogState,metaState}=useCatalogSections();
 const [syncing,setSyncing]=useState(false);const [syncMessage,setSyncMessage]=useState('');
 async function syncMeta(){
  setSyncing(true);setSyncMessage('Получаем оба каталога Meta…');
  try {
   if(!auth.currentUser)throw Error('Войдите в админ-панель');
   const base=(process.env.REACT_APP_API_URL||'').replace(/\/$/,'');
   const r=await fetch(`${base}/api/vr-games/refresh`,{method:'POST',headers:{Authorization:`Bearer ${await auth.currentUser.getIdToken()}`,Accept:'application/json'}});
   if(!r.ok)throw Error(`Сервер вернул ${r.status}. Проверьте журнал VR-сервера.`);
   const result=await r.json();if(!Array.isArray(result.games)||!result.games.length)throw Error('Сервер не подтвердил сохранение');
   setSyncMessage(`Сохранено в Firebase: ${result.games.length} игр.`);
  }catch(e){setSyncMessage(`Обновление не подтверждено: ${e.message}. Предыдущий каталог остаётся; проверьте дату и сервер.`);}finally{setSyncing(false);}
 }
 const [catalog,setCatalog]=useState('ps');const [selection,setSelection]=useState('');const [title,setTitle]=useState('');const [url,setUrl]=useState('');const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);
 const items=sections.find(s=>s.key===catalog)?.items||[];
 const keyFor=g=>g._editId?`edit:${g._editId}`:`base:${g._baseKey}`;
 const current=items.find(g=>keyFor(g)===selection);
 const changeSelection=value=>{const game=items.find(g=>keyFor(g)===value);setSelection(value);setTitle(game?.title||'');setUrl(game?.imageUrl||'');setMessage('');};
 async function save(e){e.preventDefault();setMessage('');const name=title.trim();const imageUrl=url.trim();let valid=false;try{const parsed=new URL(imageUrl);valid=parsed.protocol==='https:'&&!parsed.username&&!parsed.password;}catch{}if(!name||name.length>120||!valid||imageUrl.length>2048){setMessage('Укажите название до 120 символов и корректную HTTPS-ссылку на изображение.');return;}
 if(catalogState!=='ready'){setMessage('Нет подключения к каталогу.');return;}
 if(selection&&!current){setMessage('Игра больше не найдена. Выберите её снова.');return;}
 if(items.some(g=>keyFor(g)!==selection&&g.title.trim().toLowerCase()===name.toLowerCase())){setMessage('Игра с таким названием уже есть. Выберите её для редактирования.');return;}
 setBusy(true);try{const target=current?._editId?ref(db,`gameCatalogEdits/${current._editId}`):push(ref(db,'gameCatalogEdits'));await set(target,{catalog,title:name,imageUrl,baseKey:current?._baseKey||'',baseTitle:current?._baseTitle||''});setSelection(`edit:${target.key}`);setMessage('Сохранено. Изменения видны посетителям сайта.');}catch{setMessage('Не удалось сохранить. Проверьте соединение и права администратора.');}finally{setBusy(false);}}
 return <><div className="catalog-editor"><h2>Синхронизация Meta Horizon+</h2><p>Последнее сохранение: {metaState.updatedAt?new Date(metaState.updatedAt).toLocaleString('ru-RU',{timeZone:'Europe/Chisinau'}):'ещё нет'} · {metaState.count} игр</p><button type="button" className="neo-button secondary" disabled={syncing} onClick={syncMeta}>{syncing?'Обновление…':'Обновить VR-игры из Meta'}</button>{syncMessage&&<p role="status">{syncMessage}</p>}</div><form onSubmit={save} className="catalog-editor"><h2>Добавление и редактирование игр</h2><p>Выбери каталог и игру или добавь новую. Изменения сохраняются в Firebase.</p><label>Каталог<select disabled={busy} value={catalog} onChange={e=>{setCatalog(e.target.value);setSelection('');setTitle('');setUrl('');setMessage('');}}>{sections.map(s=><option key={s.key} value={s.key}>{s.title}</option>)}</select></label><label>Игра<select disabled={busy} value={selection} onChange={e=>changeSelection(e.target.value)}><option value="">＋ Добавить новую игру</option>{items.map(g=><option key={keyFor(g)} value={keyFor(g)}>{g.title}</option>)}</select></label><label>Название<input required maxLength={120} disabled={busy} value={title} onChange={e=>setTitle(e.target.value)}/></label><label>Ссылка на фото (HTTPS)<input type="url" required maxLength={2048} disabled={busy} value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://…"/></label>{/^https:\/\//i.test(url)&&<img className="catalog-preview" key={url} src={url} alt="Предпросмотр обложки" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.style.display='none';}}/>}<button type="submit" disabled={busy||catalogState!=='ready'} className="neo-button primary">{busy?'Сохранение…':selection?'Сохранить изменения':'Добавить игру'}</button>{catalogState!=='ready'&&<p role="status">{catalogState==='loading'?'Загрузка каталога…':'Нет доступа к базе каталога'}</p>}{message&&<p role="status">{message}</p>}</form></>;
}

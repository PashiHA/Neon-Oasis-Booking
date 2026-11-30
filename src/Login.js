import React, {useState} from 'react';
import {signInWithEmailAndPassword, setPersistence, browserSessionPersistence} from 'firebase/auth';
import {auth} from './firebase';
import './Login.css';
export default function Login(){
 const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();setError('');setBusy(true);try{await setPersistence(auth,browserSessionPersistence);await signInWithEmailAndPassword(auth,email.trim(),password);}catch{setError('Не удалось войти. Проверьте данные или обратитесь к администратору.');}finally{setPassword('');setBusy(false);}}
 return <form className="login-form" onSubmit={submit}><h2>Вход в панель администратора</h2><label>E-mail<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Пароль<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy}>{busy?'Вход…':'Войти'}</button>{error&&<p role="alert">{error}</p>}</form>;
}

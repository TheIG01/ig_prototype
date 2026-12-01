import {useState} from 'react';
/** Тема (авто/светлая/тёмная) и сброс раскладки. Хранится в localStorage (igp.theme) */
export type Theme='auto'|'light'|'dark';
const K='igp.theme';
export const getTheme=():Theme=>{try{const v=localStorage.getItem(K);return v==='light'||v==='dark'?v:'auto'}catch{return'auto'}};
export const applyTheme=(t:Theme)=>{const r=document.documentElement;if(t==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',t)};
export const setTheme=(t:Theme)=>{try{t==='auto'?localStorage.removeItem(K):localStorage.setItem(K,t)}catch{/* память недоступна */}applyTheme(t)};
export const resetLayout=()=>{try{['igp.sw','igp.pw','igp.fold'].forEach(k=>localStorage.removeItem(k))}catch{/* память недоступна */}location.reload()};
export function ThemeRow(){
const[t,setT]=useState<Theme>(getTheme());
return<>
<div className="set-row"><div><b>Тема</b><p>Авто — как в системе. Холст с макетом остаётся светлым</p></div><div className="seg">{([['auto','Авто'],['light','Светлая'],['dark','Тёмная']] as const).map(([k,l])=><button key={k} className={t===k?'on':''} onClick={()=>{setT(k);setTheme(k)}}>{l}</button>)}</div></div>
<div className="set-row"><div><b>Раскладка</b><p>Ширина панелей и свёрнутые секции вернутся к исходным</p></div><button className="btn" onClick={resetLayout}>Сбросить раскладку</button></div>
</>}

import {useState,useEffect} from 'react';
import {X,PanelBottom} from 'lucide-react';
import {useStore} from '../../store';
import type {Sheet} from '../../store';
import {LinkEditor} from '../canvas/LinkEditor';

/** Одна закреплённая внизу кнопка для мобильной версии страницы. Режим «слева»: кнопка и две иконки мессенджеров. */
export function StickyBar({sh}:{sh:Sheet}){
 const [open,setOpen]=useState(false);const set=useStore(s=>s.setSticky);const q=sh.sb;const [r,setR]=useState<{l:number;w:number;b:number}|null>(null);
 useEffect(()=>{if(!q){setR(null);return}const st=document.querySelector<HTMLElement>('.stage');if(!st)return;
  const calc=()=>{const cv=st.querySelector<HTMLElement>('.cv');const a=st.getBoundingClientRect();const c=cv?.getBoundingClientRect();if(!c)return;setR({l:c.left,w:c.width,b:innerHeight-a.bottom+12})};
  calc();st.addEventListener('scroll',calc,{passive:true});addEventListener('resize',calc);const t=setInterval(calc,600);
  return()=>{st.removeEventListener('scroll',calc);removeEventListener('resize',calc);clearInterval(t)}},[q]);
 const side=q?.lay==='side';
 return<>
  {q&&r&&<div className="sbp" style={{left:r.l,width:r.w,bottom:r.b}}><span className="sbp-b">{q.t||'Кнопка'}</span>{side&&<><i/><i/></>}</div>}
  <button type="button" className="pps-fab" onClick={()=>setOpen(!open)} title="Одна кнопка, закреплённая внизу экрана на мобильной версии"><PanelBottom size={15}/>Кнопка внизу</button>
  {open&&<div className="pps" role="dialog" aria-label="Кнопка внизу">
   <div className="pps-h"><b>Кнопка внизу экрана</b><button type="button" onClick={()=>setOpen(false)} aria-label="Закрыть"><X size={16}/></button></div>
   <label className="pps-k"><input type="checkbox" checked={!!q} onChange={e=>set(sh.id,e.target.checked?{}:null)}/>Показывать на мобильной версии</label>
   {q&&<>
    <label className="pps-r"><span>Текст кнопки</span><input className="inp" value={q.t} onChange={e=>set(sh.id,{t:e.target.value})}/></label>
    <div className="pps-g"><span>Куда ведёт</span><LinkEditor value={q.ln} onChange={v=>set(sh.id,{ln:v})}/></div>
    <div className="pps-g"><span>Вид</span><div className="pps-s">
     <button type="button" className={!side?'on':''} onClick={()=>set(sh.id,{lay:'full'})}>Одна кнопка</button>
     <button type="button" className={side?'on':''} onClick={()=>set(sh.id,{lay:'side'})}>Кнопка и мессенджеры</button></div></div>
    {side&&<>
     <label className="pps-r"><span>WhatsApp</span><input className="inp" value={q.wa??''} placeholder="wa.me/79000000000" onChange={e=>set(sh.id,{wa:e.target.value})}/></label>
     <label className="pps-r"><span>Telegram</span><input className="inp" value={q.tg??''} placeholder="t.me/username" onChange={e=>set(sh.id,{tg:e.target.value})}/></label></>}
   </>}
   <div className="pps-f"><button type="button" className="pri" onClick={()=>setOpen(false)}>Готово</button></div>
  </div>}
 </>}

import {useEffect,useState} from 'react';
import {Search,ChevronRight} from 'lucide-react';
const KEY='igp.fold';
const load=():string[]=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};
const save=(a:string[])=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch{/* память недоступна */}};
/** Секции правой панели сворачиваются по клику на заголовок; состояние помнится */
export function useSecFold(){useEffect(()=>{if(1)return;
const apply=()=>{const shut=load();document.querySelectorAll<HTMLElement>('.panel .sec').forEach(sec=>{const h=sec.querySelector(':scope>h4');if(!h)return;h.setAttribute('role','button');h.setAttribute('tabindex','0');const k=(h.textContent||'').split(':')[0].split('·')[0].trim();const on=shut.includes(k);sec.classList.toggle('shut',on);h.setAttribute('aria-expanded',String(!on))})};
const flip=(h:Element)=>{const sec=h.parentElement;if(!sec)return;const k=(h.textContent||'').split(':')[0].split('·')[0].trim();const a=load();const i=a.indexOf(k);if(i<0)a.push(k);else a.splice(i,1);save(a);apply()};
const click=(e:MouseEvent)=>{const h=(e.target as HTMLElement).closest('.panel .sec>h4');if(h)flip(h)};
const key=(e:KeyboardEvent)=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target as HTMLElement;if(t.matches?.('.panel .sec>h4')){e.preventDefault();flip(t)}};
let raf=0;const mo=new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(apply)});
mo.observe(document.body,{childList:true,subtree:true});apply();
document.addEventListener('click',click);document.addEventListener('keydown',key);
return()=>{mo.disconnect();document.removeEventListener('click',click);document.removeEventListener('keydown',key)}},[])}
/** Хлебные крошки: Проект → Лист → Блок. Каждая часть кликабельна */
export function Crumbs({items}:{items:{label:string;title?:string;onClick?:()=>void}[]}){return<nav className="crumbs" aria-label="Где я">{items.map((c,i)=><span key={i} className="cr">{i>0&&<ChevronRight size={14} aria-hidden/>}{c.onClick?<button type="button" title={c.title} onClick={c.onClick}>{c.label}</button>:<b title={c.title}>{c.label}</b>}</span>)}</nav>}
/** Окно горячих клавиш с поиском */
const printKeys=(help:[string,[string,string][]][])=>{const x=(v:string)=>v.replace(/&/g,"&amp;").replace(/</g,"&lt;");const w=window.open("","_blank");if(!w)return;w.document.write("<title>Горячие клавиши</title><style>body{font:13px sans-serif;columns:2;margin:20px}h4{margin:14px 0 4px}div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #ddd;padding:2px 0;break-inside:avoid}kbd{font-weight:600;white-space:nowrap}</style>"+help.map(([g,r])=>"<h4>"+x(g)+"</h4>"+r.map(([k,l])=>"<div><span>"+x(l)+"</span><kbd>"+x(k)+"</kbd></div>").join("")).join(""));w.document.close();w.print()};
export function KeysBody({help}:{help:[string,[string,string][]][]}){const [q,setQ]=useState('');const t=q.trim().toLowerCase();
const rows=help.map(([g,r])=>[g,r.filter(([k,l])=>!t||k.toLowerCase().includes(t)||l.toLowerCase().includes(t)||g.toLowerCase().includes(t))] as [string,[string,string][]]).filter(([,r])=>r.length);
return<><div className="keys-s"><Search size={16}/><input className="inp" autoFocus placeholder="Найти клавишу или действие" aria-label="Поиск по горячим клавишам" value={q} onChange={e=>setQ(e.target.value)}/><button className="btn" onClick={()=>printKeys(help)}>Печать</button></div>
<div className="keys-g">{rows.map(([g,r])=><div key={g}><h4>{g}</h4>{r.map(([k,l],i)=><div className="krow" key={k+i}><span>{l}</span><kbd>{k}</kbd></div>)}</div>)}{!rows.length&&<p className="hint">Ничего не найдено</p>}</div></>}
/** Тянем край левой панели: ширина помнится, двойной клик возвращает */
try{const sw=localStorage.getItem('igp.sw');if(sw)document.documentElement.style.setProperty('--sw',sw+'px')}catch{/* память недоступна */}
export function SideGrip(){const down=(e:React.PointerEvent)=>{e.preventDefault();e.stopPropagation();const p=document.querySelector<HTMLElement>('.app>.side');if(!p)return;const sx=e.clientX,w0=p.offsetWidth,r=document.documentElement;let w=w0;
const mv=(q:PointerEvent)=>{w=Math.max(200,Math.min(480,Math.round(w0+q.clientX-sx)));r.style.setProperty('--sw',w+'px')};const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);try{localStorage.setItem('igp.sw',String(w))}catch{/* память недоступна */}};addEventListener('pointermove',mv);addEventListener('pointerup',up)};
const reset=(e:React.MouseEvent)=>{e.stopPropagation();document.documentElement.style.removeProperty('--sw');try{localStorage.removeItem('igp.sw')}catch{/* память недоступна */}};
return<div className="sgrip" title="Потяни, чтобы изменить ширину. Двойной клик: вернуть" onClick={e=>e.stopPropagation()} onPointerDown={down} onDoubleClick={reset}><i/></div>}

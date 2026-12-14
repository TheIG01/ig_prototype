import {useState,useEffect} from 'react';import type React from 'react';
import {ArrowUp,ArrowDown,X,Plus,Copy,RotateCcw,Pencil,Check,Trash2} from 'lucide-react';
import {getSets,saveSet,resetSet,copySet,isDefaultSet,isEditedSet,setOf,setCount,whenOf,pickOf} from '../../lib/tplGoals';import type {PageSet,SetPage} from '../../lib/tplGoals';
import {setLabel} from '../../lib/tplSetAdd';
import {TPLS,CATS} from '../../lib/tpl';import type {Tpl} from '../../lib/tpl';
import './goals.css';

/** список шаблонов обновляется сам, когда пользователь их правит */
const useSets=()=>{const [,f]=useState(0);useEffect(()=>{const h=()=>f(n=>n+1);window.addEventListener('ig-sets',h);return()=>window.removeEventListener('ig-sets',h)},[]);return getSets()};

/** левая колонка библиотеки: только шаблоны лендингов */
export function GoalNav({nav}:{g:string;nav:(id:string,label:string,n:number)=>React.ReactNode;cnt:(cats:string[])=>number}){
const sets=useSets();
return<><h4>Шаблоны лендингов</h4>{sets.map(x=>nav('set:'+x.id,x.label,setCount(x)))}</>}

/** плашка «когда использовать» над выбранной группой блоков */
export function WhenHead({g,cat}:{g:string;cat?:string}){
const p=pickOf(g);const t=p?p.hint:cat?whenOf('',cat):undefined;
if(!t)return null;
return<div className="pchint gwhen"><b>{p?p.label:'Когда использовать'}.</b> {t}</div>}

const move=<T,>(a:T[],i:number,d:-1|1)=>{const j=i+d;if(j<0||j>=a.length)return a;const r=[...a];[r[i],r[j]]=[r[j],r[i]];return r};

/** выбранный шаблон: карточки блоков в порядке шаблона, кнопка «добавить всё» и режим правки структуры */
export function SetView({g,card,onAdd}:{g:string;card:(t:Tpl,pre:string)=>React.ReactNode;onAdd:(s:PageSet)=>void}){
useSets();const s=setOf(g);const [ed,setEd]=useState(false);const [pick,setPick]=useState<Record<number,string>>({});
if(!s)return null;
const upd=(pages:SetPage[])=>saveSet({...s,pages});
const setPage=(i:number,p:Partial<SetPage>)=>upd(s.pages.map((x,j)=>j===i?{...x,...p}:x));
const names=(c:string)=>TPLS.filter(t=>t.cat===c).map(t=>t.name);
return<div className="gset"><div className="pchint gwhen"><b>{s.label}.</b> {s.hint}</div>
<div className="gset-b"><button type="button" className="btn pri" onClick={()=>onAdd(s)}>{setLabel(s)}</button>
<button type="button" className={'btn'+(ed?' on':'')} onClick={()=>setEd(!ed)}>{ed?<Check size={14}/>:<Pencil size={14}/>}{ed?'Готово':'Изменить шаблон'}</button>
<button type="button" className="btn" title="Сделать свою копию шаблона и менять её как угодно" onClick={()=>copySet(s)}><Copy size={14}/>Копия</button>
{isDefaultSet(s.id)&&isEditedSet(s.id)&&<button type="button" className="btn" onClick={()=>resetSet(s.id)}><RotateCcw size={14}/>Сбросить</button>}
{!isDefaultSet(s.id)&&<button type="button" className="btn dng" onClick={()=>{resetSet(s.id);setEd(false)}}><Trash2 size={14}/>Удалить</button>}
{!ed&&<span>Или кликай по отдельным блокам ниже: добавится только он.</span>}</div>
{ed&&<div className="sed"><input className="inp" value={s.label} maxLength={60} aria-label="Название шаблона" onChange={e=>saveSet({...s,label:e.target.value})}/>
<textarea className="inp" rows={3} value={s.hint} aria-label="Описание шаблона" onChange={e=>saveSet({...s,hint:e.target.value})}/></div>}
{s.pages.map((p,i)=><div key={i} className={ed?'sed-p':undefined}>
{ed?<div className="sed-h"><input className="inp" value={p.name} aria-label="Название страницы" onChange={e=>setPage(i,{name:e.target.value})}/>
<select className="inp" value={p.kind??'page'} aria-label="Тип листа" onChange={e=>setPage(i,{kind:e.target.value as 'page'|'popup'})}><option value="page">Страница</option><option value="popup">Поп-ап</option></select>
<button type="button" className="btn ic" title="Страницу выше" onClick={()=>upd(move(s.pages,i,-1))}><ArrowUp size={14}/></button><button type="button" className="btn ic" title="Страницу ниже" onClick={()=>upd(move(s.pages,i,1))}><ArrowDown size={14}/></button>
<button type="button" className="btn ic" title="Удалить страницу" onClick={()=>upd(s.pages.filter((_,j)=>j!==i))}><X size={14}/></button></div>
:<h4>{p.kind==='popup'?'Поп-ап':'Страница'}{s.pages.length>1?` ${i+1}`:''}: {p.name}</h4>}
{ed?<div className="sed-l">{p.blocks.map((n,j)=><div key={j} className="sed-r"><span>{n}</span>
<button type="button" className="btn ic" title="Выше" onClick={()=>setPage(i,{blocks:move(p.blocks,j,-1)})}><ArrowUp size={13}/></button><button type="button" className="btn ic" title="Ниже" onClick={()=>setPage(i,{blocks:move(p.blocks,j,1)})}><ArrowDown size={13}/></button>
<button type="button" className="btn ic" title="Убрать блок" onClick={()=>setPage(i,{blocks:p.blocks.filter((_,k)=>k!==j)})}><X size={13}/></button></div>)}
<div className="sed-r"><select className="inp" value={pick[i]??''} aria-label="Добавить блок" onChange={e=>setPick({...pick,[i]:e.target.value})}><option value="">Добавить блок…</option>{CATS.map(c=><optgroup key={c} label={c}>{names(c).map(n=><option key={n} value={n}>{n}</option>)}</optgroup>)}</select>
<button type="button" className="btn" disabled={!pick[i]} onClick={()=>{setPage(i,{blocks:[...p.blocks,pick[i]]});setPick({...pick,[i]:''})}}><Plus size={14}/>Добавить</button></div></div>
:<div className="pg">{p.blocks.map((n,j)=>{const t=TPLS.find(x=>x.name===n);return t?card(t,`s${i}-${j}-`):null})}</div>}</div>)}
{ed&&<button type="button" className="btn" onClick={()=>upd([...s.pages,{name:'Новая страница',blocks:['Шапка','Подвал']}])}><Plus size={14}/>Добавить страницу</button>}</div>}

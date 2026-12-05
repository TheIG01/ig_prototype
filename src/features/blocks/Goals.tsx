import {useState} from 'react';import type React from 'react';
import {ChevronDown,ChevronRight} from 'lucide-react';
import {GOALS,NICHES,PAGE_SETS,setOf,setCount,whenOf,pickOf} from '../../lib/tplGoals';import type {PageSet} from '../../lib/tplGoals';
import {setLabel} from '../../lib/tplSetAdd';
import {TPLS} from '../../lib/tpl';import type {Tpl} from '../../lib/tpl';
import './goals.css';

const KEY='ig.lib.gp';
const SECS=[['goal','По цели блока'],['niche','По нише'],['set','Наборы страниц']] as const;
const ld=():string[]=>{try{const v=JSON.parse(localStorage.getItem(KEY)??'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]}catch{return[]}};

/** три сворачиваемых списка в левой колонке библиотеки: цели, ниши, наборы страниц */
export function GoalNav({g,nav,cnt}:{g:string;nav:(id:string,label:string,n:number)=>React.ReactNode;cnt:(cats:string[])=>number}){
const [open,setOpen]=useState<string[]>(ld);
const tgl=(k:string)=>{const n=open.includes(k)?open.filter(x=>x!==k):[...open,k];setOpen(n);try{localStorage.setItem(KEY,JSON.stringify(n))}catch{/* хранилище недоступно */}};
return<>{SECS.map(([k,label])=>{const items=k==='goal'?GOALS:k==='niche'?NICHES:PAGE_SETS;const on=open.includes(k)||g.startsWith(k+':');
return<div key={k} className="gn">
<button type="button" className="gnt" aria-expanded={on} onClick={()=>tgl(k)}>{on?<ChevronDown size={14}/>:<ChevronRight size={14}/>}<span>{label}</span><small>{items.length}</small></button>
<div className="gnl" hidden={!on}>{items.map(x=>nav(k+':'+x.id,x.label,'cats' in x?cnt(x.cats):setCount(x)))}</div></div>})}</>}

/** плашка «когда использовать» над выбранной целью, нишей или группой */
export function WhenHead({g,cat}:{g:string;cat?:string}){
const p=pickOf(g);const t=p?p.hint:cat?whenOf('',cat):undefined;
if(!t)return null;
return<div className="pchint gwhen"><b>{p?p.label:'Когда использовать'}.</b> {t}</div>}

/** выбранный набор страниц: подсказка, кнопка «добавить всё» и карточки блоков в порядке набора */
export function SetView({g,card,onAdd}:{g:string;card:(t:Tpl,pre:string)=>React.ReactNode;onAdd:(s:PageSet)=>void}){
const s=setOf(g);if(!s)return null;
return<div className="gset"><div className="pchint gwhen"><b>{s.label}.</b> {s.hint}</div>
<div className="gset-b"><button type="button" className="btn pri" onClick={()=>onAdd(s)}>{setLabel(s)}</button><span>Или кликай по отдельным блокам ниже: добавится только он.</span></div>
{s.pages.map((p,i)=><div key={i}><h4>{s.pages.length>1?`Страница ${i+1}: ${p.name}`:'Порядок блоков'}</h4><div className="pg">{p.blocks.map((n,j)=>{const t=TPLS.find(x=>x.name===n);return t?card(t,`s${i}-${j}-`):null})}</div></div>)}</div>}

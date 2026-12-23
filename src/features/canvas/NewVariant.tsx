import {useEffect,useMemo,useState} from 'react';import {createPortal} from 'react-dom';
import {Copy,FilePlus2,LibraryBig,ChevronLeft} from 'lucide-react';
import {useStore} from '../../store';import type {Block,VSrc} from '../../store';import {TPLS,CATS,buildTpl} from '../../lib/tpl';import {Thumb} from '../blocks/blocks';import {VL,vIdx} from '../../lib/variants';
/** новый вариант блока: дубль текущего, пустой или из библиотеки блоков */
export function NewVariant({b,onClose}:{b:Block;onClose:()=>void}){
const add=useStore(s=>s.addVariantNew);const my=useStore(s=>s.data?.blockTpls)??[];const [lib,setLib]=useState(false);const [q,setQ]=useState('');const [cat,setCat]=useState('');const [lim,setLim]=useState(12);
const st=useStore(s=>s.data?.projects.find(p=>p.id===s.projectId)?.style);
useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();onClose()}};window.addEventListener('keydown',k,true);return()=>window.removeEventListener('keydown',k,true)},[onClose]);
const go=(src:VSrc)=>{add(b.id,src);onClose()};const n=q.trim().toLowerCase();
const mine=my.filter(t=>!n||t.name.toLowerCase().includes(n));const found=TPLS.filter(t=>(!cat||t.cat===cat)&&(!n||(t.name+' '+t.cat).toLowerCase().includes(n)));const ready=found.slice(0,lim);
const cards=useMemo(()=>ready.map(t=>({t,p:buildTpl(t)})),[q,cat,lim,lib]);
return createPortal(<div className="modal" onMouseDown={e=>e.target===e.currentTarget&&onClose()} onPointerDown={e=>e.stopPropagation()}><div className={'sheet dl'+(lib?' nv-wide':'')}>
<h2>Новый вариант блока</h2>
{!lib?<div className="delo-list">
<button type="button" className="delo" autoFocus onClick={()=>go({k:'copy'})}><span className="delo-ic"><Copy size={20}/></span><span><b>Дубль текущего</b><small>Копия варианта {VL[vIdx(b)]}: меняешь только отличия</small></span></button>
<button type="button" className="delo" onClick={()=>go({k:'blank'})}><span className="delo-ic"><FilePlus2 size={20}/></span><span><b>Пустой</b><small>Чистый блок, собираешь с нуля</small></span></button>
<button type="button" className="delo" onClick={()=>setLib(true)}><span className="delo-ic"><LibraryBig size={20}/></span><span><b>Из библиотеки блоков</b><small>Выбрать готовый макет или свой шаблон</small></span></button></div>
:<><input className="inp" autoFocus placeholder="Найти блок" value={q} onChange={e=>{setQ(e.target.value);setLim(12)}}/>
<select aria-label="Раздел" value={cat} onChange={e=>{setCat(e.target.value);setLim(12)}}><option value="">Все разделы</option>{CATS.map(c=><option key={c}>{c}</option>)}</select>
<div className="nv-lib">{mine.length>0&&<small>Мои шаблоны</small>}{mine.map(t=><button type="button" key={t.id} onClick={()=>go({k:'tpl',id:t.id})}>{t.name}{t.cat?<em>{t.cat}</em>:null}</button>)}
{cards.length>0&&<small>Готовые блоки: {found.length}</small>}<div className="nv-grid">{cards.map(({t,p})=><button type="button" key={t.name} onClick={()=>go({k:'built',name:t.name})}><Thumb els={p.els.desktop} h={p.h.desktop} dev="desktop" tw={188} st={st}/><span>{t.name}</span><em>{t.cat}</em></button>)}</div>
{found.length>lim&&<button type="button" className="nv-more" onClick={()=>setLim(lim+12)}>Показать ещё</button>}
{!mine.length&&!ready.length&&<small>Ничего не найдено</small>}</div></>}
<div className="btnrow">{lib&&<button type="button" className="btn" onClick={()=>setLib(false)}><ChevronLeft size={14}/>Назад</button>}<button type="button" className="btn" onClick={onClose}>Отмена</button></div>
</div></div>,document.body)}

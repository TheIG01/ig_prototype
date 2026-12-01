import {lazy,Suspense,useEffect,useMemo,useRef,useState} from 'react';
import {Search,X} from 'lucide-react';import {createPortal} from 'react-dom';import type React from 'react';
import type {El} from '../../store';
import {SHAPES,MOCKS,BULLETS,artHtml} from '../../lib/art';
import {ICON_LIST} from '../../lib/icons';import {FF_KINDS,ffPatch} from '../../lib/ff';import {CMP_KINDS,cmpPatch,cmpHtml} from '../../lib/cmp';import type {PStyle} from '../../lib/art';
const ElLib=lazy(()=>import('./ElLib'));const TabsBuilder=lazy(()=>import('./TabsBuilder'));

type Pick=(t:El['t'],x:Partial<El>)=>void;
const TABS=['Фигуры','Иконки','Мокапы','Списки','Формы','Табы','Библиотека'] as const;
/** default size of a new element by kind: circle stays round, arrow stays wide */
export const SIZE:Record<string,[number,number]>={circle:[160,160],star:[160,160],poly:[160,160],cross:[120,120],ellipse:[200,120],capsule:[200,64],arr1:[200,40],arr2:[200,40],elbow:[200,120],arc:[200,120],tri:[160,140],diamond:[160,160],arrow:[220,100],tag:[220,64],ribbon:[240,64],pill:[220,64],para:[220,100],fold:[200,160],bubble:[240,140],
phone:[220,440],browser:[480,320],laptop:[460,300],tablet:[340,440]};
const sz=(k:string):[number,number]=>SIZE[k]??[200,140];
function CmPv({p}:{p:Partial<El>}){const e={id:'p',t:'cmp',x:0,y:0,text:'',w:300,h:120,...p} as El;const w=Math.max(20,e.w),h=Math.max(20,e.h),k=Math.min(1,150/w,46/h);
return<span className="cm-pv" style={{width:Math.round(w*k),height:Math.round(h*k)}}><span className="cm-in" style={{width:w,height:h,transform:`scale(${k})`}} dangerouslySetInnerHTML={{__html:cmpHtml(e)}}/></span>}
const mk=(p:Partial<El>):El=>({id:'p',t:'shape',x:0,y:0,w:44,h:34,text:'',...p});
export const Prev=({e}:{e:El})=><span className="prev" style={{width:e.w,height:e.h}} dangerouslySetInnerHTML={{__html:artHtml(e)}}/>;

/** lib: вкладка «Библиотека»: n растёт при каждом запросе (Alt+2, Shift+I, Ctrl+Alt+K), save растёт при Ctrl+Alt+K */
export interface LibProps{n:number;save:number;st?:PStyle;sel:El[];onPut:(es:El[],w:number,name:string)=>void}
export function InsertPanel({onPick,onClose,lib}:{onPick:Pick;onClose:()=>void;lib:LibProps}){
const [tab,setTab]=useState<typeof TABS[number]>(lib.n>0?'Библиотека':'Фигуры');useEffect(()=>{if(lib.n>0)setTab('Библиотека')},[lib.n]);const [q,setQ]=useState('');const ref=useRef<HTMLInputElement>(null);
useEffect(()=>{if(tab==='Иконки')ref.current?.focus()},[tab]);
const icons=useMemo(()=>{const f=q.trim().toLowerCase();return ICON_LIST.filter(([id,ru,cat])=>!f||id.includes(f)||ru.toLowerCase().includes(f)||cat.toLowerCase().includes(f))},[q]);
const pickShape=(k:string)=>{const [w,h]=sz(k);onPick('shape',{sh:k,w,h})};
const [zp,setZp]=useState<{x:number;y:number;h:string}|null>(null);const zt=useRef<ReturnType<typeof setTimeout>>();
useEffect(()=>()=>clearTimeout(zt.current),[]);
const zoomOff=()=>{clearTimeout(zt.current);setZp(null)};
const zoomOver=(e:React.MouseEvent<HTMLElement>)=>{if(!['Списки','Формы','Табы','Мокапы'].includes(tab)||matchMedia('(hover:none)').matches)return;const c=(e.target as HTMLElement).closest('.cell');if(!c||(c as HTMLElement).dataset.z==='1')return;const pv=c.querySelector('.prev,.tb-pv,.cm-pv');if(!pv){zoomOff();return}
const pr=e.currentTarget.getBoundingClientRect(),r=c.getBoundingClientRect(),h=pv.outerHTML;clearTimeout(zt.current);zt.current=setTimeout(()=>{const W=300;const x=pr.right+12+W<window.innerWidth?pr.right+12:Math.max(8,pr.left-12-W);setZp({x,y:Math.max(8,Math.min(r.top-10,window.innerHeight-260)),h})},200)};
return<div className={'ins-p'+(tab==='Библиотека'||tab==='Табы'?' wide':'')} role="dialog" aria-label="Элементы" onPointerDown={e=>e.stopPropagation()} onMouseOver={zoomOver} onMouseLeave={zoomOff}>
<div className="ins-h"><div className="seg">{TABS.map(t=><button key={t} className={tab===t?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</div><button className="btn ic" onClick={onClose} aria-label="Закрыть"><X size={14}/></button></div>
{tab==='Фигуры'&&<div className="ins-g c5">{SHAPES.map(([k,l])=><button key={k} className="cell" title={l} onClick={()=>pickShape(k)}><Prev e={mk({sh:k,w:44,h:k==='arrow'||k==='tag'||k==='ribbon'||k==='pill'?24:38,fill:'#EAF0FF',stroke:'#2F6BFF',sw:1.5})}/><small>{l}</small></button>)}</div>}
{tab==='Иконки'&&<><label className="search"><Search size={14}/><input ref={ref} placeholder="Найти иконку: телефон, доставка, награда" value={q} onChange={e=>setQ(e.target.value)}/></label>
<div className="ins-g c7 sc">{icons.map(([id,ru])=><button key={id} className="cell ic" title={ru} onClick={()=>onPick('icon',{ic:id,w:48,h:48})}><Prev e={mk({t:'icon',ic:id,w:26,h:26})}/></button>)}{!icons.length&&<p className="mut">Ничего не нашлось</p>}</div></>}
{tab==='Мокапы'&&<div className="ins-g c4">{MOCKS.map(([k,l])=>{const [w,h]=sz(k);const r=Math.min(46/w,52/h);return<button key={k} className="cell tall" title={l} onClick={()=>onPick('mock',{mk:k,w,h})}><Prev e={mk({t:'mock',mk:k,w:w*r,h:h*r})}/><small>{l}</small></button>})}</div>}
{tab==='Списки'&&<div className="ins-g c2">{BULLETS.map(([k,l])=><button key={k} className="cell list" title={l} onClick={()=>onPick('list',{bu:k,w:320,h:120,text:'Первый пункт\nВторой пункт\nТретий пункт'})}><span className="prev lst" dangerouslySetInnerHTML={{__html:artHtml(mk({t:'list',bu:k,text:'Выгода один\nВыгода два\nВыгода три',w:120,h:50}))}}/><small>{l}</small></button>)}</div>}
{tab==='Формы'&&<div className="sc"><p className="ins-t">Поля формы</p><div className="ins-g c2">{FF_KINDS.map(x=><button key={x.k} className="cell list" title={x.l} onClick={()=>onPick('input',{...ffPatch(x.k),w:x.k==='choice'?300:280})}><span className="prev-f"><Prev e={mk({t:'input',w:150,h:40,...ffPatch(x.k),...{w:150,h:40}})}/></span><small>{x.l}</small></button>)}</div>
<p className="ins-t">Компоненты для просмотра</p><div className="ins-g c2">{CMP_KINDS.map(x=><button key={x.k} className="cell list" title={x.l} onClick={()=>onPick('cmp',cmpPatch(x.k))}><CmPv p={cmpPatch(x.k)}/><small>{x.l}</small></button>)}</div></div>}
{tab==='Табы'&&<Suspense fallback={<p className="mut">Загружаю табы</p>}><TabsBuilder onPick={onPick}/></Suspense>}
{tab==='Библиотека'&&<Suspense fallback={<p className="mut">Загружаю библиотеку</p>}><ElLib st={lib.st} sel={lib.sel} saveReq={lib.save} onPut={lib.onPut}/></Suspense>}
{tab!=='Библиотека'&&tab!=='Формы'&&tab!=='Табы'&&<p className="ins-f">Выбери элемент и потяни на холсте, чтобы нарисовать · E открывает и закрывает</p>}{zp&&createPortal(<div className="zoom-pv" style={{left:zp.x,top:zp.y}}><div className="zoom-in" dangerouslySetInnerHTML={{__html:zp.h}}/></div>,document.body)}</div>}

import {useEffect,useRef} from 'react';
import {Copy,Trash2,Lock,Unlock,Eye,EyeOff,Group,Ungroup} from 'lucide-react';
import {useStore} from '../../store';
import type {Dev,El} from '../../store';
import {uid} from '../../lib/uid';
/** плавающая панель действий над выделенным элементом (держит размер по обратному зуму) */
export function FloatBar({dev,e}:{dev:Dev;e:El}){
const s=useStore();const stop=(ev:{stopPropagation:()=>void})=>ev.stopPropagation();
return<div className={'fbar'+(e.y<56?' below':'')} role="toolbar" aria-label="Действия с элементом" onPointerDown={stop} onDoubleClick={stop}>
<button type="button" className="btn ic" title="Дублировать (Ctrl+D)" aria-label="Дублировать" onClick={()=>s.dupEl(dev,e.id)}><Copy size={14}/></button>
<button type="button" className="btn ic" title={e.lk?'Разблокировать':'Заблокировать'} aria-label="Блокировка" onClick={()=>s.patchEls(dev,[e.id],{lk:e.lk?undefined:1 as const})}>{e.lk?<Unlock size={14}/>:<Lock size={14}/>}</button>
<button type="button" className="btn ic" title="Скрыть" aria-label="Скрыть" onClick={()=>s.patchEls(dev,[e.id],{hid:1 as const})}><EyeOff size={14}/></button>
<button type="button" className="btn ic danger" title="Удалить (Delete)" aria-label="Удалить" onClick={()=>s.delEls(dev,[e.id])}><Trash2 size={14}/></button>
</div>}
/** контекстное меню по правому клику на элементе */
export function CtxMenu({x,y,dev,ids,onClose}:{x:number;y:number;dev:Dev;ids:string[];onClose:()=>void}){
const s=useStore();const ref=useRef<HTMLDivElement>(null);
useEffect(()=>{const k=(ev:KeyboardEvent)=>{if(ev.key==='Escape')onClose()};const d=(ev:PointerEvent)=>{if(!ref.current?.contains(ev.target as Node))onClose()};window.addEventListener('keydown',k);window.addEventListener('pointerdown',d,true);window.addEventListener('blur',onClose);return()=>{window.removeEventListener('keydown',k);window.removeEventListener('pointerdown',d,true);window.removeEventListener('blur',onClose)}},[onClose]);
useEffect(()=>{ref.current?.querySelector('button')?.focus()},[]);
const go=(f:()=>void)=>()=>{f();onClose()};
const L=Math.min(x,window.innerWidth-220),T=Math.min(y,window.innerHeight-300);
return<div ref={ref} className="ctxm" role="menu" style={{left:Math.max(8,L),top:Math.max(8,T)}}>
<button type="button" role="menuitem" onClick={go(()=>s.dupEls(dev,ids,16,ids.map(()=>uid())))}><Copy size={14}/>Дублировать<kbd>Ctrl+D</kbd></button>
<button type="button" role="menuitem" onClick={go(()=>s.clipSetMany(dev,ids))}><Copy size={14}/>Копировать<kbd>Ctrl+C</kbd></button>
{ids.length>1&&<button type="button" role="menuitem" onClick={go(()=>s.groupEls(dev,ids,true))}><Group size={14}/>Сгруппировать</button>}
<button type="button" role="menuitem" onClick={go(()=>s.groupEls(dev,ids,false))}><Ungroup size={14}/>Разгруппировать</button>
<i className="ctxs"/>
<button type="button" role="menuitem" onClick={go(()=>s.patchEls(dev,ids,{lk:1 as const}))}><Lock size={14}/>Заблокировать<kbd>Ctrl+Shift+L</kbd></button>
<button type="button" role="menuitem" onClick={go(()=>s.patchEls(dev,ids,{hid:1 as const}))}><EyeOff size={14}/>Скрыть<kbd>Ctrl+Shift+H</kbd></button>
<i className="ctxs"/>
<button type="button" role="menuitem" className="danger" onClick={go(()=>s.delEls(dev,ids))}><Trash2 size={14}/>Удалить<kbd>Del</kbd></button>
</div>}

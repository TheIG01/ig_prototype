import {useEffect,useRef,useState} from 'react';
/** Вычисляет «120», «+16», «-8», «*2», «/2», «100/3», «(20+4)*2». Относительные знаки считаются от текущего значения. Неверный ввод даёт null. */
export function calcExpr(src:string,cur:number):number|null{
let t=src.replace(/,/g,'.').replace(/[×х]/g,'*').replace(/[÷:]/g,'/').replace(/px/gi,'').replace(/\s+/g,'');if(!t)return null;
if(/^[+\-*/]/.test(t))t=String(cur)+t;
if(!/^[\d+\-*/().]+$/.test(t))return null;
try{const v=Function('"use strict";return ('+t+')')() as unknown;return typeof v==='number'&&isFinite(v)?v:null}catch{return null}}
/** Числовое поле как в Figma: формулы (+16, *2, 100/3), стрелки ↑↓ (Shift: ×10), колесо мыши в фокусе, перетаскивание подписи, Enter подтверждает, Esc отменяет */
export function NumField({label,value,onChange,min=-99999,max=99999,step=1,disabled,title,wide}:{label:string;value:number;onChange:(v:number)=>void;min?:number;max?:number;step?:number;disabled?:boolean;title?:string;wide?:boolean}){
const [txt,setTxt]=useState<string|null>(null);const ref=useRef<HTMLInputElement>(null);const cur=useRef(value);cur.current=value;
const clamp=(v:number)=>Math.max(min,Math.min(max,Math.round(v)));
const commit=(src:string)=>{const v=calcExpr(src,cur.current);setTxt(null);if(v!==null&&clamp(v)!==cur.current)onChange(clamp(v))};
useEffect(()=>{const el=ref.current;if(!el)return;const w=(e:WheelEvent)=>{if(document.activeElement!==el)return;e.preventDefault();onChange(clamp(cur.current+(e.deltaY<0?1:-1)*(e.shiftKey?10:1)*step))};el.addEventListener('wheel',w,{passive:false});return()=>el.removeEventListener('wheel',w)});
const scrub=(e:React.PointerEvent)=>{if(disabled||e.button!==0)return;e.preventDefault();const sx=e.clientX,v0=cur.current;let moved=false;
const mv=(q:PointerEvent)=>{const d=q.clientX-sx;if(!moved&&Math.abs(d)<3)return;moved=true;onChange(clamp(v0+Math.round(d/2)*step*(q.shiftKey?10:1)))};
const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);document.body.style.cursor='';if(!moved)ref.current?.focus()};
document.body.style.cursor='ew-resize';addEventListener('pointermove',mv);addEventListener('pointerup',up)};
return<label className={'num nf'+(wide?' wide':'')} title={title??'Формулы: +16, -8, *2, 100/3. ↑↓ меняют на 1, Shift на 10. Потяни за букву, чтобы менять мышью'}><span className="nfl" onPointerDown={scrub}>{label}</span>
<input ref={ref} type="text" inputMode="decimal" disabled={disabled} value={txt??String(Math.round(value))} onFocus={e=>e.target.select()} onChange={e=>setTxt(e.target.value)}
onBlur={()=>{if(txt!==null)commit(txt)}}
onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();commit(txt??String(value));(e.target as HTMLInputElement).select()}else if(e.key==='Escape'){e.stopPropagation();setTxt(null);(e.target as HTMLInputElement).blur()}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();e.stopPropagation();const base=txt!==null?calcExpr(txt,cur.current)??cur.current:cur.current;const nv=clamp(base+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:1)*step);setTxt(null);onChange(nv)}}}/></label>}

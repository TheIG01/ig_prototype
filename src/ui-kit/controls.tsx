import {useEffect,useLayoutEffect,useRef,useState,cloneElement} from 'react';import type {ReactElement,ReactNode,RefObject} from 'react';import {createPortal} from 'react-dom';
import {NumField} from '../features/canvas/NumField';
const HEX=/^#[0-9a-f]{6}/i;
/** Число с формулами (+16, *2), ↑↓, колесом и перетаскиванием подписи. Обёртка над NumField в стиле ui-kit */
export function NumInput({label,value,onChange,min,max,step,unit,disabled,title}:{label:string;value:number;onChange:(v:number)=>void;min?:number;max?:number;step?:number;unit?:string;disabled?:boolean;title?:string}){
return<div className="k-num"><NumField label={label} value={value} onChange={onChange} min={min} max={max} step={step} disabled={disabled} title={title}/>{unit&&<small>{unit}</small>}</div>}
/** выбор из списка: нативный select (доступен с клавиатуры), items=[значение,подпись] */
export function Select<T extends string|number>({value,items,onChange,label,placeholder,disabled}:{value:T|undefined;items:readonly (readonly [T,string])[];onChange:(v:T)=>void;label?:string;placeholder?:string;disabled?:boolean}){
const sel=<select className="k-select" aria-label={label} disabled={disabled} value={value===undefined?'':String(value)} onChange={e=>{const it=items.find(([v])=>String(v)===e.target.value);if(it)onChange(it[0])}}>{value===undefined&&<option value="" disabled>{placeholder??'—'}</option>}{items.map(([v,l])=><option key={String(v)} value={String(v)}>{l}</option>)}</select>;
return label?<label className="k-field"><span>{label}</span>{sel}</label>:sel}
/** цвет: палитра проекта, «без цвета», свой цвет. value пусто = def */
export function ColorField({label,value,def,pal,none,onChange}:{label:string;value?:string;def:string;pal:readonly string[];none?:boolean;onChange:(v:string|undefined)=>void}){
const cur=value??def;
return<div className="k-color"><span>{label}</span><div className="k-sw">{pal.map(c=><button key={c} type="button" className={value?.toLowerCase()===c.toLowerCase()?'on':''} style={{background:c}} title={c} aria-label={label+' '+c} onClick={()=>onChange(c)}/>)}
{none&&<button type="button" className={'none'+(value==='none'?' on':'')} title="Без цвета" aria-label={label+': без цвета'} onClick={()=>onChange('none')}/>}
<label className="pick" title="Свой цвет"><input type="color" aria-label={label+': свой цвет'} value={HEX.test(cur)?cur.slice(0,7):'#000000'} onChange={e=>onChange(e.target.value)}/></label></div></div>}
function usePos(open:boolean,anchor:RefObject<HTMLElement|null>,ref:RefObject<HTMLElement|null>){const [p,setP]=useState<{x:number;y:number}|null>(null);
useLayoutEffect(()=>{if(!open){setP(null);return}const a=anchor.current?.getBoundingClientRect(),r=ref.current?.getBoundingClientRect();if(!a||!r)return;
const x=Math.max(8,Math.min(a.left,innerWidth-r.width-8));let y=a.bottom+4;if(y+r.height>innerHeight-8)y=Math.max(8,a.top-r.height-4);setP({x,y})},[open,anchor,ref]);return p}
/** всплывающая панель у якоря. Закрывается по Esc и клику снаружи */
export function Popover({open,anchor,onClose,children,label}:{open:boolean;anchor:RefObject<HTMLElement|null>;onClose:()=>void;children:ReactNode;label?:string}){
const ref=useRef<HTMLDivElement>(null);const p=usePos(open,anchor,ref);
useEffect(()=>{if(!open)return;const d=(e:MouseEvent)=>{const t=e.target as Node;if(!ref.current?.contains(t)&&!anchor.current?.contains(t))onClose()};const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();onClose();anchor.current?.focus()}};addEventListener('mousedown',d);addEventListener('keydown',k,true);return()=>{removeEventListener('mousedown',d);removeEventListener('keydown',k,true)}},[open,anchor,onClose]);
if(!open)return null;return createPortal(<div ref={ref} className="k-pop" role="dialog" aria-label={label} style={{left:p?.x??-999,top:p?.y??-999}}>{children}</div>,document.body)}
/** кнопка с меню действий. items=[ключ, подпись, подсказка клавиш?]; стрелки ↑↓, Enter, Esc */
export function Dropdown({label,items,onPick,icon,disabled,className}:{label:ReactNode;items:readonly (readonly [string,string,string?])[];onPick:(k:string)=>void;icon?:ReactNode;disabled?:boolean;className?:string}){
const [open,setOpen]=useState(false);const [i,setI]=useState(0);const a=useRef<HTMLButtonElement>(null);const close=()=>setOpen(false);
const key=(e:React.KeyboardEvent)=>{if(e.key==='ArrowDown'){e.preventDefault();setI(v=>(v+1)%items.length)}else if(e.key==='ArrowUp'){e.preventDefault();setI(v=>(v-1+items.length)%items.length)}else if(e.key==='Enter'){e.preventDefault();onPick(items[i][0]);close()}};
return<><button ref={a} type="button" className={'btn k-dd '+(className??'')} aria-haspopup="menu" aria-expanded={open} disabled={disabled} onClick={()=>{setI(0);setOpen(v=>!v)}} onKeyDown={e=>{if(e.key==='ArrowDown'&&!open){e.preventDefault();setOpen(true)}else if(open)key(e)}}>{icon}{label}<i aria-hidden="true">▾</i></button>
<Popover open={open} anchor={a} onClose={close} label="Меню"><div role="menu" className="k-menu">{items.map(([k,l,h],n)=><button key={k} type="button" role="menuitem" className={n===i?'on':''} onMouseEnter={()=>setI(n)} onClick={()=>{onPick(k);close()}}><span>{l}</span>{h&&<kbd>{h}</kbd>}</button>)}</div></Popover></>}
/** подсказка с клавишами при наведении и фокусе: оборачивает один элемент. keys берётся из lib/hotkeys (HK[id].show) */
export function Tooltip({text,keys,children}:{text:string;keys?:string;children:ReactElement<Record<string,unknown>>}){
const [at,setAt]=useState<{x:number;y:number}|null>(null);const tm=useRef(0);
const on=(e:React.SyntheticEvent)=>{const r=(e.currentTarget as HTMLElement).getBoundingClientRect();clearTimeout(tm.current);tm.current=window.setTimeout(()=>setAt({x:Math.max(8,Math.min(r.left+r.width/2,innerWidth-8)),y:r.bottom+6}),350)};const off=()=>{clearTimeout(tm.current);setAt(null)};
const c=children.props as {onMouseEnter?:(e:React.SyntheticEvent)=>void;onMouseLeave?:()=>void;onFocus?:(e:React.SyntheticEvent)=>void;onBlur?:()=>void};
return<>{cloneElement(children,{'aria-label':(children.props['aria-label'] as string|undefined)??text,onMouseEnter:(e:React.SyntheticEvent)=>{on(e);c.onMouseEnter?.(e)},onMouseLeave:()=>{off();c.onMouseLeave?.()},onFocus:(e:React.SyntheticEvent)=>{on(e);c.onFocus?.(e)},onBlur:()=>{off();c.onBlur?.()}})}
{at&&createPortal(<div className="k-tip" role="tooltip" style={{left:at.x,top:at.y}}>{text}{keys&&<kbd>{keys}</kbd>}</div>,document.body)}</>}
/** подпись + группа контролов (кнопки, сегменты, textarea): div вместо label */
export function FieldGroup({label,children}:{label:string;children:ReactNode}){return<div className="k-field" role="group" aria-label={label}><span>{label}</span>{children}</div>}
/** контейнер для ручных кнопок-сегментов (<button aria-pressed className="on">) */
export function SegBox({children,wrap}:{children:ReactNode;wrap?:boolean}){return<div className={'k-seg'+(wrap?' wrap':'')}>{children}</div>}

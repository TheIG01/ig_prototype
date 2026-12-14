import type {ReactNode} from 'react';
/** Общие примитивы панелей. Стили: ui-kit/ui-kit.css (префикс k-). min-width:0, без горизонтального скролла */
export function Field({label,children,hint}:{label:string;children:ReactNode;hint?:string}){return<label className="k-field"><span>{label}</span>{children}{hint&&<small>{hint}</small>}</label>}
export function Grid2({children}:{children:ReactNode}){return<div className="k-grid2">{children}</div>}
export function Row({children}:{children:ReactNode}){return<div className="k-row">{children}</div>}
/** сегмент-переключатель равной ширины; items: [значение, подпись|иконка, подсказка?] */
export function Seg<T extends string|number|boolean|undefined>({value,items,onChange,label,iconOnly}:{value:T;items:readonly (readonly [T,ReactNode,string?])[];onChange:(v:T)=>void;label?:string;iconOnly?:boolean}){
return<div className={'k-seg'+(iconOnly?' ico':'')} role="group" aria-label={label}>{items.map(([v,l,t],i)=><button key={i} type="button" aria-pressed={v===value} className={v===value?'on':''} title={t} aria-label={t} onClick={()=>onChange(v)}>{l}</button>)}</div>}
/** кнопки-пилюли с переносом строк */
export function Chips<T extends string|number>({value,items,onChange,label}:{value?:T;items:readonly (readonly [T,string])[];onChange:(v:T)=>void;label?:string}){
return<div className="k-chips" role="group" aria-label={label}>{items.map(([v,l])=><button key={String(v)} type="button" aria-pressed={v===value} className={v===value?'on':''} onClick={()=>onChange(v)}>{l}</button>)}</div>}
export function Toggle({checked,onChange,children,hint,title}:{checked:boolean;onChange:(v:boolean)=>void;children:ReactNode;hint?:string;title?:string}){
return<label className="k-toggle" title={title}><input type="checkbox" role="switch" checked={checked} onChange={e=>onChange(e.target.checked)}/><i aria-hidden="true"/><span>{children}{hint&&<small>{hint}</small>}</span></label>}
export function Banner({kind='info',children}:{kind?:'info'|'warn'|'bad';children:ReactNode}){return<p className={'k-banner '+kind}>{children}</p>}
export function Hint({children}:{children:ReactNode}){return<p className="k-hint">{children}</p>}
/** кнопка на всю ширину; текст переносится, не обрезается */
export function Btn({children,...p}:React.ButtonHTMLAttributes<HTMLButtonElement>&{children:ReactNode}){return<button type="button" {...p} className={'btn k-btn'+(p.className?' '+p.className:'')}>{children}</button>}
export {NumInput,Select,ColorField,Popover,Dropdown,Tooltip,FieldGroup,SegBox} from './controls';

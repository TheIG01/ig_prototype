import {useEffect,useRef,useState} from 'react';
import {useStore} from '../../store';
import type {El,Block} from '../../store';
import {FF_KINDS,ffKind,ffPatch} from '../../lib/ff';import type {FF} from '../../lib/ff';
import {CMP_KINDS,cmpKind,cmpPatch,TAB_STYLES,tabSize,TM_MODES,TM_FMTS,TM_VIEWS,TM_ENDS} from '../../lib/cmp';import type {CP,TmMode,TmFmt,TmView,TmEnd} from '../../lib/cmp';
import {Sec,Range,Color} from './ElPanel';import {NumField} from './NumField';
type SetFn=(p:Partial<El>)=>void;
/** несколько строк: правка внутри, в store уходит при выходе из поля (иначе перенос строки терялся бы) */
function Lines({value,rows=4,hint,onCommit}:{value:string[];rows?:number;hint?:string;onCommit:(a:string[])=>void}){
const [v,setV]=useState(value.join('\n'));const dirty=useRef(false);const cb=useRef(onCommit);cb.current=onCommit;const cur=useRef(v);cur.current=v;
const parse=(t:string)=>t.split('\n').map(x=>x.trimEnd()).filter(x=>x.trim()!=='');
const commit=()=>{if(dirty.current){dirty.current=false;cb.current(parse(cur.current))}};
useEffect(()=>()=>commit(),[]);// eslint-disable-line
return<><textarea className="inp" rows={rows} value={v} onChange={ev=>{dirty.current=true;setV(ev.target.value)}} onBlur={commit}/>{hint&&<p className="hint">{hint}</p>}</>}
const TXT=new Set(['name','tel','email','text','num','area','date','time']);
/** настройки поля формы: вид, название, подсказка, значение, обязательное, маска, сообщение об ошибке */
export function FieldSec({e,set}:{e:El;set:SetFn}){
const f=e.ff;const k=f?.k??'';const d=ffKind(k);
const up=(p:Partial<FF>)=>{if(!f)return;const n:Record<string,unknown>={...f,...p};for(const x of Object.keys(n))if(n[x]===undefined||n[x]==='')delete n[x];set({ff:n as unknown as FF})};
return<Sec t="Поле формы">
<label className="fld"><span>Вид поля</span><select className="inp" value={k} onChange={ev=>{const v=ev.target.value;if(!v)set({ff:undefined});else set(ffPatch(v,f))}}><option value="">Обычное поле (рисунок)</option>{FF_KINDS.map(x=><option key={x.k} value={x.k}>{x.l}</option>)}</select></label>
{f&&<>
<label className="fld"><span>Название поля</span><input className="inp" value={f.nm??''} placeholder="Как поле назовут в заявке: phone, имя" onChange={ev=>up({nm:ev.target.value})}/></label>
{k!=='hidden'&&<label className="fld"><span>Подсказка</span><input className="inp" value={f.hint??''} placeholder="Появляется под полем, когда оно активно" onChange={ev=>up({hint:ev.target.value})}/></label>}
{k==='check'?<label className="chk"><input type="checkbox" checked={f.def==='1'} onChange={ev=>up({def:ev.target.checked?'1':undefined})}/><span>Отмечена сразу</span></label>
:<label className="fld"><span>{k==='select'||k==='choice'?'Выбрано сразу (название варианта)':'Значение по умолчанию'}</span><input className="inp" value={f.def??''} onChange={ev=>up({def:ev.target.value})}/></label>}
{k!=='hidden'&&<label className="chk"><input type="checkbox" checked={!!f.req} onChange={ev=>up({req:ev.target.checked?1:undefined})}/><span>Обязательное поле</span></label>}
{TXT.has(k)&&k!=='area'&&k!=='date'&&k!=='time'&&<label className="fld"><span>Маска</span><input className="inp" value={f.mask??''} placeholder="+7 (___) ___-__-__" onChange={ev=>up({mask:ev.target.value})}/></label>}
{k!=='hidden'&&<label className="fld"><span>Сообщение об ошибке</span><input className="inp" value={f.err??''} placeholder={f.req?'Например: Введи телефон':'Если ввод неверный'} onChange={ev=>up({err:ev.target.value})}/></label>}
{d?.opts&&<div className="fld"><span>Варианты (по одному в строку)</span><Lines key={e.id} value={f.opts??[]} onCommit={a=>up({opts:a})}/></div>}
<p className="hint">Маска: подчёркивание или 9 это цифра, остальное подставляется само. В просмотре (P) поле работает: ввод, маска, проверка при нажатии кнопки блока. Всё это уходит в ТЗ</p></>}
</Sec>}
/** настройки компонента просмотра: вид, пункты, значение */
export function CmpSec({e,set}:{e:El;set:SetFn}){
const c=e.cp;const k=c?.k??'';const d=cmpKind(k);
const up=(p:Partial<CP>)=>{if(!c)return;const n:Record<string,unknown>={...c,...p};for(const x of Object.keys(n))if(n[x]===undefined)delete n[x];set({cp:n as unknown as CP})};
return<Sec t="Компонент">
<label className="fld"><span>Вид</span><select className="inp" value={k} onChange={ev=>set(cmpPatch(ev.target.value))}>{CMP_KINDS.map(x=><option key={x.k} value={x.k}>{x.l}</option>)}</select></label>
{c&&d?.items&&<div className="fld"><span>Пункты</span><Lines key={e.id+k} value={c.items??[]} rows={6} hint={d.hint} onCommit={a=>up({items:a})}/></div>}
{c&&k==='tabs'&&(()=>{const n=(c.items??[]).length;const o=c.o==='v'?'v':'h';const sg=(on:boolean,t:string,f:()=>void)=><button type="button" key={t} className={on?'on':''} aria-pressed={on} onClick={f}>{t}</button>;
const fit=(p:Partial<CP>)=>{const no=(p.o??o) as 'h'|'v';const [w,h]=tabSize(n,no);up(p);if(p.o&&p.o!==o)set({w,h})};
return<>
<div className="fld"><span>Расположение</span><div className="seg">{sg(o==='h','Сверху',()=>fit({o:'h'}))}{sg(o==='v','Сбоку',()=>fit({o:'v'}))}</div></div>
<div className="fld"><span>Вид</span><div className="seg">{TAB_STYLES.map(([v,t])=>sg((c.s??'line')===v,t,()=>up({s:v})))}</div></div>
{o==='h'?<div className="fld"><span>Выравнивание</span><div className="seg">{sg((c.a??'s')==='s','Слева',()=>up({a:undefined}))}{sg(c.a==='c','Центр',()=>up({a:'c'}))}{sg(c.a==='f','Во всю ширину',()=>up({a:'f'}))}</div></div>
:<div className="fld"><span>Сторона</span><div className="seg">{sg(c.p!=='e','Слева',()=>up({p:undefined}))}{sg(c.p==='e','Справа',()=>up({p:'e'}))}</div></div>}
<Range label="Открыта сразу" value={Math.min(n,Math.round(c.v??0)+1)} min={1} max={Math.max(1,n)} onChange={v=>up({v:v-1||undefined})}/>
<div className="btnrow"><button type="button" className="btn" disabled={n>=8} onClick={()=>{const a=[...(c.items??[]),`Вкладка ${n+1} | Текст вкладки ${n+1}`];up({items:a});if(o==='v')set({h:tabSize(a.length,'v')[1]})}}>+ Вкладка</button><button type="button" className="btn" disabled={n<=2} onClick={()=>{const a=(c.items??[]).slice(0,-1);up({items:a,v:Math.min(c.v??0,a.length-1)||undefined});if(o==='v')set({h:tabSize(a.length,'v')[1]})}}>− Вкладка</button></div></>})()}
{c&&k==='timer'&&(()=>{const md=c.tm??'dur';const mn=Math.max(1,Math.round(c.mn??15));const D=Math.floor(mn/1440),H=Math.floor(mn%1440/60),M=mn%60;const setT=(d:number,h:number,m:number)=>up({mn:Math.max(1,d*1440+h*60+m)});
const sg=<T extends string>(cur:T,o:[T,string][],f:(v:T)=>void)=><div className="seg wrap">{o.map(([v,t])=><button type="button" key={v} className={cur===v?'on':''} aria-pressed={cur===v} onClick={()=>f(v)}>{t}</button>)}</div>;
return<>
<div className="fld"><span>Как считать время</span><select className="inp" value={md} onChange={ev=>up({tm:ev.target.value as TmMode})}>{TM_MODES.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select><p className="hint">{TM_MODES.find(x=>x[0]===md)?.[2]}</p></div>
{(md==='dur'||md==='open'||md==='cycle')&&<><div className="fld"><span>Сколько идёт таймер</span><div className="grid3"><NumField label="Дн" value={D} min={0} max={999} onChange={v=>setT(v,H,M)}/><NumField label="Ч" value={H} min={0} max={23} onChange={v=>setT(D,v,M)}/><NumField label="Мин" value={M} min={0} max={59} onChange={v=>setT(D,H,v)}/></div></div><div className="btnrow">{([[5,'5 мин'],[15,'15 мин'],[30,'30 мин'],[60,'1 час'],[1440,'1 день'],[4320,'3 дня'],[10080,'7 дней']] as [number,string][]).map(([v,t])=><button key={v} type="button" className={'btn'+(mn===v?' on':'')} onClick={()=>up({mn:v})}>{t}</button>)}</div></>}
{md==='until'&&<label className="fld"><span>Конец: дата и время</span><input type="datetime-local" className="inp" value={c.un??''} onChange={ev=>up({un:ev.target.value||undefined})}/></label>}
{md==='daily'&&<label className="fld"><span>Каждый день до</span><input type="time" className="inp" value={c.dt??'23:59'} onChange={ev=>up({dt:ev.target.value||undefined})}/></label>}
<div className="fld"><span>Что показывать</span>{sg<TmFmt>(c.tf??'auto',TM_FMTS,v=>up({tf:v==='auto'?undefined:v}))}</div>
<div className="fld"><span>Вид</span>{sg<TmView>(c.tv??'box',TM_VIEWS,v=>up({tv:v==='box'?undefined:v}))}</div>
<div className="fld"><span>Выравнивание</span>{sg<'s'|'c'|'e'>(c.al??'s',[['s','Слева'],['c','Центр'],['e','Справа']],v=>up({al:v==='s'?undefined:v}))}</div>
<label className="chk"><input type="checkbox" checked={c.tl!==0} onChange={ev=>up({tl:ev.target.checked?undefined:0})}/><span>Подписи: дн, ч, мин, сек</span></label>
<Color label="Фон цифр" value={c.tb} def="#F1F5F9" pal={['#F1F5F9','#0F172A','#2F6BFF','#F59E0B','#16A34A','#FFFFFF']} onChange={v=>up({tb:v==='none'?undefined:v})}/>
<Color label="Цвет цифр" value={c.tc} def="#0F172A" pal={['#0F172A','#FFFFFF','#2F6BFF','#DC2626','#16A34A']} onChange={v=>up({tc:v})}/>
<div className="fld"><span>Когда время вышло</span>{sg<TmEnd>(c.te??'stay',TM_ENDS,v=>up({te:v==='stay'?undefined:v}))}</div>
{(c.te??'stay')==='text'&&<label className="fld"><span>Текст в конце</span><input className="inp" value={c.tx??''} placeholder="Акция закончилась. Напиши, чтобы узнать условия" onChange={ev=>up({tx:ev.target.value||undefined})}/></label>}
<p className="hint">Подпись над цифрами правится в поле «Текст». В редакторе показано стартовое значение, в просмотре (P) и в скачанном HTML таймер идёт по часам посетителя</p></>})()}
{c&&(k==='slider'||k==='progress')&&<Range label="Значение" value={c.v??50} min={0} max={100} unit={k==='progress'?'%':''} onChange={v=>up({v})}/>}
{c&&k==='rating'&&<Range label="Звёзд" value={c.v??4} min={0} max={5} onChange={v=>up({v})}/>}
{c&&k==='switch'&&<label className="chk"><input type="checkbox" checked={!!c.on} onChange={ev=>up({on:ev.target.checked?1:undefined})}/><span>Включён сразу</span></label>}
<p className="hint">В просмотре (P) и в скачанном HTML компонент работает. Подпись правится в поле «Текст». В ТЗ он описан видом, пунктами и поведением</p>
</Sec>}
/** настройки формы блока для ТЗ и просмотра: куда отправлять, согласие, «Спасибо» */
export function FormSec({b}:{b:Block}){
const s=useStore();const has=(['desktop','tablet','mobile'] as const).some(d=>b.els[d].some(e=>e.t==='input'));if(!has&&!b.fm)return null;
const fm=b.fm??{};const up=(p:Partial<NonNullable<Block['fm']>>)=>{const n:Record<string,string>={};for(const [x,v] of Object.entries({...fm,...p}))if(typeof v==='string'&&v!=='')n[x]=v;s.editBlock(b.id,{fm:Object.keys(n).length?n:undefined})};
return<div className="sec"><h4>Форма</h4>
<label className="fld"><span>Куда отправлять</span><input className="inp" value={fm.to??''} placeholder="Для ТЗ: на почту, в CRM, в Telegram" onChange={ev=>up({to:ev.target.value})}/></label>
<label className="fld"><span>Согласие</span><input className="inp" value={fm.consent??''} placeholder="Текст согласия на обработку данных" onChange={ev=>up({consent:ev.target.value})}/></label>
<label className="fld"><span>«Спасибо» после отправки</span><input className="inp" value={fm.thanks??''} placeholder="Покажется в просмотре после нажатия кнопки" onChange={ev=>up({thanks:ev.target.value})}/></label>
<p className="hint">В просмотре кнопка блока сначала проверяет обязательные поля, потом показывает «Спасибо» и переходит по своей ссылке</p></div>}

import {useEffect,useRef,useState} from 'react';
import {useStore} from '../../store';
import type {El,Block} from '../../store';
import {FF_KINDS,ffKind,ffPatch} from '../../lib/ff';import type {FF} from '../../lib/ff';
import {CMP_KINDS,cmpKind,cmpPatch,TAB_STYLES,tabSize,TM_MODES,TM_FMTS,TM_VIEWS,TM_ENDS} from '../../lib/cmp';import type {CP,TmMode,TmFmt,TmView,TmEnd} from '../../lib/cmp';
import {Sec,Range} from './ElPanel';import {Field,FieldGroup,SegBox,Grid2,Row,Chips,Toggle,Hint,Btn,NumInput,Select,ColorField} from '../../ui-kit';
type SetFn=(p:Partial<El>)=>void;
/** несколько строк: правка внутри, в store уходит при выходе из поля (иначе перенос строки терялся бы) */
function Lines({value,rows=4,hint,onCommit}:{value:string[];rows?:number;hint?:string;onCommit:(a:string[])=>void}){
const [v,setV]=useState(value.join('\n'));const dirty=useRef(false);const cb=useRef(onCommit);cb.current=onCommit;const cur=useRef(v);cur.current=v;
const parse=(t:string)=>t.split('\n').map(x=>x.trimEnd()).filter(x=>x.trim()!=='');
const commit=()=>{if(dirty.current){dirty.current=false;cb.current(parse(cur.current))}};
useEffect(()=>()=>commit(),[]);// eslint-disable-line
return<><textarea className="inp" rows={rows} value={v} onChange={ev=>{dirty.current=true;setV(ev.target.value)}} onBlur={commit}/>{hint&&<Hint>{hint}</Hint>}</>}
const TXT=new Set(['name','tel','email','text','num','area','date','time']);
/** настройки поля формы: вид, название, подсказка, значение, обязательное, маска, сообщение об ошибке */
export function FieldSec({e,set}:{e:El;set:SetFn}){
const f=e.ff;const k=f?.k??'';const d=ffKind(k);
const up=(p:Partial<FF>)=>{if(!f)return;const n:Record<string,unknown>={...f,...p};for(const x of Object.keys(n))if(n[x]===undefined||n[x]==='')delete n[x];set({ff:n as unknown as FF})};
return<Sec t="Поле формы">
<Field label="Вид поля"><Select value={k} items={[['','Обычное поле (рисунок)'],...FF_KINDS.map(x=>[x.k,x.l] as [string,string])]} onChange={v=>{if(!v)set({ff:undefined});else set(ffPatch(v,f))}}/></Field>
{f&&<>
<Field label="Название поля"><input className="inp" value={f.nm??''} placeholder="Как поле назовут в заявке: phone, имя" onChange={ev=>up({nm:ev.target.value})}/></Field>
{k!=='hidden'&&k!=='utm'&&<Field label="Подсказка"><input className="inp" value={f.hint??''} placeholder="Появляется под полем, когда оно активно" onChange={ev=>up({hint:ev.target.value})}/></Field>}
{k==='check'?<Toggle checked={f.def==='1'} onChange={v=>up({def:v?'1':undefined})}>Отмечена сразу</Toggle>
:<Field label={k==='select'||k==='choice'?'Выбрано сразу (название варианта)':'Значение по умолчанию'}><input className="inp" value={f.def??''} onChange={ev=>up({def:ev.target.value})}/></Field>}
{k!=='hidden'&&k!=='utm'&&<Toggle checked={!!f.req} onChange={v=>up({req:v?1:undefined})}>Обязательное поле</Toggle>}
{TXT.has(k)&&k!=='area'&&k!=='date'&&k!=='time'&&<Field label="Маска"><input className="inp" value={f.mask??''} placeholder="+7 (___) ___-__-__" onChange={ev=>up({mask:ev.target.value})}/></Field>}
{k!=='hidden'&&k!=='utm'&&<Field label="Сообщение об ошибке"><input className="inp" value={f.err??''} placeholder={f.req?'Например: Введи телефон':'Если ввод неверный'} onChange={ev=>up({err:ev.target.value})}/></Field>}
{d?.opts&&<FieldGroup label="Варианты (по одному в строку)"><Lines key={e.id} value={f.opts??[]} onCommit={a=>up({opts:a})}/></FieldGroup>}
<Hint>Скрытая метка берёт значение из адреса страницы (?utm_source=…), название поля = имя метки. Маска: подчёркивание или 9 это цифра, остальное подставляется само. В просмотре (P) поле работает: ввод, маска, проверка при нажатии кнопки блока. Всё это уходит в ТЗ</Hint></>}
</Sec>}
/** настройки компонента просмотра: вид, пункты, значение */
export function CmpSec({e,set}:{e:El;set:SetFn}){
const c=e.cp;const k=c?.k??'';const d=cmpKind(k);
const up=(p:Partial<CP>)=>{if(!c)return;const n:Record<string,unknown>={...c,...p};for(const x of Object.keys(n))if(n[x]===undefined)delete n[x];set({cp:n as unknown as CP})};
return<Sec t="Компонент">
<Field label="Вид"><Select value={k} items={CMP_KINDS.map(x=>[x.k,x.l] as [string,string])} onChange={v=>set(cmpPatch(v))}/></Field>
{c&&d?.items&&<FieldGroup label="Пункты"><Lines key={e.id+k} value={c.items??[]} rows={6} hint={d.hint} onCommit={a=>up({items:a})}/></FieldGroup>}
{c&&k==='tabs'&&(()=>{const n=(c.items??[]).length;const o=c.o==='v'?'v':'h';const sg=(on:boolean,t:string,f:()=>void)=><button type="button" key={t} className={on?'on':''} aria-pressed={on} onClick={f}>{t}</button>;
const fit=(p:Partial<CP>)=>{const no=(p.o??o) as 'h'|'v';const [w,h]=tabSize(n,no);up(p);if(p.o&&p.o!==o)set({w,h})};
return<>
<FieldGroup label="Расположение"><SegBox>{sg(o==='h','Сверху',()=>fit({o:'h'}))}{sg(o==='v','Сбоку',()=>fit({o:'v'}))}</SegBox></FieldGroup>
<FieldGroup label="Вид"><SegBox>{TAB_STYLES.map(([v,t])=>sg((c.s??'line')===v,t,()=>up({s:v})))}</SegBox></FieldGroup>
{o==='h'?<FieldGroup label="Выравнивание"><SegBox>{sg((c.a??'s')==='s','Слева',()=>up({a:undefined}))}{sg(c.a==='c','Центр',()=>up({a:'c'}))}{sg(c.a==='f','Во всю ширину',()=>up({a:'f'}))}</SegBox></FieldGroup>
:<FieldGroup label="Сторона"><SegBox>{sg(c.p!=='e','Слева',()=>up({p:undefined}))}{sg(c.p==='e','Справа',()=>up({p:'e'}))}</SegBox></FieldGroup>}
<Range label="Открыта сразу" value={Math.min(n,Math.round(c.v??0)+1)} min={1} max={Math.max(1,n)} onChange={v=>up({v:v-1||undefined})}/>
<Grid2><Btn disabled={n>=8} onClick={()=>{const a=[...(c.items??[]),`Вкладка ${n+1} | Текст вкладки ${n+1}`];up({items:a});if(o==='v')set({h:tabSize(a.length,'v')[1]})}}>+ Вкладка</Btn><Btn disabled={n<=2} onClick={()=>{const a=(c.items??[]).slice(0,-1);up({items:a,v:Math.min(c.v??0,a.length-1)||undefined});if(o==='v')set({h:tabSize(a.length,'v')[1]})}}>− Вкладка</Btn></Grid2></>})()}
{c&&k==='timer'&&(()=>{const md=c.tm??'dur';const mn=Math.max(1,Math.round(c.mn??15));const D=Math.floor(mn/1440),H=Math.floor(mn%1440/60),M=mn%60;const setT=(d:number,h:number,m:number)=>up({mn:Math.max(1,d*1440+h*60+m)});
const sg=<T extends string>(cur:T,o:[T,string][],f:(v:T)=>void)=><SegBox wrap>{o.map(([v,t])=><button type="button" key={v} className={cur===v?'on':''} aria-pressed={cur===v} onClick={()=>f(v)}>{t}</button>)}</SegBox>;
return<>
<FieldGroup label="Как считать время"><Select value={md} items={TM_MODES.map(([v,t])=>[v,t] as [TmMode,string])} onChange={v=>up({tm:v})}/><Hint>{TM_MODES.find(x=>x[0]===md)?.[2]}</Hint></FieldGroup>
{(md==='dur'||md==='open'||md==='cycle')&&<><FieldGroup label="Сколько идёт таймер"><Row><NumInput label="Дн" value={D} min={0} max={999} onChange={v=>setT(v,H,M)}/><NumInput label="Ч" value={H} min={0} max={23} onChange={v=>setT(D,v,M)}/><NumInput label="Мин" value={M} min={0} max={59} onChange={v=>setT(D,H,v)}/></Row></FieldGroup><Grid2><Chips label="Быстрый выбор времени" value={mn} items={[[5,'5 мин'],[15,'15 мин'],[30,'30 мин'],[60,'1 час'],[1440,'1 день'],[4320,'3 дня'],[10080,'7 дней']] as [number,string][]} onChange={v=>up({mn:v})}/></Grid2></>}
{md==='until'&&<Field label="Конец: дата и время"><input type="datetime-local" className="inp" value={c.un??''} onChange={ev=>up({un:ev.target.value||undefined})}/></Field>}
{md==='daily'&&<Field label="Каждый день до"><input type="time" className="inp" value={c.dt??'23:59'} onChange={ev=>up({dt:ev.target.value||undefined})}/></Field>}
<FieldGroup label="Что показывать">{sg<TmFmt>(c.tf??'auto',TM_FMTS,v=>up({tf:v==='auto'?undefined:v}))}</FieldGroup>
<FieldGroup label="Вид">{sg<TmView>(c.tv??'box',TM_VIEWS,v=>up({tv:v==='box'?undefined:v}))}</FieldGroup>
<FieldGroup label="Выравнивание">{sg<'s'|'c'|'e'>(c.al??'s',[['s','Слева'],['c','Центр'],['e','Справа']],v=>up({al:v==='s'?undefined:v}))}</FieldGroup>
<Toggle checked={c.tl!==0} onChange={v=>up({tl:v?undefined:0})}>Подписи: дн, ч, мин, сек</Toggle>
<ColorField label="Фон цифр" value={c.tb} def="#F1F5F9" pal={['#F1F5F9','#0F172A','#2F6BFF','#F59E0B','#16A34A','#FFFFFF']} onChange={v=>up({tb:v==='none'?undefined:v})}/>
<ColorField label="Цвет цифр" value={c.tc} def="#0F172A" pal={['#0F172A','#FFFFFF','#2F6BFF','#DC2626','#16A34A']} onChange={v=>up({tc:v})}/>
<FieldGroup label="Когда время вышло">{sg<TmEnd>(c.te??'stay',TM_ENDS,v=>up({te:v==='stay'?undefined:v}))}</FieldGroup>
{(c.te??'stay')==='text'&&<Field label="Текст в конце"><input className="inp" value={c.tx??''} placeholder="Акция закончилась. Напиши, чтобы узнать условия" onChange={ev=>up({tx:ev.target.value||undefined})}/></Field>}
<Hint>Подпись над цифрами правится в поле «Текст». В редакторе показано стартовое значение, в просмотре (P) и в скачанном HTML таймер идёт по часам посетителя</Hint></>})()}
{c&&(k==='slider'||k==='progress')&&<Range label="Значение" value={c.v??50} min={0} max={100} unit={k==='progress'?'%':''} onChange={v=>up({v})}/>}
{c&&k==='rating'&&<Range label="Звёзд" value={c.v??4} min={0} max={5} onChange={v=>up({v})}/>}
{c&&k==='switch'&&<Toggle checked={!!c.on} onChange={v=>up({on:v?1:undefined})}>Включён сразу</Toggle>}
<Hint>В просмотре (P) и в скачанном HTML компонент работает. Подпись правится в поле «Текст». В ТЗ он описан видом, пунктами и поведением</Hint>
</Sec>}
/** настройки формы блока для ТЗ и просмотра: куда отправлять, согласие, «Спасибо» */
export function FormSec({b}:{b:Block}){
const s=useStore();const has=(['desktop','tablet','mobile'] as const).some(d=>b.els[d].some(e=>e.t==='input'));if(!has&&!b.fm)return null;
const fm=b.fm??{};const up=(p:Partial<NonNullable<Block['fm']>>)=>{const n:Record<string,string>={};for(const [x,v] of Object.entries({...fm,...p}))if(typeof v==='string'&&v!=='')n[x]=v;s.editBlock(b.id,{fm:Object.keys(n).length?n:undefined})};
return<div className="sec"><h4>Форма</h4>
<Field label="Куда отправлять"><input className="inp" value={fm.to??''} placeholder="Для ТЗ: на почту, в CRM, в Telegram" onChange={ev=>up({to:ev.target.value})}/></Field>
<Field label="Согласие"><input className="inp" value={fm.consent??''} placeholder="Текст согласия на обработку данных" onChange={ev=>up({consent:ev.target.value})}/></Field>
<Field label="«Спасибо» после отправки"><input className="inp" value={fm.thanks??''} placeholder="Покажется в просмотре после нажатия кнопки" onChange={ev=>up({thanks:ev.target.value})}/></Field>
<Hint>В просмотре кнопка блока сначала проверяет обязательные поля, потом показывает «Спасибо» и переходит по своей ссылке</Hint></div>}

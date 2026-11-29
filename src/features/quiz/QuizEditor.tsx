import {useState} from 'react';
import {createPortal} from 'react-dom';
import {X,Plus,ArrowUp,ArrowDown,Trash2,Copy} from 'lucide-react';
import {useStore} from '../../store';
import type {Block,Dev} from '../../store';
import {Thumb} from '../blocks/blocks';
import {DEVN} from '../../lib/dev';
import {quizCheck,quizFlow,screenKey,exNew,EX_KINDS,EX_SLOTS,baseLook,BONUS_TXT,BONUS_NAME,TOKENS,UNKNOWN} from '../../lib/quiz';
import type {QuizCfg,QStep,QEx,QExKind,QExSt} from '../../lib/quiz';
import {toast} from '../../lib/toast';
const TABS=[['view','Вид'],['look','Оформление'],['steps','Вопросы'],['blocks','Свои блоки'],['bonus','Шкала и подарки'],['cons','Консультант'],['final','Телефон и финал'],['load','Подбор'],['chk','Проверка']] as const;
type Tab=typeof TABS[number][0];
function Txt({l,v,on,ph,area}:{l:string;v:string;on:(v:string)=>void;ph?:string;area?:boolean}){return<label className="fld"><span>{l}</span>{area?<textarea className="inp" rows={2} value={v} placeholder={ph} onChange={e=>on(e.target.value)}/>:<input className="inp" value={v} placeholder={ph} onChange={e=>on(e.target.value)}/>}</label>}
function Num({l,v,on,min=0,max=99999}:{l:string;v:number;on:(v:number)=>void;min?:number;max?:number}){return<label className="fld"><span>{l}</span><input className="inp" type="number" min={min} max={max} value={v} onChange={e=>on(Math.max(min,Math.min(max,+e.target.value||0)))}/></label>}
function Tg({l,v,on,hint}:{l:string;v:boolean;on:(v:boolean)=>void;hint?:string}){return<button type="button" className={'qtg'+(v?' on':'')} aria-pressed={v} onClick={()=>on(!v)} title={hint}><i/><span>{l}</span></button>}
function Seg<T extends string|number>({v,o,on}:{v:T;o:[T,string][];on:(v:T)=>void}){return<div className="seg wrap">{o.map(([k,l])=><button type="button" key={String(k)} className={v===k?'on':''} onClick={()=>on(k)}>{l}</button>)}</div>}
function Rng({l,v,on,min,max,unit='px'}:{l:string;v:number;on:(v:number)=>void;min:number;max:number;unit?:string}){return<label className="fld"><span>{l}: {v}{unit}</span><input type="range" min={min} max={max} step={1} value={v} onChange={e=>on(+e.target.value)}/></label>}
function Col({l,v,on}:{l:string;v:string;on:(v:string)=>void}){return<label className="qcol"><input type="color" value={v} onChange={e=>on(e.target.value.toUpperCase())}/><span>{l}</span><em>{v}</em></label>}
function Strs({l,v,on,min,max,ph}:{l:string;v:string[];on:(v:string[])=>void;min:number;max:number;ph:string}){
return<div className="qlist"><h4>{l}</h4>{v.map((t,i)=><div className="qrow" key={i}><input className="inp" value={t} placeholder={ph} onChange={e=>on(v.map((x,k)=>k===i?e.target.value:x))}/>
<button type="button" className="btn ic" title="Выше" disabled={i===0} onClick={()=>{const a=[...v];[a[i-1],a[i]]=[a[i],a[i-1]];on(a)}}><ArrowUp size={14}/></button>
<button type="button" className="btn ic" title="Удалить" disabled={v.length<=min} onClick={()=>on(v.filter((_,k)=>k!==i))}><X size={14}/></button></div>)}
{v.length<max&&<button type="button" className="btn" onClick={()=>on([...v,''])}><Plus size={14}/>Добавить</button>}</div>}
const DEVS3:[Dev,string][]=[['desktop','ПК'],['tablet','Планшет'],['mobile','Мобилка']];
const ST_L:[QExSt,string][]=[['soft','Светлая'],['line','Белая с рамкой'],['dark','Тёмная'],['accent','Акцентная'],['plain','Без фона']];
/** Редактор своих блоков на экране: выгоды плашками, подарки, таймер, текст, фото и другое. Место блока: вверху, под заголовком, над вариантами, под вариантами, над кнопкой, сбоку */
function Exs({list,set,title,hint}:{list:QEx[];set:(f:(l:QEx[])=>void)=>void;title:string;hint?:string}){
const one=(i:number,f:(e:QEx)=>void)=>set(l=>f(l[i]));
return<div className="qexs"><h4>{title}</h4>{hint&&<p className="hint">{hint}</p>}
{list.map((e,i)=>{const kn=EX_KINDS.find(x=>x[0]===e.k);const sl=EX_SLOTS.find(x=>x[0]===e.slot)?.[1]??'';const k=e.k;
return<details className="qex" key={e.id}><summary><b>{kn?.[1]}</b><span>{(e.title||e.items[0]||'').slice(0,40)}</span><em>{sl.split(',')[0]}</em></summary>
<label className="fld"><span>Где показать</span><select className="inp" value={e.slot} onChange={ev=>one(i,x=>{x.slot=ev.target.value as QEx['slot']})}>{EX_SLOTS.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
{k!=='space'&&<Txt l={k==='badge'?'Текст стикера':k==='timer'?'Текст таймера, {t} подставит время':k==='proof'?'Строка после звёзд':k==='note'?'Заголовок (можно пусто)':'Заголовок над блоком (можно пусто)'} v={e.title} on={v=>one(i,x=>{x.title=v})}/>}
{(k==='chips'||k==='gifts'||k==='steps'||k==='note')&&<Strs l={k==='gifts'?'Подарки: «Название | пояснение»':k==='note'?'Абзацы':k==='steps'?'Пункты':'Плашки'} v={e.items} min={0} max={8} ph={k==='gifts'?'Название | пояснение':'Текст'} on={v=>one(i,x=>{x.items=v})}/>}
{(k==='chips'||k==='gifts'||k==='proof')&&<Txt l={k==='proof'?'Значок перед текстом (по умолчанию ★★★★★)':'Значок или эмодзи'} v={e.ic} on={v=>one(i,x=>{x.ic=v.slice(0,4)})} ph={k==='gifts'?'🎁':'✓'}/>}
{k==='timer'&&<Num l="Минут" v={e.mins} min={1} max={9999} on={v=>one(i,x=>{x.mins=v})}/>}
{(k==='gifts'||k==='image'||k==='space')&&<Num l={k==='space'?'Высота, px':k==='image'?'Высота фото, px (0: авто)':'Минимальная высота карточки, px (0: авто)'} v={e.h} min={0} max={400} on={v=>one(i,x=>{x.h=v})}/>}
{k==='gifts'&&<div className="fld"><span>Колонок</span><Seg v={e.cols} o={[[0,'Авто'],[1,'1'],[2,'2'],[3,'3'],[4,'4']]} on={v=>one(i,x=>{x.cols=v})}/></div>}
{k!=='space'&&k!=='image'&&<div className="fld"><span>Вид</span><Seg v={e.st} o={ST_L} on={v=>one(i,x=>{x.st=v})}/></div>}
{k!=='space'&&<div className="fld"><span>Выравнивание</span><Seg v={e.al} o={[['l','Слева'],['c','По центру']]} on={v=>one(i,x=>{x.al=v})}/></div>}
<div className="fld"><span>Показывать на</span><div className="qtgs">{DEVS3.map(([d,t])=><Tg key={d} l={t} v={!e.dev.length||e.dev.includes(d)} on={v=>one(i,x=>{const cur=x.dev.length?x.dev:(['desktop','tablet','mobile'] as Dev[]);const nx=v?[...cur,d]:cur.filter(q=>q!==d);x.dev=nx.length===3||!nx.length?[]:nx.filter((q,j)=>nx.indexOf(q)===j)})}/>)}</div></div>
<div className="btnrow"><button type="button" className="btn" disabled={i===0} onClick={()=>set(l=>{[l[i-1],l[i]]=[l[i],l[i-1]]})}><ArrowUp size={14}/>Выше</button><button type="button" className="btn" disabled={i===list.length-1} onClick={()=>set(l=>{[l[i+1],l[i]]=[l[i],l[i+1]]})}><ArrowDown size={14}/>Ниже</button>
<button type="button" className="btn" onClick={()=>set(l=>{l.splice(i+1,0,{...JSON.parse(JSON.stringify(l[i])) as QEx,id:Math.random().toString(36).slice(2,8)})})}><Copy size={14}/>Дублировать</button>
<button type="button" className="btn danger" onClick={()=>set(l=>{l.splice(i,1)})}><Trash2 size={14}/>Удалить</button></div></details>})}
{list.length<12&&<div className="qadd"><span>Добавить:</span>{EX_KINDS.map(([k,t,h])=><button type="button" key={k} className="btn" title={h} onClick={()=>set(l=>{l.push(exNew(k as QExKind))})}><Plus size={13}/>{t}</button>)}</div>}</div>}
const LOOKS:[string,Partial<QuizCfg['look']>][]=[['Графит',{}],['Синий',{acc:'#2F6BFF',ink:'#0F172A',soft:'#EEF3FF',line:'#C7D6FB',mute:'#5B6B8C'}],['Зелёный',{acc:'#16A34A',ink:'#0F172A',soft:'#EDF9F1',line:'#BFE5CB',mute:'#587566'}],['Тёплый',{acc:'#EA580C',ink:'#1C1917',soft:'#FFF4EC',line:'#F3D2BC',mute:'#8A6B58'}],['Фиолетовый',{acc:'#7C3AED',ink:'#1E1B4B',soft:'#F3EEFF',line:'#D6C8F8',mute:'#6B5E92'}]];
export function QuizEditor({b,onClose}:{b:Block;onClose:()=>void}){
const s=useStore();const c=b.quiz!;const [tab,setTab]=useState<Tab>('view');const [dv,setDv]=useState<Dev>('desktop');const [open,setOpen]=useState(0);
const u=(f:(c:QuizCfg)=>void)=>s.setQuiz(b.id,f);
const flow=quizFlow(c);
const chk=quizCheck(c,{desktop:b.h.desktop,tablet:b.h.tablet,mobile:b.h.mobile});const bad=chk.filter(x=>!x.ok).length;
const undo=(t:string)=>toast(t,{label:'Отменить',run:()=>s.undo()},5000);
const stepSet=(i:number,f:(x:QStep)=>void)=>u(q=>f(q.steps[i]));
const move=(i:number,d:number)=>u(q=>{const j=i+d;if(j<0||j>=q.steps.length)return;[q.steps[i],q.steps[j]]=[q.steps[j],q.steps[i]];q.view=j});
const ovCount=(k:string)=>(['desktop','tablet','mobile'] as Dev[]).reduce((a,d)=>a+(c.ov?.[k]?.[d]?.length??0),0);
const draw=()=>{onClose();toast('Рисуй на холсте: элементы останутся на этом экране квиза и попадут в просмотр и экспорт. Экран переключается кнопками над блоком',undefined,7000)};
const body=()=>{
if(tab==='view')return<>
<Txt l="Заголовок. {qw} подставит «4 вопроса» по числу вопросов" v={c.title} on={v=>u(q=>{q.title=v})} area/>
<Txt l="Подзаголовок" v={c.sub} on={v=>u(q=>{q.sub=v})}/>
<Txt l="Стикер с подарком над квизом (пусто: нет)" v={c.sticker} on={v=>u(q=>{q.sticker=v})}/>
<h4>Шкала сверху</h4><Seg v={c.progress} o={[['bar','Полоса'],['tabs','Вкладки'],['none','Нет']]} on={v=>u(q=>{q.progress=v})}/>
<h4>Что показывать</h4><div className="qtgs">
<Tg l="Консультант с сообщениями" v={c.cons.on} on={v=>u(q=>{q.cons.on=v})}/>
<Tg l="Счётчик «осталось N решений»" v={c.counter} on={v=>u(q=>{q.counter=v})}/>
<Tg l="Карточка подобранного решения" v={c.card} on={v=>u(q=>{q.card=v})}/>
<Tg l="Плашки выбранных ответов" v={c.chips} on={v=>u(q=>{q.chips=v})}/>
<Tg l="Подарки плашками над квизом" v={c.giftsTop} on={v=>u(q=>{q.giftsTop=v})}/>
<Tg l="Список подарков справа" v={c.giftsSide} on={v=>u(q=>{q.giftsSide=v})}/>
<Tg l="Кнопка «Назад»" v={c.back} on={v=>u(q=>{q.back=v})}/>
<Tg l="Ответ сразу ведёт дальше" v={c.auto} on={v=>u(q=>{q.auto=v})} hint="Без кнопки «Далее». Для вопросов с одним ответом. На отдельном вопросе можно переопределить"/></div>
<div className="grid2"><Txt l="Кнопка «Далее»" v={c.txt.next} on={v=>u(q=>{q.txt.next=v})}/><Txt l="Кнопка «Назад»" v={c.txt.back} on={v=>u(q=>{q.txt.back=v})}/></div>
<Txt l="Ссылка «Пропустить»" v={c.txt.skip} on={v=>u(q=>{q.txt.skip=v})}/>
<p className="hint">Боковая колонка (консультант, счётчик, подарки) показывается на ПК. На планшете и мобилке она сжимается: консультант в одну строку, счётчик плашкой, подарки на шаге телефона. Свои блоки с местом «Сбоку» на этих экранах идут под вариантами</p></>;
if(tab==='look'){const lk=c.look;return<>
<h4>Готовые цветовые схемы</h4><div className="qkinds">{LOOKS.map(([n,p])=><button type="button" key={n} className="btn" onClick={()=>u(q=>{q.look={...baseLook(),...q.look,...(n==='Графит'?baseLook():p)}})}><i className="qsw" style={{background:p.acc??'#0F172A'}}/>{n}</button>)}</div>
<h4>Цвета</h4><div className="qcols"><Col l="Акцент: кнопки, шкала, выбор" v={lk.acc} on={v=>u(q=>{q.look.acc=v})}/><Col l="Основной текст" v={lk.ink} on={v=>u(q=>{q.look.ink=v})}/><Col l="Фон плашек и выбранного" v={lk.soft} on={v=>u(q=>{q.look.soft=v})}/><Col l="Линии и рамки" v={lk.line} on={v=>u(q=>{q.look.line=v})}/><Col l="Второстепенный текст" v={lk.mute} on={v=>u(q=>{q.look.mute=v})}/></div>
<h4>Форма</h4>
<Rng l="Скругление карточек и плашек" v={lk.r} min={0} max={32} on={v=>u(q=>{q.look.r=v})}/><Rng l="Скругление кнопок" v={lk.br} min={0} max={32} on={v=>u(q=>{q.look.br=v})}/><Rng l="Толщина рамок" v={lk.bd} min={0} max={4} unit="" on={v=>u(q=>{q.look.bd=v})}/>
<div className="fld"><span>Выбранный вариант</span><Seg v={lk.sel} o={[['outline','Рамка и фон'],['fill','Заливка акцентом']]} on={v=>u(q=>{q.look.sel=v})}/></div>
<div className="fld"><span>Выравнивание заголовка</span><Seg v={lk.ta} o={[['c','По центру'],['l','Слева']]} on={v=>u(q=>{q.look.ta=v})}/></div>
<h4>Подпись вопроса</h4><Tg l="Показывать «Вопрос N из M»" v={lk.badge} on={v=>u(q=>{q.look.badge=v})}/>
{lk.badge&&<Txt l="Текст подписи. {n} номер, {q} всего" v={lk.badgeText} on={v=>u(q=>{q.look.badgeText=v})}/>}
<h4>Боковая колонка на ПК</h4><div className="fld"><span>Где стоит</span><Seg v={c.side.l?'l':'r'} o={[['r','Справа'],['l','Слева']]} on={v=>u(q=>{q.side.l=v==='l'})}/></div>
<Rng l="Ширина колонки" v={c.side.w} min={260} max={480} on={v=>u(q=>{q.side.w=v})}/></>}
if(tab==='steps')return<>{c.steps.map((st,i)=><details className="qstep" key={st.id??i} open={open===i} onToggle={e=>{if((e.target as HTMLDetailsElement).open&&open!==i){setOpen(i);u(q=>{q.view=i})}}}>
<summary><b>{i+1}</b><span>{st.q||'Без названия'}</span><em>{st.opts.length} вар.{st.ex?.length?` · блоков ${st.ex.length}`:''}</em></summary>
<Txt l="Вопрос" v={st.q} on={v=>stepSet(i,x=>{x.q=v})}/>
<Txt l="Пояснение под вопросом (можно пусто)" v={st.sub??''} on={v=>stepSet(i,x=>{x.sub=v})}/>
<Txt l="Сообщение консультанта на этом шаге" v={st.msg} on={v=>stepSet(i,x=>{x.msg=v})} area/>
<div className="fld"><span>Как показать варианты</span><Seg v={st.lay} o={[['cards','Карточки с фото'],['big','Крупные карточки'],['list','Список'],['pills','Кнопки-плашки']]} on={v=>stepSet(i,x=>{x.lay=v})}/></div>
{(st.lay==='cards'||st.lay==='big')&&<div className="qline"><div className="fld"><span>Колонок на ПК</span><Seg v={st.cols} o={[[2,'2'],[3,'3'],[4,'4']]} on={v=>stepSet(i,x=>{x.cols=v})}/></div><div className="fld"><span>Высота фото</span><Seg v={st.img??'md'} o={[['none','Без фото'],['sm','Малое'],['md','Среднее'],['lg','Большое']]} on={v=>stepSet(i,x=>{if(v==='md')delete x.img;else x.img=v})}/></div></div>}
<div className="qtgs"><Tg l="Можно выбрать несколько" v={!!st.multi} on={v=>stepSet(i,x=>{x.multi=v;if(!v)delete x.max})}/><Tg l="Есть «Пропустить»" v={!!st.skip} on={v=>stepSet(i,x=>{x.skip=v})}/></div>
{st.multi&&<Num l="Не больше вариантов (0: без ограничения)" v={st.max??0} min={0} max={8} on={v=>stepSet(i,x=>{if(v>=2)x.max=v;else delete x.max})}/>}
{!st.multi&&<div className="fld"><span>Ответ сразу ведёт дальше</span><Seg v={st.auto===undefined?'-':String(st.auto)} o={[['-','Как у всего квиза'],['1','Да'],['0','Нет']]} on={v=>stepSet(i,x=>{if(v==='-')delete x.auto;else x.auto=v==='1'?1:0})}/></div>}
<div className="grid2"><Txt l="Подпись вопроса (пусто: общая)" v={st.tag??''} on={v=>stepSet(i,x=>{x.tag=v})} ph="Вопрос {n} из {q}"/><Txt l="Текст кнопки (пусто: общий)" v={st.nx??''} on={v=>stepSet(i,x=>{x.nx=v})} ph={c.txt.next}/></div>
<Num l={`Сколько ${c.noun[2]} останется после ответа`} v={st.left} on={v=>stepSet(i,x=>{x.left=v})}/>
<h4>Варианты ответа</h4>
{st.opts.map((o,k)=><div className="qopt" key={k}><div className="qrow"><input className="inp" value={o.t} placeholder="Текст варианта" onChange={e=>stepSet(i,x=>{x.opts[k].t=e.target.value})}/>
<button type="button" className="btn ic" title="Выше" disabled={k===0} onClick={()=>stepSet(i,x=>{[x.opts[k-1],x.opts[k]]=[x.opts[k],x.opts[k-1]]})}><ArrowUp size={14}/></button>
<button type="button" className="btn ic" title="Дублировать" disabled={st.opts.length>=8} onClick={()=>stepSet(i,x=>{x.opts.splice(k+1,0,{...x.opts[k]})})}><Copy size={14}/></button>
<button type="button" className="btn ic" title="Удалить вариант" disabled={st.opts.length<=2} onClick={()=>stepSet(i,x=>{x.opts.splice(k,1)})}><X size={14}/></button></div>
<div className="grid3"><input className="inp" value={o.ic??''} placeholder="Эмодзи 🏠" onChange={e=>stepSet(i,x=>{x.opts[k].ic=e.target.value})}/><input className="inp" value={o.bd??''} placeholder="Метка: Хит, −10%" onChange={e=>stepSet(i,x=>{x.opts[k].bd=e.target.value})}/><input className="inp" value={o.sub??''} placeholder="Пояснение" onChange={e=>stepSet(i,x=>{x.opts[k].sub=e.target.value})}/></div>
<div className="grid2"><input className="inp" value={o.img??''} placeholder="Подпись к фото" onChange={e=>stepSet(i,x=>{x.opts[k].img=e.target.value})}/><input className="inp" value={o.res??''} placeholder="Решение: Название | цена и срок" onChange={e=>stepSet(i,x=>{x.opts[k].res=e.target.value})}/></div></div>)}
<div className="btnrow">{st.opts.length<8&&<button type="button" className="btn" onClick={()=>stepSet(i,x=>{x.opts.push({t:'Вариант '+(x.opts.length+1)})})}><Plus size={14}/>Вариант</button>}
{!st.opts.some(o=>UNKNOWN.test(o.t))&&st.opts.length<8&&<button type="button" className="btn on" onClick={()=>stepSet(i,x=>{x.opts.push({t:'Не знаю / нужна консультация'})})}>+ «Не знаю / нужна консультация»</button>}</div>
<Exs title="Блоки только на этом вопросе" hint="Выгоды плашками вверху, подарки внизу экрана, таймер, фото, текст. Каждому блоку задаётся место" list={st.ex??[]} set={f=>stepSet(i,x=>{x.ex??=[];f(x.ex);if(!x.ex.length)delete x.ex})}/>
{!!st.ex?.length&&<button type="button" className="btn" onClick={()=>{u(q=>{const e=q.steps[i].ex??[];q.exq.push(...(JSON.parse(JSON.stringify(e)) as QEx[]).map(x=>({...x,id:Math.random().toString(36).slice(2,8)})));delete q.steps[i].ex});toast('Блоки стали общими: они на всех вопросах')}}>Сделать эти блоки общими для всех вопросов</button>}
<div className="btnrow"><button type="button" className="btn" disabled={i===0} onClick={()=>move(i,-1)}><ArrowUp size={14}/>Вопрос выше</button><button type="button" className="btn" disabled={i===c.steps.length-1} onClick={()=>move(i,1)}><ArrowDown size={14}/>Ниже</button>
<button type="button" className="btn" disabled={c.steps.length>=8} onClick={()=>{u(q=>{const cp=JSON.parse(JSON.stringify(q.steps[i])) as QStep;cp.id=Math.random().toString(36).slice(2,8);q.steps.splice(i+1,0,cp);q.view=i+1});setOpen(i+1)}}><Copy size={14}/>Дублировать</button>
<button type="button" className="btn danger" disabled={c.steps.length<=1} onClick={()=>{u(q=>{q.steps.splice(i,1);q.view=Math.max(0,i-1)});setOpen(Math.max(0,i-1));undo('Вопрос удалён')}}><Trash2 size={14}/>Удалить вопрос</button></div>
<p className="hint">Свои элементы на холсте для этого вопроса: {ovCount(screenKey(c,i))} шт.</p></details>)}
{c.steps.length<8&&<button type="button" className="btn pri" onClick={()=>{u(q=>{const l=q.steps[q.steps.length-1];q.steps.push({id:Math.random().toString(36).slice(2,8),q:'Новый простой вопрос',msg:'',lay:'list',cols:2,left:Math.max(1,Math.floor(l.left/2)),opts:[{t:'Вариант 1'},{t:'Вариант 2'},{t:'Не знаю / нужна консультация'}]});q.view=q.steps.length-1});setOpen(c.steps.length)}}><Plus size={14}/>Добавить вопрос</button>}
<p className="hint">Правило: 4–6 вопросов, от простого к сложному. «Решение» это то, что покажется справа в карточке после выбора варианта: «Название | цена и срок»</p></>;
if(tab==='blocks')return<>
<Exs title="Блоки на всех вопросах" hint="Один раз настроил и стоит на каждом вопросе: например, выгоды плашками вверху или подарки внизу. Только на одном вопросе: вкладка «Вопросы»" list={c.exq} set={f=>u(q=>{f(q.exq)})}/>
<h4>Нарисовать самому</h4>
<p className="hint">Любой элемент (текст, фото, иконку, таймер, кнопку, форму) можно нарисовать прямо на холсте поверх нужного экрана. Выбери экран кнопками над блоком или справа, закрой настройки и рисуй: всё сохранится на этом экране и попадёт в просмотр и экспорт. Сейчас нарисовано: {flow.map((n,i)=>({n,k:screenKey(c,i)})).filter(x=>ovCount(x.k)>0).map(x=>`${x.n} (${ovCount(x.k)})`).join(', ')||'ничего'}</p>
<button type="button" className="btn pri" onClick={draw}>Рисовать на холсте</button></>;
if(tab==='bonus')return<>
<h4>Что растёт с каждым ответом</h4><div className="qkinds">{(Object.keys(BONUS_TXT) as QuizCfg['bonus']['kind'][]).map(k=><button type="button" key={k} className={'btn'+(c.bonus.kind===k?' on':'')} onClick={()=>u(q=>{q.bonus.kind=k;q.bonus.text=BONUS_TXT[k]})}>{BONUS_NAME[k]}</button>)}</div>
<Txt l="Подпись шкалы" v={c.bonus.text} on={v=>u(q=>{q.bonus.text=v})}/>
<div className="qtok">{TOKENS.map(([t,l])=><button type="button" key={t} title={l} onClick={()=>u(q=>{q.bonus.text+=t})}>{t}</button>)}</div>
<div className="grid2"><Num l="Прибавка за ответ" v={c.bonus.per} on={v=>u(q=>{q.bonus.per=v})}/><Txt l="Единица: ₽ или %" v={c.bonus.unit} on={v=>u(q=>{q.bonus.unit=v.slice(0,3)})}/></div>
<Txt l="Подпись, когда подарок открыт" v={c.bonus.done} on={v=>u(q=>{q.bonus.done=v})}/>
<Strs l="Подарки в конце теста (от 3)" v={c.gifts} min={1} max={6} ph="Что получит человек" on={v=>u(q=>{q.gifts=v})}/>
<Txt l="Заголовок списка подарков" v={c.giftsTitle} on={v=>u(q=>{q.giftsTitle=v})}/>
<h4>Подбор решений</h4>
<Num l="Сколько решений в начале" v={c.total} min={1} on={v=>u(q=>{q.total=v})}/>
<div className="grid3">{[0,1,2].map(i=><Txt key={i} l={['1 (септик)','2–4 (септика)','5+ (септиков)'][i]} v={c.noun[i]} on={v=>u(q=>{q.noun[i]=v})}/>)}</div>
<Txt l="Счётчик на первом шаге" v={c.counterStart} on={v=>u(q=>{q.counterStart=v})}/><Txt l="Счётчик дальше" v={c.counterAfter} on={v=>u(q=>{q.counterAfter=v})}/>
<Txt l="Заголовок карточки решения" v={c.cardTitle} on={v=>u(q=>{q.cardTitle=v})}/><Txt l="Решение, пока ничего не выбрано" v={c.cardDef} on={v=>u(q=>{q.cardDef=v})} ph="Название | цена и срок"/></>;
if(tab==='cons')return<><Tg l="Показывать консультанта" v={c.cons.on} on={v=>u(q=>{q.cons.on=v})}/>
<Txt l="Имя" v={c.cons.name} on={v=>u(q=>{q.cons.name=v})}/><Txt l="Должность" v={c.cons.role} on={v=>u(q=>{q.cons.role=v})}/><Txt l="Телефон (пусто: не показывать)" v={c.cons.phone} on={v=>u(q=>{q.cons.phone=v})}/>
<Tg l="Точка «на связи»" v={c.cons.online} on={v=>u(q=>{q.cons.online=v})}/><p className="hint">Сообщение консультанта для каждого вопроса пишется на вкладке «Вопросы». Сообщения для прокладки, телефона и финала на вкладке «Телефон и финал»</p></>;
if(tab==='final')return<>
<h4>Вопрос-прокладка</h4><Tg l="Спросить, куда отправить результат" v={c.bridge.on} on={v=>u(q=>{q.bridge.on=v})}/>
{c.bridge.on&&<><Txt l="Вопрос" v={c.bridge.q} on={v=>u(q=>{q.bridge.q=v})}/><Txt l="Сообщение консультанта" v={c.bridge.msg} on={v=>u(q=>{q.bridge.msg=v})}/><Strs l="Варианты" v={c.bridge.opts} min={2} max={5} ph="Вариант" on={v=>u(q=>{q.bridge.opts=v})}/>
<Exs title="Блоки на этом шаге" list={c.bridge.ex} set={f=>u(q=>{f(q.bridge.ex)})}/></>}
<h4>Шаг с телефоном</h4>
<Txt l="Заголовок" v={c.phone.title} on={v=>u(q=>{q.phone.title=v})} area/><Txt l="Подзаголовок" v={c.phone.sub} on={v=>u(q=>{q.phone.sub=v})}/>
<Txt l="Подсказка над полем" v={c.phone.hint} on={v=>u(q=>{q.phone.hint=v})}/><Txt l="Текст в поле (без маски)" v={c.phone.ph} on={v=>u(q=>{q.phone.ph=v})}/>
<Txt l="Напоминание: скидка и подарок закреплены за номером" v={c.phone.remind} on={v=>u(q=>{q.phone.remind=v})}/><Txt l="Текст кнопки (совпадает с заголовком формы)" v={c.phone.cta} on={v=>u(q=>{q.phone.cta=v})}/>
<Txt l="Согласие" v={c.phone.consent} on={v=>u(q=>{q.phone.consent=v})}/><Txt l="Сообщение консультанта" v={c.phone.msg} on={v=>u(q=>{q.phone.msg=v})}/><Txt l="Заголовок карточек «подобрано для тебя»" v={c.phone.matchTitle} on={v=>u(q=>{q.phone.matchTitle=v})}/>
<h4>Фишки для заявки</h4><div className="qtgs"><Tg l="Таймер подарка" v={c.phone.timer} on={v=>u(q=>{q.phone.timer=v})}/><Tg l="Кнопки WhatsApp и Telegram в конце" v={c.phone.msgr} on={v=>u(q=>{q.phone.msgr=v})}/></div>
{c.phone.timer&&<div className="grid2"><Num l="Минут" v={c.phone.mins} min={1} max={9999} on={v=>u(q=>{q.phone.mins=v})}/><Txt l="Текст таймера, {t} время" v={c.phone.timerText} on={v=>u(q=>{q.phone.timerText=v})}/></div>}
<Txt l="Дефицит: «Осталось 3 места…» (пусто: нет)" v={c.phone.stock} on={v=>u(q=>{q.phone.stock=v})}/><Txt l="Соцдоказательство (пусто: нет)" v={c.phone.proof} on={v=>u(q=>{q.phone.proof=v})}/>
<Exs title="Блоки на шаге с телефоном" list={c.phone.ex} set={f=>u(q=>{f(q.phone.ex)})}/>
<h4>Страница «Спасибо»</h4><Txt l="Заголовок" v={c.thanks.title} on={v=>u(q=>{q.thanks.title=v})} area/><Txt l="Текст" v={c.thanks.text} on={v=>u(q=>{q.thanks.text=v})} area/>
<Strs l="Что будет дальше" v={c.thanks.steps} min={1} max={4} ph="Шаг" on={v=>u(q=>{q.thanks.steps=v})}/><Txt l="Сообщение консультанта" v={c.thanks.msg} on={v=>u(q=>{q.thanks.msg=v})}/><Txt l="Кнопка «заново» (в просмотре)" v={c.thanks.cta} on={v=>u(q=>{q.thanks.cta=v})}/>
<Exs title="Блоки на странице «Спасибо»" list={c.thanks.ex} set={f=>u(q=>{f(q.thanks.ex)})}/></>;
if(tab==='load')return<>
<p className="hint">После последнего вопроса человек видит, как система «подбирает»: строки с его ответами по очереди ставят галочки, шкала растёт, счётчик вариантов уменьшается, в конце показываются подобранные решения. Так видно, что ответы пошли в дело. В просмотре (P) можно пройти и посмотреть</p>
<Tg l="Показывать экран «Подбор»" v={c.load.on} on={v=>u(q=>{q.load.on=v})}/>
{c.load.on&&<><Txt l="Заголовок" v={c.load.title} on={v=>u(q=>{q.load.title=v})}/><Txt l="Подзаголовок" v={c.load.sub} on={v=>u(q=>{q.load.sub=v})}/>
<div className="qtgs"><Tg l="Строки по ответам человека" v={c.load.ans} on={v=>u(q=>{q.load.ans=v})} hint="«Вопрос: выбранный ответ» с галочкой"/><Tg l="Шкала процентов" v={c.load.bar} on={v=>u(q=>{q.load.bar=v})}/><Tg l="Счётчик вариантов" v={c.load.counter} on={v=>u(q=>{q.load.counter=v})}/><Tg l="В конце показать решения" v={c.load.found} on={v=>u(q=>{q.load.found=v})}/><Tg l="Сам идёт дальше" v={c.load.auto} on={v=>u(q=>{q.load.auto=v})} hint="Выключи: появится кнопка"/></div>
<Strs l="Свои строки после ответов (до 4)" v={c.load.lines} min={0} max={4} ph="Что происходит" on={v=>u(q=>{q.load.lines=v})}/>
<div className="fld"><span>Скорость: {c.load.ms} мс на строку</span><Seg v={c.load.ms} o={[[500,'Быстро'],[900,'Обычно'],[1400,'Медленно'],[2000,'Долго']]} on={v=>u(q=>{q.load.ms=v})}/></div>
{c.load.counter&&<><Txt l="Текст счётчика. {c} число, {cn} слово" v={c.load.counterText} on={v=>u(q=>{q.load.counterText=v})}/><div className="qtok">{['{c}','{cn}','{left}','{noun}'].map(t=><button type="button" key={t} onClick={()=>u(q=>{q.load.counterText+=t})}>{t}</button>)}</div></>}
<Txt l="Заголовок, когда подбор готов" v={c.load.doneTitle} on={v=>u(q=>{q.load.doneTitle=v})}/>
{!c.load.auto&&<Txt l="Текст кнопки" v={c.load.cta} on={v=>u(q=>{q.load.cta=v})}/>}
<Exs title="Блоки на экране «Подбор»" hint="Например: плашки с гарантиями под шкалой или таймер подарка" list={c.load.ex} set={f=>u(q=>{f(q.load.ex)})}/></>}</>;
return<><p className="hint">Блок сверяется с твоими правилами квизов. Красное нужно поправить, зелёное в порядке</p>{chk.map((x,i)=><div key={i} className={'qchk'+(x.ok?' ok':' bad')}><b>{x.ok?'✓':'!'}</b><span>{x.t}{!x.ok&&x.fix?'. '+x.fix:''}</span></div>)}</>};
return createPortal(<div className="modal qzm" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="qz">
<div className="qzh"><h2>Настройка квиза</h2><span className="tag">{b.title}</span><div className="sp"/><button className="btn" onClick={draw} title="Закрыть настройки и рисовать свои элементы на холсте">Рисовать на холсте</button><button className="btn pri" onClick={onClose}>Готово</button></div>
<div className="qzt">{TABS.map(([k,l])=><button type="button" key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{l}{k==='chk'&&bad>0&&<em>{bad}</em>}</button>)}</div>
<div className="qzb"><div className="qzf">{body()}</div>
<div className="qzp"><div className="seg">{(['desktop','tablet','mobile'] as Dev[]).map(d=><button type="button" key={d} className={dv===d?'on':''} onClick={()=>setDv(d)}>{DEVN[d]}</button>)}</div>
<div className="qzs">{flow.map((l,i)=><button type="button" key={i} className={c.view===i?'on':''} onClick={()=>{u(q=>{q.view=i});if(i<c.steps.length)setOpen(i)}}>{l}</button>)}</div>
<div className="qzv"><Thumb els={b.els[dv]} h={b.h[dv]} dev={dv} tw={dv==='mobile'?260:dv==='tablet'?380:600}/></div>
<p className="hint">Макет собирается из настроек, а твои блоки и нарисованные элементы остаются на своих экранах. Правка самих элементов макета на холсте не сохраняется: меняй её здесь. В просмотре (P) квиз проходится по-настоящему</p></div></div></div></div>,document.body)}

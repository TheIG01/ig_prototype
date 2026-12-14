import {Plus,Trash2} from 'lucide-react';
import {useStore} from '../../store';
import type {El,Block} from '../../store';
import {Field,Grid2,Hint,Btn} from '../../ui-kit';
import {usePick} from '../../lib/pickTgt';import {toast} from '../../lib/toast';
import {ON_L,DO_L,FX_L,tKind,actsOf} from '../../lib/acts';
import type {Act} from '../../lib/acts';
const NM:Record<string,string>={btn:'Кнопка',text:'Текст',rect:'Фигура',img:'Картинка',input:'Поле',icon:'Иконка',line:'Линия'};
const lbl=(x:El,i:number)=>(x.nm||x.text||NM[x.t]||x.t).slice(0,40)+' · '+(i+1);
/** Редактор действий: список «Когда … → Сделать … → над чем …». Цель выбирается из списка элементов, групп, страниц, попапов, блоков. */
export function ActSec({e,b,els,set}:{e:El;b:Block;els:El[];set:(p:Partial<El>)=>void}){
 const s=useStore();const pr=s.data?.projects.find(p=>p.id===s.projectId);const sheets=pr?.sheets??[];const blocks=sheets.flatMap(x=>x.blocks.map(k=>({id:k.id,n:x.name+' · '+(k.no?'#'+k.no+' ':'')+k.title})));
 const list=actsOf(e);const save=(a:Act[])=>set({acts:a.length?a:undefined,act:undefined});
 const up=(i:number,p:Partial<Act>)=>save(list.map((a,j)=>j===i?{...a,...p}:a));
 const groups=[...new Set(els.filter(x=>x.g).map(x=>x.g as string))];
 const others=els.filter(x=>x.id!==e.id);
 const add=()=>save([...list,{on:'click',do:'show',t:others[0]?.id??'',fx:'fade'}]);
 return<>
  {list.map((a,i)=>{const k=tKind(a.do);const vis=a.do==='show'||a.do==='hide'||a.do==='toggle';
   return<div className="act-c" key={i}>
    <div className="act-h"><b>Действие {i+1}</b><button type="button" className="btn ghost" title="Удалить действие" aria-label="Удалить действие" onClick={()=>save(list.filter((_,j)=>j!==i))}><Trash2 size={14}/></button></div>
    <Field label="Когда"><select className="inp" value={a.on} onChange={v=>up(i,{on:v.target.value as Act['on']})}>{ON_L.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field>
    {a.on==='timer'&&<Field label="Через сколько, сек"><input className="inp" type="number" min={0} step={0.5} value={(a.ms??2000)/1000} onChange={v=>up(i,{ms:Math.max(0,+v.target.value)*1000})}/></Field>}
    <Field label="Сделать"><select className="inp" value={a.do} onChange={v=>{const d=v.target.value as Act['do'];up(i,{do:d,t:tKind(d)===tKind(a.do)?a.t:'',v:undefined})}}>{DO_L.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field>
    {(k==='el'||k==='fld')&&<Field label={k==='fld'?'В какое поле':'Над чем'}><select className="inp" value={a.t??''} onChange={v=>up(i,{t:v.target.value})}><option value="">Не выбрано</option>{others.filter(x=>k==='el'||x.t==='input').map(x=><option key={x.id} value={x.id}>{lbl(x,els.indexOf(x))}</option>)}{k==='el'&&groups.map(g=><option key={g} value={'g:'+g}>Группа: {els.find(x=>x.g===g)?.nm||g.slice(0,6)}</option>)}</select></Field>}
    {(k==='el'||k==='fld')&&<Btn title="Нажми, затем кликни по элементу на холсте (Alt — вся группа, Esc — отмена)" onClick={()=>{usePick.getState().start(id=>up(i,{t:id}));toast('Кликни по элементу на холсте (Alt — вся группа). Esc — отмена',undefined,6000)}}>Выбрать кликом по холсту</Btn>}
    {k==='stp'&&<><Field label="Текущий шаг (группа элементов)"><select className="inp" value={a.t??''} onChange={v=>up(i,{t:v.target.value})}><option value="">Не выбрано</option>{groups.map(g=><option key={g} value={'g:'+g}>Группа: {els.find(x=>x.g===g)?.nm||g.slice(0,6)}</option>)}</select></Field><Field label={a.do==='step'?'Следующий шаг (или «Спасибо»)':'Предыдущий шаг'}><select className="inp" value={a.v??''} onChange={v=>up(i,{v:v.target.value})}><option value="">Не выбрано</option>{groups.map(g=><option key={g} value={'g:'+g}>Группа: {els.find(x=>x.g===g)?.nm||g.slice(0,6)}</option>)}</select></Field>
     {a.do==='step'&&(()=>{const fl=others.filter(x=>x.ff&&(x.ff.k==='choice'||x.ff.k==='select'));const f=fl.find(x=>x.id===a.bf);const gs=(v:string,on:(t:string)=>void)=><select className="inp" value={v} onChange={q=>on(q.target.value)}><option value="">Как выше</option>{groups.map(g=><option key={g} value={'g:'+g}>Группа: {els.find(x=>x.g===g)?.nm||g.slice(0,6)}</option>)}</select>;
      return<><Field label="Ветвление: куда идти по ответу"><select className="inp" value={a.bf??''} onChange={q=>up(i,{bf:q.target.value||undefined,bm:undefined})}><option value="">Без ветвления</option>{fl.map(x=><option key={x.id} value={x.id}>{lbl(x,els.indexOf(x))}</option>)}</select></Field>
      {f&&(f.ff?.opts??[]).map(o=><Field key={o} label={'Если «'+o+'»'}>{gs(a.bm?.find(m=>m.v===o)?.t??'',tv=>{const r=(a.bm??[]).filter(m=>m.v!==o);if(tv)r.push({v:o,t:tv});up(i,{bm:r.length?r:undefined})})}</Field>)}</>})()}</>}
    {k==='sheet'&&<Field label={a.do==='popup'?'Какой попап':'Какая страница'}><select className="inp" value={a.t??''} onChange={v=>up(i,{t:v.target.value})}><option value="">Не выбрано</option>{sheets.filter(x=>(x.kind==='popup')===(a.do==='popup')).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>}
    {k==='blk'&&<Field label="Какой блок"><select className="inp" value={a.t??''} onChange={v=>up(i,{t:v.target.value})}><option value="">Не выбрано</option>{blocks.map(x=><option key={x.id} value={x.id}>{x.n}</option>)}</select></Field>}
    {k==='url'&&<Field label="Адрес (https://, tel:, mailto:)"><input className="inp" value={a.t??''} placeholder="https://" onChange={v=>up(i,{t:v.target.value})}/></Field>}
    {k==='fld'&&<Field label="Значение"><input className="inp" value={a.v??''} onChange={v=>up(i,{v:v.target.value})}/></Field>}
    {(vis||k==='stp')&&<Grid2><Field label="Анимация"><select className="inp" value={a.fx??'fade'} onChange={v=>up(i,{fx:v.target.value as Act['fx']})}>{FX_L.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field><Field label="Скорость, мс"><input className="inp" type="number" min={0} max={2000} step={50} value={a.dur??250} onChange={v=>up(i,{dur:+v.target.value})}/></Field></Grid2>}
   </div>})}
  <Btn onClick={add}><Plus size={14}/>Добавить действие</Btn>
  <Hint>Работает в Просмотре и в HTML-экспорте. Чтобы окно или поле появлялось по нажатию, отметь его «Скрыть до действия» ниже. Многошаговая форма: сгруппируй поля каждого шага (Ctrl+G), шаги 2+ скрой до действия, на кнопке «Далее» выбери «Шаг формы: далее», на «Назад» — «Шаг формы: назад», последний шаг — группа «Спасибо». Прогресс: в любом тексте напиши «Шаг {'{step}'} из {'{steps}'}» (или {'{pct}'}%), компонент «Прогресс» тоже следует за шагами. Ветвление — на «Далее» выбери поле-вопрос и куда идти по каждому ответу. Экран «Спасибо» без полей скрой до действия и покажи по триггеру «Отправка формы» на кнопке отправки (скрой группу формы).</Hint>
 </>}

import {useStore} from '../../store';
import type {Block,Dev} from '../../store';
import {Hint,Btn,Field,Grid2} from '../../ui-kit';
import {RV_L} from './StSec';import type {RV} from '../../store';
import {autoGroup} from '../../lib/autoGroup';import {toast} from '../../lib/toast';
const SC=[0,8,16,24,32,48,64,96];
/** отступы блока сверху и снизу и подгонка высоты под содержимое */
export function BlockPad({b,dev}:{b:Block;dev:Dev}){
const s=useStore();const pd=b.pd??[0,0];const els=b.els[dev];
const setPd=(i:0|1,v:number)=>{const n:[number,number]=i===0?[v,pd[1]]:[pd[0],v];s.editBlock(b.id,{pd:n[0]||n[1]?n:undefined})};
const fit=()=>{if(!els.length)return;const top=Math.min(...els.map(e=>e.y));const dy=pd[0]-top;
if(dy)s.dragMany(dev,els.map(e=>({id:e.id,x:e.x,y:Math.max(0,e.y+dy)})));
const bot=Math.max(...els.map(e=>e.y+dy+(e.t==='line'?0:e.h)));s.setH(dev,b.id,bot+pd[1])};
const grp=()=>{if(els.some(e=>e.g)){toast('В блоке уже есть группы. Сначала разгруппируй (Ctrl+Shift+G)');return}const m=new Map<string,string[]>();for(const e of autoGroup(els,dev))if(e.g)m.set(e.g,[...(m.get(e.g)??[]),e.id]);if(!m.size){toast('Не нашёл карточек с содержимым');return}m.forEach(ids=>s.groupEls(dev,ids,true));toast('Сгруппировано карточек: '+m.size)};
return<div className="sec"><h4>Отступы блока</h4>
{([['Сверху',0],['Снизу',1]] as const).map(([l,i])=><div key={i} className="k-pad"><span>{l}</span><input type="range" min={0} max={96} step={4} value={pd[i]} aria-label={l} onChange={e=>setPd(i,+e.target.value)}/>
<select aria-label={l+': пресет'} value={SC.includes(pd[i])?pd[i]:''} onChange={e=>e.target.value!==''&&setPd(i,+e.target.value)}>{!SC.includes(pd[i])&&<option value="">{pd[i]}</option>}{SC.map(n=><option key={n} value={n}>{n}</option>)}</select></div>)}
<Btn disabled={!els.length} title="Сдвинет содержимое вниз до отступа сверху и подгонит высоту блока под отступ снизу" onClick={fit}>Подогнать высоту</Btn>
<Btn disabled={!els.length} title="Карточка и всё, что лежит внутри неё, станет одной группой: клик выделяет всю карточку, двойной клик заходит внутрь" onClick={grp}>Сгруппировать карточки</Btn>
<h4>Интерактив блока</h4>
<Field label="Якорь: ссылка #имя ведёт сюда"><input className="inp" value={b.an??''} placeholder="например, price" onChange={e=>s.editBlock(b.id,{an:e.target.value.replace(/[^\wа-яёА-ЯЁ-]/g,'-').slice(0,40)||undefined})}/></Field>
<Field label="Закрепление при прокрутке"><select className="inp" value={b.stk?'1':''} onChange={e=>s.editBlock(b.id,{stk:e.target.value?1:undefined})}><option value="">Нет</option><option value="1">Липкая шапка: остаётся сверху</option></select></Field>
<Grid2><Field label="Появление блока"><select className="inp" value={b.rv??''} onChange={e=>s.editBlock(b.id,{rv:(e.target.value||undefined) as RV|undefined})}>{RV_L.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field>
<Field label="Задержка, мс"><input className="inp" type="number" min={0} max={3000} step={100} disabled={!b.rv} value={b.rd??0} onChange={e=>s.editBlock(b.id,{rd:Math.max(0,Math.min(3000,+e.target.value||0))||undefined})}/></Field></Grid2>
<Hint>Якорь и закрепление работают в Просмотре и HTML. Ссылка на якорь: кнопке задай ссылку «Адрес» со значением #имя</Hint>
<Hint>Отступы попадают в ТЗ. Кнопка применяет их к текущему устройству</Hint></div>}

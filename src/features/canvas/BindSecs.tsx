import {Link2,Unlink,Crop} from 'lucide-react';
import {useStore} from '../../store';
import type {El,Dev} from '../../store';
import {canBind} from '../../lib/arrowBind';
import {toast} from '../../lib/toast';
import {Sec} from './ElPanel';import {Hint,Btn,Row} from '../../ui-kit';

/** Панель одной стрелки: состояние привязки и как привязать */
export function BindSec({e,set}:{e:El;set:(p:Partial<El>)=>void}){
const on=!!(e.ab?.a||e.ab?.b);
return<Sec t="Привязка"><Hint>{on?'Стрелка идёт за элементами: двигай или меняй размер, она подстроится.':'Выдели стрелку и один-два элемента (Shift или Ctrl), потом нажми «Привязать».'}</Hint>
{on&&<Btn onClick={()=>{set({ab:undefined});toast('Стрелка отвязана')}}><Unlink size={15}/>Отвязать</Btn>}</Sec>}

/** Панель нескольких: привязать выбранную стрелку к выбранным элементам (порядок выделения: начало, конец) */
export function BindRow({dev,ids,els}:{dev:Dev;ids:string[];els:El[]}){
const s=useStore();const arr=els.filter(canBind);if(arr.length!==1)return null;
const a=arr[0];const tg=ids.filter(i=>i!==a.id&&els.some(e=>e.id===i&&!canBind(e)&&e.t!=='line'));
if(!tg.length||tg.length>2)return null;
const put=(ab:{a?:string;b?:string})=>{s.patchEls(dev,[a.id],{ab:{...a.ab,...ab}});toast('Стрелка привязана')};
return<div className="sec"><h4>Стрелка</h4><Row>
{tg.length===2?<Btn title="Начало у первого выбранного, конец у второго" onClick={()=>put({a:tg[0],b:tg[1]})}><Link2 size={15}/>Привязать: первый → второй</Btn>
:<><Btn onClick={()=>put({a:tg[0]})}><Link2 size={15}/>Начало сюда</Btn><Btn onClick={()=>put({b:tg[0]})}><Link2 size={15}/>Конец сюда</Btn></>}
{(a.ab?.a||a.ab?.b)&&<Btn onClick={()=>{s.patchEls(dev,[a.id],{ab:undefined});toast('Стрелка отвязана')}}><Unlink size={15}/>Отвязать</Btn>}</Row></div>}

/** Секция фрейма: обрезать всё, что торчит за край (работает в группе с фреймом) */
export function ClipSec({e,set}:{e:El;set:(p:Partial<El>)=>void}){
if(e.t!=='rect'||!e.g)return null;
return<Sec t="Обрезка"><Btn className={e.fc?'on':''} aria-pressed={!!e.fc} title="Всё из группы, что выходит за край фрейма, не показывается в просмотре и экспорте" onClick={()=>set({fc:e.fc?undefined:1})}><Crop size={15}/>{e.fc?'Обрезка включена':'Обрезать содержимое'}</Btn>
<Hint>Работает для сгруппированных элементов без поворота.</Hint></Sec>}

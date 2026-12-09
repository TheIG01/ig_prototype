import {useStore} from '../../store';
import type {El,Block} from '../../store';
import {Sec} from './ElPanel';
import {slotsIn} from '../../lib/tplInst';
import {Toggle,Hint,Btn} from '../../ui-kit';

/** «Слот»: содержимое элемента меняется в каждом блоке и не затирается при обновлении шаблона */
export function SlotSec({e,b,set}:{e:El;b:Block;set:(p:Partial<El>)=>void}){
const s=useStore();const n=slotsIn(b);
return<Sec t="Слот шаблона"><Toggle checked={!!e.sl} onChange={v=>set({sl:v?1:undefined})} title="При «Обновить во всех экземплярах» текст, ссылка и значок этого элемента останутся как есть, а вид возьмётся из шаблона">Содержимое меняется в каждом блоке</Toggle>
<Hint>{e.sl?'Меняется: текст, ссылка, значок. Фиксировано: положение, размер, цвета.':'Фиксировано: при обновлении шаблона элемент станет таким, как в шаблоне.'} Слотов в блоке: {n}.</Hint>
<Btn onClick={()=>s.slotAll(b.id,'text')}>Все тексты и кнопки — слоты</Btn><Btn disabled={!n} onClick={()=>s.slotAll(b.id,'none')}>Снять все слоты</Btn></Sec>}

import {useStore} from '../../store';
import type {El,Block} from '../../store';
import {Sec} from './ElPanel';
import {slotsIn} from '../../lib/tplInst';

/** «Слот»: содержимое элемента меняется в каждом блоке и не затирается при обновлении шаблона */
export function SlotSec({e,b,set}:{e:El;b:Block;set:(p:Partial<El>)=>void}){
const s=useStore();const n=slotsIn(b);
return<Sec t="Слот шаблона"><div className="slot-sec">
<label className="chk" title="При «Обновить во всех экземплярах» текст, ссылка и значок этого элемента останутся как есть, а вид возьмётся из шаблона"><input type="checkbox" checked={!!e.sl} onChange={x=>set({sl:x.target.checked?1:undefined})}/>Слот: содержимое меняется в каждом блоке</label>
<p className="hint">{e.sl?'Меняется: текст, ссылка, значок. Фиксировано: положение, размер, цвета.':'Фиксировано: при обновлении шаблона элемент станет таким, как в шаблоне.'} Слотов в блоке: {n}.</p>
<div className="btnrow"><button type="button" className="btn" onClick={()=>s.slotAll(b.id,'text')}>Все тексты и кнопки — слоты</button><button type="button" className="btn" disabled={!n} onClick={()=>s.slotAll(b.id,'none')}>Снять все слоты</button></div>
</div></Sec>}

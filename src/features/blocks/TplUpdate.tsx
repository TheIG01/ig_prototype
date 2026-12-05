import {useEffect,useMemo,useState} from 'react';
import {RefreshCw,X} from 'lucide-react';
import {useStore} from '../../store';
import {impact,slotCount} from '../../lib/tplInst';
import {closeTplUpd} from '../../lib/tplInstUi';
import {toast} from '../../lib/toast';
import './tplinst.css';

/** окно: что изменится в каждом блоке, сделанном из шаблона, и кнопка «Обновить» */
export function TplUpdate({id}:{id:string}){
const d=useStore(s=>s.data);const apply=useStore(s=>s.applyTplAll);
const t=d?.blockTpls.find(x=>x.id===id);
const list=useMemo(()=>d?impact(d,id):[],[d,id]);
const [off,setOff]=useState<string[]>([]);
useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape')closeTplUpd()};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[]);
if(!t)return null;
const on=list.filter(x=>!off.includes(x.bid));
const run=()=>{if(!on.length)return;const n=apply(id,on.map(x=>x.bid));closeTplUpd();toast(`Шаблон «${t.name}» применён к блокам: ${n}. Отменить можно через Ctrl+Z`,undefined,6000)};
const tg=(b:string)=>setOff(o=>o.includes(b)?o.filter(x=>x!==b):[...o,b]);
const sl=slotCount(t);
return<div className="modal" onMouseDown={e=>e.target===e.currentTarget&&closeTplUpd()}><div className="sheet wide" role="dialog" aria-label="Обновить во всех экземплярах">
<h2>Обновить блоки по шаблону «{t.name}»</h2>
<p className="hint">Положение, размер, цвета и тексты-не-слоты берутся из шаблона. {sl?`Слотов в шаблоне: ${sl}. Их содержимое в блоках сохраняется.`:'Слотов нет: тексты тоже заменятся. Отметь элементы как «Слот» в панели элемента, чтобы сохранить их текст.'} Элементы, которые ты добавил в блок сам, остаются.</p>
{!list.length?<p className="txt">Блоков из этого шаблона пока нет. Добавь блок из библиотеки на страницу.</p>:<div className="tiu-list">{list.map(x=><label key={x.bid} className={'tiu-row'+(x.same?' same':'')}>
<input type="checkbox" checked={!off.includes(x.bid)} onChange={()=>tg(x.bid)}/>
<span className="tiu-n"><b>{x.title}</b><small>{x.pname} · {x.sname}</small></span>
<span className="tiu-d">{x.same?<em>Уже совпадает</em>:<>{x.add>0&&<i className="a">+{x.add} новых</i>}{x.del>0&&<i className="d">−{x.del} уберётся</i>}{x.chg>0&&<i className="c">~{x.chg} изменится</i>}{x.keep>0&&<i>{x.keep} слотов сохранится</i>}{x.own>0&&<i>{x.own} своих останется</i>}</>}{x.outdated&&<i className="o">устарел</i>}{x.approx&&<i title="Старый блок без связи с шаблоном: элементы сопоставлены по порядку">по порядку</i>}</span>
</label>)}</div>}
<div className="tiu-b"><button type="button" className="btn pri" disabled={!on.length} onClick={run}><RefreshCw size={15}/>Обновить выбранные: {on.length}</button><button type="button" className="btn" onClick={closeTplUpd}><X size={15}/>Закрыть</button></div>
</div></div>}

import {Plus,Trash2,ArrowUp,ArrowDown,Copy,GalleryHorizontalEnd,Merge} from 'lucide-react';
import {useStore} from '../../store';import type {Block,TabCfg} from '../../store';
import {tName,TMAX,TKIND} from '../../lib/tabsBlock';import {Seg,Hint,Btn} from '../../ui-kit';import './variants.css';
const KS=Object.entries(TKIND) as [TabCfg['k'],string][];
/** блок-контейнер «Табы»: compact — чипы вкладок в шапке блока на холсте; полный вид — секция панели блока */
export function TabsBar({b,compact}:{b:Block;compact?:boolean}){
const mk=useStore(s=>s.tbMake),sw=useStore(s=>s.tbSwitch),add=useStore(s=>s.tbAdd),del=useStore(s=>s.tbDel),ren=useStore(s=>s.tbRename),mv=useStore(s=>s.tbMove),kd=useStore(s=>s.tbKind),off=useStore(s=>s.tbOff),mg=useStore(s=>s.tbMerge);
const t=b.tb;const stop=(e:React.PointerEvent)=>e.stopPropagation();
if(b.quiz)return null;
if(compact){if(!t)return<button type="button" title="Сделать блок табами: внутри несколько вкладок, у каждой свой холст" onClick={()=>mk(b.id,'tabs')}><GalleryHorizontalEnd size={14}/></button>;
return<span className="vbar tbbar" onPointerDown={stop}>{t.n.map((_,i)=><button type="button" key={i} className={'vchip'+(i===t.a?' on':'')} title={tName(b,i)} onClick={()=>sw(b.id,i)}>{i+1}</button>)}{t.n.length<TMAX&&<button type="button" className="vchip add" title="Новая вкладка" onClick={()=>add(b.id)}><Plus size={12}/></button>}</span>}
if(!t)return<div className="sec vsec"><h4>Табы внутри блока</h4><Hint>Один блок, внутри несколько вкладок (до 12): у каждой свой холст на каждое устройство. Вид: табы, аккордеон, слайдер или шаги.</Hint><Btn onClick={()=>mk(b.id,'tabs')}><GalleryHorizontalEnd size={14}/>Сделать блок табами</Btn>{b.sv?.tab&&!b.sv.x&&<Btn title="Этапы этой группы станут вкладками одного блока" onClick={()=>mg(b.id)}><Merge size={14}/>Объединить этапы в один блок</Btn>}</div>;
return<div className="sec vsec"><h4>Табы внутри блока</h4>
<Seg value={t.k} items={KS.map(([k,n])=>[k,n] as const)} onChange={k=>kd(b.id,k)} label="Вид"/>
{t.hd&&<Hint>Кнопки вкладок нарисованы внутри самих вкладок (после объединения этапов), вид только задаёт тип переключения.</Hint>}
<div className="tblist">{t.n.map((_,i)=><div key={i} className={'tbrow'+(i===t.a?' on':'')}><button type="button" className="vchip" title="Открыть вкладку" onClick={()=>sw(b.id,i)}>{i+1}</button><input className="vname" value={t.n[i]} placeholder={tName(b,i)} aria-label={'Название вкладки '+(i+1)} onFocus={()=>sw(b.id,i)} onChange={e=>ren(b.id,i,e.target.value)}/>
<button type="button" className="vchip" title="Выше" disabled={i===0} onClick={()=>mv(b.id,i,-1)}><ArrowUp size={12}/></button><button type="button" className="vchip" title="Ниже" disabled={i===t.n.length-1} onClick={()=>mv(b.id,i,1)}><ArrowDown size={12}/></button>
<button type="button" className="vchip" title="Дублировать вкладку" disabled={t.n.length>=TMAX} onClick={()=>{sw(b.id,i);add(b.id,true)}}><Copy size={12}/></button><button type="button" className="vchip" title="Удалить вкладку" onClick={()=>del(b.id,i)}><Trash2 size={12}/></button></div>)}</div>
<Btn disabled={t.n.length>=TMAX} onClick={()=>add(b.id)}><Plus size={14}/>Пустая вкладка</Btn>
<Btn title="Остаётся открытая вкладка, остальные удаляются" onClick={()=>off(b.id)}>Убрать табы (оставить эту вкладку)</Btn></div>}

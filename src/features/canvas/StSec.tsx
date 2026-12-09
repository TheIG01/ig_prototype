import type {El,RV} from '../../store';
import {Field,Grid2,Hint} from '../../ui-kit';
type St='ps'|'er'|'ok';type Sv=Record<string,string|undefined>;
export const RV_L:[RV|'',string][]=[['','Нет'],['fade','Проявление'],['up','Снизу вверх'],['down','Сверху вниз'],['left','Слева'],['right','Справа'],['zoom','Увеличение']];
/** Появление элемента при прокрутке (Просмотр и HTML) */
export function RevealSec({e,set}:{e:El;set:(p:Partial<El>)=>void}){
return<div className="sec"><h4>Появление при прокрутке</h4><Grid2>
<Field label="Эффект"><select className="inp" value={e.rv??''} onChange={v=>set({rv:(v.target.value||undefined) as RV|undefined})}>{RV_L.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field>
<Field label="Задержка, мс"><input className="inp" type="number" min={0} max={3000} step={100} disabled={!e.rv} value={e.rd??0} onChange={v=>set({rd:Math.max(0,Math.min(3000,+v.target.value||0))||undefined})}/></Field></Grid2></div>}
const COL:[string,string][]=[['fill','Заливка'],['c','Текст'],['stroke','Обводка']];
/** Состояния: нажатие (кнопка, фигура, текст), ошибка и успех (поле), успех (кнопка отправки формы) */
export function StatesSec({e,set}:{e:El;set:(p:Partial<El>)=>void}){
const L:[St,string][]=e.t==='input'?[['er','Ошибка'],['ok','Успех (поле заполнено верно)']]:e.t==='btn'?[['ps','Нажатие'],['ok','Успех (после отправки формы)']]:e.t==='rect'||e.t==='text'?[['ps','Нажатие']]:[];
if(!L.length)return null;
const put=(k:St,p:Sv)=>{const cur:Sv={...(e.sts?.[k] as Sv|undefined),...p};for(const x of Object.keys(cur))if(!cur[x])delete cur[x];const n:Record<string,Sv>={...(e.sts as Record<string,Sv>|undefined)};if(Object.keys(cur).length)n[k]=cur;else delete n[k];set({sts:Object.keys(n).length?(n as El['sts']):undefined})};
return<div className="sec"><h4>Состояния</h4>
{L.map(([k,l])=>{const v=(e.sts?.[k]??{}) as Sv;return<div key={k} className="act-c"><div className="act-h"><b>{l}</b>{e.sts?.[k]&&<button type="button" className="btn ghost" onClick={()=>put(k,{fill:'',c:'',stroke:'',tx:''})}>Сбросить</button>}</div>
<div className="k-row">{COL.map(([f,t])=><label key={f} className="k-field" title={t+(v[f]?'':' (не задано)')}><span>{t}</span><input type="color" value={v[f]||'#888888'} style={{opacity:v[f]?1:.35}} onChange={x=>put(k,{[f]:x.target.value})}/></label>)}</div>
{k==='ok'&&e.t==='btn'&&<Field label="Текст кнопки после успеха"><input className="inp" value={v.tx??''} placeholder="Отправлено" onChange={x=>put(k,{tx:x.target.value})}/></Field>}</div>})}
<Hint>Цвета применяются в Просмотре и в HTML: нажатие — пока кнопка зажата, ошибка — после неудачной проверки поля, успех — после верной проверки / отправки.</Hint></div>}

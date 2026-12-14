import {useStore} from '../../store';
/** «История»: шаги отмены и повтора, клик возвращает к выбранному шагу */
export function HistBody(){const s=useStore();const {p,f}=s.hist();const L=s.histLabels();const fs=Array.from({length:Math.min(f,40)},(_,i)=>Math.min(f,40)-i),ps=Array.from({length:Math.min(p,40)},(_,i)=>i+1);
return<><p className="hint">Шагов назад: {p}, вперёд: {f}. Нажми на шаг, чтобы вернуться к состоянию до него. Хранится последние 60 действий</p>
<div className="hist">{fs.map(k=><div key={'f'+k} className="row sm" role="button" tabIndex={0} onClick={()=>s.undoTo(k,true)}>{L.f[k-1]??'Шаг вперёд'}</div>)}<div className="row sm cur on">Сейчас</div>{ps.map(k=><div key={'p'+k} className="row sm" role="button" tabIndex={0} onClick={()=>s.undoTo(k)}>{L.p[k-1]??'Шаг назад'}</div>)}</div></>}

import {useEffect,useMemo} from 'react';
import {X,ExternalLink} from 'lucide-react';
export function Preview({html,onClose}:{html:string;onClose:()=>void}){
const url=useMemo(()=>URL.createObjectURL(new Blob([html],{type:'text/html'})),[html]);
useEffect(()=>()=>URL.revokeObjectURL(url),[url]);
useEffect(()=>{const m=(e:MessageEvent)=>{if(e.data==='igp-close')onClose()};const k=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};
addEventListener('message',m);addEventListener('keydown',k);return()=>{removeEventListener('message',m);removeEventListener('keydown',k)}},[onClose]);
return<div className="pv"><iframe title="Просмотр" src={url} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"/><div className="pvx pvb"><a className="btn" href={url} target="_blank" rel="noreferrer"><ExternalLink size={16}/>В новой вкладке</a><button className="btn" onClick={onClose}><X size={16}/>Закрыть (Esc)</button></div></div>}

import {useMemo,useState} from 'react';
import {Copy,Download} from 'lucide-react';
import type {Project} from '../../store';
import {useStore} from '../../store';
import {collectTexts,textPrompt,parseTexts} from '../../lib/aiText';
import type {TRow} from '../../lib/aiText';
import {aiPrompt,aiFiles,AI_SVCS} from '../../lib/aiPrompt';
import type {AiSvc} from '../../lib/aiPrompt';
import {download} from '../../lib/export';
import {aiPack} from '../../lib/aiPack';
import {toast} from '../../lib/toast';
const KEY='igp.ai';
const start=():AiSvc=>{try{const v=localStorage.getItem(KEY);if(v==='claude'||v==='v0'||v==='lovable'||v==='cursor')return v}catch{/* память недоступна */}return'claude'};
/** номера из скопированного задания живут, пока открыта вкладка браузера */
const sent=new Map<string,{rows:TRow[];brief:string}>();
function Texts({pr}:{pr:Project}){
const sheetId=useStore(s=>s.sheetId);const fill=useStore(s=>s.fillTexts);
const [all,setAll]=useState(false);const [brief,setBrief]=useState(()=>sent.get(pr.id)?.brief??'');const [ans,setAns]=useState('');
const rows=useMemo(()=>collectTexts(pr,all?null:sheetId),[pr,all,sheetId]);
const got=useMemo(()=>parseTexts(ans),[ans]);
const copy=async()=>{sent.set(pr.id,{rows,brief});try{await navigator.clipboard.writeText(textPrompt(rows,brief));toast('Задание скопировано. Вставь его в любой ИИ-чат')}catch{toast('Браузер не дал скопировать. Разреши доступ к буферу обмена')}};
const apply=()=>{const n=fill(sent.get(pr.id)?.rows??rows,got);toast(n?'Заполнено текстов: '+n+'. Отменить: Ctrl+Z':'Номера не совпали. Скопируй задание заново')};
return<>
<textarea className="inp aid-t aid-s" value={brief} onChange={e=>setBrief(e.target.value)} placeholder="1. О клиенте: ниша, город, что продаёт, цены, преимущества, кому"/>
<div className="seg aid-seg"><button className={all?'':'on'} onClick={()=>setAll(false)}>Эта страница</button><button className={all?'on':''} onClick={()=>setAll(true)}>Весь проект</button></div>
<div className="btnrow"><span className="hint aid-n">Текстов: {rows.length}</span><button className="btn pri" disabled={!rows.length} onClick={()=>void copy()}><Copy size={16}/>Скопировать задание</button></div>
<textarea className="inp aid-t aid-s" value={ans} onChange={e=>setAns(e.target.value)} placeholder="2. Вставь сюда ответ ИИ"/>
<div className="btnrow"><span className="hint aid-n">{ans?'Распознано строк: '+got.size:''}</span><button className="btn pri" disabled={!got.size} onClick={apply}>Подставить в макет</button></div></>}
export function AiDialog({pr,typeName}:{pr:Project;typeName:string}){
const [svc,setSvc]=useState<AiSvc>(start);const [tab,setTab]=useState<'text'|'brief'>('text');
const text=useMemo(()=>aiPrompt(pr,typeName,svc),[pr,typeName,svc]);
const info=AI_SVCS.find(x=>x.id===svc)!;
const pick=(s:AiSvc)=>{setSvc(s);try{localStorage.setItem(KEY,s)}catch{/* память недоступна */}};
const copy=async()=>{try{await navigator.clipboard.writeText(text);toast('Промпт скопирован. Вставь его в '+info.name)}catch{toast('Не получилось скопировать. Выдели текст и нажми Ctrl+C')}};
const file=()=>{download('prompt_'+svc+'.md',text,'text/markdown');toast('Промпт скачан')};
const pack=()=>{aiFiles(pr,typeName).forEach((f,i)=>setTimeout(()=>download(f.name,f.text,f.type),i*300));toast('Скачиваю brief.md, spec.json и project.json')};
const zipIt=()=>{const u=URL.createObjectURL(new Blob([aiPack(pr,typeName,svc) as BlobPart],{type:'application/zip'}));const a=document.createElement('a');a.href=u;a.download='ai_pack_'+svc+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);toast('Пакет для '+info.name+' скачан')};
const kb=Math.max(1,Math.round(text.length/1024));
const tabs=<div className="seg aid-seg"><button className={tab==='text'?'on':''} onClick={()=>setTab('text')}>Тексты под клиента</button><button className={tab==='brief'?'on':''} onClick={()=>setTab('brief')}>Промпт на дизайн</button></div>;
if(tab==='text')return<div className="aid">{tabs}<Texts pr={pr}/></div>;
return<div className="aid">{tabs}
<div className="seg aid-seg">{AI_SVCS.map(x=><button key={x.id} className={svc===x.id?'on':''} onClick={()=>pick(x.id)}>{x.name}</button>)}</div>
<p className="txt">{info.note}</p>
<textarea className="inp aid-t" readOnly value={text} onFocus={e=>e.currentTarget.select()}/>
<p className="hint aid-n">{kb} КБ{svc==='cursor'?'. Сначала скачай три файла и положи их в папку docs проекта':kb>60?'. Промпт большой: если сервис его не принимает, возьми вариант Cursor или режь проект по листам':''}</p>
<div className="btnrow"><button className="btn" onClick={zipIt}><Download size={16}/>ZIP-пакет</button><button className="btn" onClick={pack}><Download size={16}/>Три файла</button><button className="btn" onClick={file}><Download size={16}/>Промпт файлом</button><button className="btn pri" onClick={()=>void copy()}><Copy size={16}/>Скопировать промпт</button></div></div>}

import {useMemo,useState} from 'react';
import {Copy} from 'lucide-react';
import {useStore} from '../../store';
import {collectTexts,textPrompt,parseTexts,dropUnits,parseDrop} from '../../lib/aiText';
import type {TRow,Unit} from '../../lib/aiText';
import {getSets} from '../../lib/tplGoals';
import {runPageSet} from '../../lib/tplSetAdd';
import {toast} from '../../lib/toast';

/** отправленное задание хранится в браузере: на телефоне вкладка может перезагрузиться, пока ты в чате ИИ */
interface Job{pid:string;brief:string;rows:TRow[];units:Unit[]}
const KEY='igp.brief';
let mem:Job|null=null;
const load=():Job|null=>{try{const v=JSON.parse(localStorage.getItem(KEY)??'null') as Job|null;if(v?.pid&&v.rows&&v.units)return v}catch{/* память недоступна */}return mem};
const keep=(j:Job|null)=>{mem=j;try{if(j)localStorage.setItem(KEY,JSON.stringify(j));else localStorage.removeItem(KEY)}catch{/* память недоступна */}};
const copy=async(j:Job)=>{try{await navigator.clipboard.writeText(textPrompt(j.rows,j.brief,j.units));toast('Задание скопировано. Вставь его в любой ИИ-чат')}catch{toast('Браузер не дал скопировать. Нажми «Скопировать задание»')}};

export function BriefDialog({onClose}:{onClose:()=>void}){
const projects=useStore(s=>s.data!.projects);
const [job,setJob]=useState(load);
const sets=useMemo(getSets,[]);
const [setId,setSetId]=useState('promo');const [name,setName]=useState('');const [brief,setBrief]=useState('');const [ans,setAns]=useState('');
const pr=job?projects.find(p=>p.id===job.pid):undefined;
const got=useMemo(()=>parseTexts(ans),[ans]);
const off=useMemo(()=>parseDrop(ans),[ans]);
const gone=(job?.units??[]).filter(u=>off.has(u.n));
const drop=new Set(gone.flatMap(u=>u.ids));
const need=(job?.rows??[]).filter(r=>!drop.has(r.blockId));
const have=need.filter(r=>got.has(r.n)).length;

const create=()=>{const set=sets.find(x=>x.id===setId)??sets[0];const st=useStore.getState();const before=st.projectId;
st.addProject(name.trim()||set.label,'landing');
const pid=useStore.getState().projectId;if(!pid||pid===before)return;
runPageSet(set);
const p=useStore.getState().data!.projects.find(x=>x.id===pid)!;
const j={pid,brief:brief.trim(),rows:collectTexts(p),units:dropUnits(p)};
keep(j);setJob(j);setAns('');void copy(j)};
const reset=()=>{keep(null);setJob(null);setAns('')};
const build=()=>{if(!job)return;const st=useStore.getState();if(st.projectId!==job.pid)st.openProject(job.pid);
const n=st.fillTexts(job.rows,got,drop);
if(!n&&!drop.size){toast('Номера не совпали. Скопируй задание и спроси ИИ ещё раз');return}
keep(null);toast('Прототип готов: текстов '+n+(gone.length?', убрано блоков '+drop.size:'')+'. Отменить: Ctrl+Z',undefined,8000);onClose()};

if(job&&pr)return<div className="aid">
<p className="txt">Проект «{pr.name}» создан. Вставь задание в любой ИИ-чат, а его ответ сюда.</p>
<div className="btnrow"><span className="hint aid-n">Текстов в задании: {job.rows.length}</span><button className="btn" onClick={reset}>Начать заново</button><button className="btn" onClick={()=>void copy(job)}><Copy size={16}/>Скопировать задание</button></div>
<textarea className="inp aid-t aid-s" value={ans} onChange={e=>setAns(e.target.value)} placeholder="Вставь сюда ответ ИИ. Если он оборвался, попроси продолжить и вставь остаток ниже"/>
{ans&&<p className="hint aid-n">Текстов: {have} из {need.length}{gone.length?'. Уберём: '+gone.map(u=>u.title).join(', '):''}</p>}
<div className="btnrow"><button className="btn pri" disabled={!have} onClick={build}>{have&&have<need.length?'Собрать с тем, что есть':'Собрать прототип'}</button></div></div>;

return<div className="aid">
<textarea className="inp aid-t aid-s" autoFocus value={brief} onChange={e=>setBrief(e.target.value)} placeholder="О клиенте: ниша, город, что продаёт, цены, преимущества, кому"/>
<select className="inp" style={{height:48,padding:'0 14px'}} value={setId} onChange={e=>setSetId(e.target.value)} aria-label="Шаблон лендинга">{sets.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select>
<p className="hint aid-n">{sets.find(x=>x.id===setId)?.hint}</p>
<input className="inp" value={name} onChange={e=>setName(e.target.value)} placeholder="Название проекта (можно не заполнять)"/>
<div className="btnrow"><button className="btn pri" disabled={!brief.trim()} onClick={create}><Copy size={16}/>Создать и скопировать задание</button></div></div>}

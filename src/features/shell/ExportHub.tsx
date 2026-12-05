import {useEffect,useState} from 'react';
import {FileText,Sparkles,Eye,Mail,ListChecks,ClipboardList,Braces,Copy,Package} from 'lucide-react';
import type {Project} from '../../store';
import {buildAiBrief} from '../../lib/aiBrief';
import {clientHtml} from '../../lib/clientSummary';
import {loadSnaps,ofProject,fmtAt} from '../../lib/snaps';import type {Snap} from '../../lib/snaps';
import {download,specJson} from '../../lib/export';
import {toast} from '../../lib/toast';
const slug=(s:string)=>s.trim().replace(/[^\p{L}\p{N}]+/gu,'_').replace(/^_|_$/g,'')||'project';
type Mode='client'|'ai';
interface A{i:JSX.Element;t:string;d:string;run:()=>void}
/** единая кнопка экспорта (1.93): два режима, «Заказчику» и «ИИ-бриф» */
export function ExportHub({pr,typeName,go,html}:{pr:Project;typeName:string;go:(m:string)=>void;html:()=>void}){
const [mode,setMode]=useState<Mode>(()=>{try{return localStorage.getItem('igp.xmode')==='ai'?'ai':'client'}catch{return'client'}});
const [snaps,setSnaps]=useState<Snap[]>([]);const [cmp,setCmp]=useState('');const [ver,setVer]=useState('1.0');
useEffect(()=>{let on=true;loadSnaps().then(a=>{if(on)setSnaps(ofProject(a,pr.id))}).catch(()=>{});return()=>{on=false}},[pr.id]);
useEffect(()=>{try{localStorage.setItem('igp.xmode',mode)}catch{/* ok */}},[mode]);
const sn=snaps.find(s=>s.id===cmp);
const summary=()=>{download(slug(pr.name)+'_svodka.html',clientHtml(pr,{ver:ver.trim()||'1.0',old:sn?{name:sn.name,p:sn.p}:undefined}),'text/html');toast('Сводка скачана. Её можно открыть и отправить заказчику')};
const brief=()=>{const b=buildAiBrief(pr,typeName);download('ai-brief.md',b.md,'text/markdown');setTimeout(()=>download('ai-brief.json',b.json,'application/json'),300);toast('Скачаны ai-brief.md и ai-brief.json')};
const copy=()=>{const b=buildAiBrief(pr,typeName);navigator.clipboard.writeText(b.md).then(()=>toast('ИИ-бриф скопирован'),()=>toast('Не получилось скопировать. Скачай файл'))};
const pack=()=>{const b=buildAiBrief(pr,typeName);download('ai-brief.md',b.md,'text/markdown');setTimeout(()=>download('ai-brief.json',b.json,'application/json'),300);setTimeout(()=>download('spec.json',specJson(pr,typeName),'application/json'),600);setTimeout(()=>download('project.json',JSON.stringify(pr,null,2),'application/json'),900);toast('Пакет для нейросети: 4 файла')};
const L:Record<Mode,A[]>={
client:[
{i:<FileText size={20}/>,t:'PDF-отчёт',d:'Обложка, оглавление, макеты блоков, комментарии, подпись согласования',run:()=>go('pdf')},
{i:<ClipboardList size={20}/>,t:'Сводка для согласования (HTML)',d:'Статусы блоков, открытые вопросы, схема сайта'+(sn?', изменения с версии «'+sn.name+'»':''),run:summary},
{i:<Eye size={20}/>,t:'Интерактив (HTML)',d:'Кликабельный прототип одним файлом',run:html},
{i:<Mail size={20}/>,t:'Письмо заказчику',d:'Готовый текст со ссылкой и вопросами',run:()=>go('letter')},
{i:<ListChecks size={20}/>,t:'Проверка перед отправкой',d:'Пустые тексты, битые ссылки, формы',run:()=>go('check')}],
ai:[
{i:<Package size={20}/>,t:'Пакет для нейросети (4 файла)',d:'ai-brief.md, ai-brief.json, spec.json, project.json',run:pack},
{i:<Braces size={20}/>,t:'ИИ-бриф: MD + JSON',d:'Токены, слоты контента, поведение, чек-лист',run:brief},
{i:<Copy size={20}/>,t:'Скопировать ИИ-бриф',d:'Markdown в буфер обмена, вставь в чат нейросети',run:copy},
{i:<Sparkles size={20}/>,t:'Промпт под сервис',d:'Claude, v0, Lovable, Cursor: готовый текст запроса',run:()=>go('ai')}]};
return<div>
<div className="seg hug" role="tablist" style={{marginBottom:10}}>{([['client','Заказчику'],['ai','ИИ-бриф']] as const).map(([k,l])=><button key={k} role="tab" aria-selected={mode===k} className={mode===k?'on':''} onClick={()=>setMode(k)}>{l}</button>)}</div>
{mode==='client'&&<div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',margin:'0 0 10px'}}>
<label className="rp-l" style={{margin:0}}>Версия</label><input className="inp" style={{width:80}} maxLength={12} value={ver} onChange={e=>setVer(e.target.value)}/>
<label className="rp-l" style={{margin:0}}>Сравнить с</label><select className="inp" style={{width:'auto',maxWidth:220}} value={cmp} onChange={e=>setCmp(e.target.value)}><option value="">без сравнения</option>{snaps.map(s=><option key={s.id} value={s.id}>{s.name} · {fmtAt(s.at)}</option>)}</select></div>}
<div className="addm">{L[mode].map(a=><button key={a.t} type="button" className="am" onClick={a.run}><span className="amic">{a.i}</span><b>{a.t}</b><small>{a.d}</small></button>)}</div>
<p style={{margin:'12px 0 0'}}><button type="button" className="btn" onClick={()=>go('share-old')}>Все способы (ТЗ, проверка, старый список)</button></p>
</div>}

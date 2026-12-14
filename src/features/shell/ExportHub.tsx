import {useEffect,useRef,useState} from 'react';
import {FileText,Sparkles,Eye,Mail,ListChecks,ClipboardList,Braces,Copy,Package} from 'lucide-react';
import type {Project} from '../../store';
import {buildAiBrief} from '../../lib/aiBrief';
import {clientHtml} from '../../lib/clientSummary';
import {loadSnaps,ofProject,fmtAt} from '../../lib/snaps';import type {Snap} from '../../lib/snaps';
import {download,specJson} from '../../lib/export';
import {toast} from '../../lib/toast';import {liveReport} from '../../lib/liveReport';import {parseFeedback} from '../../lib/feedback';import {useStore} from '../../store';import {pagePng,stitchPng} from '../../lib/png';import {buildHtml} from '../../lib/share';import type {Dev} from '../../store';
const slug=(s:string)=>s.trim().replace(/[^\p{L}\p{N}]+/gu,'_').replace(/^_|_$/g,'')||'project';
type Mode='client'|'ai';
interface A{i:JSX.Element;t:string;d:string;run:()=>void}
/** единая кнопка экспорта (1.93): два режима, «Заказчику» и «ИИ-бриф» */
export function ExportHub({pr,typeName,go}:{pr:Project;typeName:string;go:(m:string)=>void;html?:()=>void}){
const [mode,setMode]=useState<Mode>(()=>{try{return localStorage.getItem('igp.xmode')==='ai'?'ai':'client'}catch{return'client'}});
const [snaps,setSnaps]=useState<Snap[]>([]);const [cmp,setCmp]=useState('');const [ver,setVer]=useState('1.0');const [rpw,setRpw]=useState('');
useEffect(()=>{let on=true;loadSnaps().then(a=>{if(on)setSnaps(ofProject(a,pr.id))}).catch(()=>{});return()=>{on=false}},[pr.id]);
useEffect(()=>{try{localStorage.setItem('igp.xmode',mode)}catch{/* ok */}},[mode]);
const [ho,setHo]=useState(false);const [pg,setPg]=useState<string[]>(()=>pr.sheets.filter(s=>s.kind!=='popup').map(s=>s.id));const [hd,setHd]=useState<Dev>('desktop');const [wm,setWm]=useState('');const [fr,setFr]=useState(false);const [pw,setPw]=useState('');const [ph,setPh]=useState('');
const sn=snaps.find(s=>s.id===cmp);
const pages=pr.sheets.filter(s=>s.kind!=='popup');
const tgp=(id:string)=>setPg(a=>a.includes(id)?a.filter(x=>x!==id):[...a,id]);
const hoRef=useRef<HTMLDivElement>(null);
const openHo=()=>{setHo(h=>{const n=!h;if(n)setTimeout(()=>hoRef.current?.scrollIntoView({behavior:'smooth',block:'nearest'}),60);return n})};
/** HTML для нейросети: все страницы, desktop, без пароля и водяного знака; данные лежат в <script id="d"> */
const dlAiHtml=()=>{try{download(slug(pr.name)+'_interactive.html',buildHtml(pr,'proto',{dev:'desktop',ai:true}),'text/html');toast('Интерактив скачан. Данные прототипа внутри, в script#d и полный проект в script#ig-project. Отдай файл нейросети вместе с промптом')}catch(e){toast('Не получилось собрать HTML: '+(e as Error).message)}};
const dlHtml=()=>{if(!pg.length){toast('Выбери хотя бы одну страницу');return}try{const sub={...pr,sheets:pr.sheets.filter(s=>s.kind==='popup'||pg.includes(s.id))};download(slug(pr.name)+'.html',buildHtml(sub,'proto',{dev:hd,wm,fr,pw:pw.trim()||undefined,ph}),'text/html');toast('Интерактив скачан. Ссылки на невыбранные страницы в нём отключены'+(pw.trim()?'. Пароль — мягкая защита, не шифрование':''));setHo(false)}catch(e){toast('Не получилось собрать HTML: '+(e as Error).message)}};
const [ps,setPs]=useState<'pages'|'blocks'|'one'>('pages');
const saveBlob=(b:Blob,name:string)=>{const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),4000)};
const dlPng=async()=>{if(!pg.length){toast('Выбери хотя бы одну страницу');return}toast('Готовлю PNG…');try{const base=slug(pr.name);let n=0;const all:Blob[]=[];
for(const id of pg){const sh=pr.sheets.find(x=>x.id===id);if(!sh)continue;const sn=slug(sh.name||id);
if(ps==='blocks'){const bs=sh.blocks.filter(b=>!b.dv||b.dv.indexOf(hd)>=0);let i=0;for(const b of bs){i++;saveBlob(await pagePng(pr,id,hd,2,b.id),base+'_'+sn+'_'+String(i).padStart(2,'0')+'_'+slug(b.title||b.id)+'_'+hd+'.png');n++;await new Promise(r=>setTimeout(r,300))}}
else{const b=await pagePng(pr,id,hd,ps==='one'?1:2);if(ps==='one')all.push(b);else{saveBlob(b,base+'_'+sn+'_'+hd+'.png');n++;await new Promise(r=>setTimeout(r,300))}}}
if(ps==='one'){if(!all.length)throw new Error('Нет страниц');saveBlob(await stitchPng(all),base+'_all_'+hd+'.png');n=1}
toast('PNG скачаны: '+n)}catch(e){toast('PNG не получился: '+(e as Error).message)}};
const live=()=>{download(slug(pr.name)+'_report.html',liveReport(pr,{ver:ver.trim()||'1.0',old:sn?{name:sn.name,p:sn.p}:undefined,pw:rpw.trim()||undefined}),'text/html');toast('Отчёт скачан. Отправь файл заказчику')};
const fbIn=()=>{const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=()=>{i.files?.[0]?.text().then(t=>{const f=parseFeedback(t);if(f.pid!==pr.id){toast('Этот отзыв от другого проекта');return}useStore.getState().cmImport(pr.id,f.by,f.items);toast('Отзывы добавлены в комментарии: '+f.items.length)}).catch(()=>toast('Не получилось прочитать feedback.json'))};i.click()};
const summary=()=>{download(slug(pr.name)+'_svodka.html',clientHtml(pr,{ver:ver.trim()||'1.0',old:sn?{name:sn.name,p:sn.p}:undefined}),'text/html');toast('Сводка скачана. Её можно открыть и отправить заказчику')};
const brief=()=>{const b=buildAiBrief(pr,typeName);download('ai-brief.md',b.md,'text/markdown');setTimeout(()=>download('ai-brief.json',b.json,'application/json'),300);toast('Скачаны ai-brief.md и ai-brief.json')};
const copy=()=>{const b=buildAiBrief(pr,typeName);navigator.clipboard.writeText(b.md).then(()=>toast('ИИ-бриф скопирован'),()=>toast('Не получилось скопировать. Скачай файл'))};
const pack=()=>{const b=buildAiBrief(pr,typeName);download('ai-brief.md',b.md,'text/markdown');setTimeout(()=>download('ai-brief.json',b.json,'application/json'),300);setTimeout(()=>download('spec.json',specJson(pr,typeName),'application/json'),600);setTimeout(()=>download('project.json',JSON.stringify(pr,null,2),'application/json'),900);toast('Пакет для нейросети: 4 файла')};
const L:Record<Mode,A[]>={
client:[
{i:<FileText size={20}/>,t:'PDF-отчёт',d:'Обложка, оглавление, макеты блоков, комментарии, подпись согласования',run:()=>go('pdf')},
{i:<Eye size={20}/>,t:'Интерактивный отчёт заказчику (HTML)',d:'Три устройства, варианты, презентация, утверждение блоков',run:live},
 {i:<Mail size={20}/>,t:'Загрузить отзыв заказчика',d:'feedback.json из отчёта станет комментариями к блокам',run:fbIn},
{i:<ClipboardList size={20}/>,t:'Сводка для согласования (HTML)',d:'Статусы блоков, открытые вопросы, схема сайта'+(sn?', изменения с версии «'+sn.name+'»':''),run:summary},
{i:<Eye size={20}/>,t:'Интерактив (HTML)',d:'Один файл: страницы, попапы, формы, квиз, расчёт и комментарии заказчика',run:openHo},
{i:<Mail size={20}/>,t:'Письмо заказчику',d:'Готовый текст со ссылкой и вопросами',run:()=>go('letter')},
{i:<ListChecks size={20}/>,t:'Проверка перед отправкой',d:'Пустые тексты, битые ссылки, формы',run:()=>go('check')}],
ai:[
{i:<Eye size={20}/>,t:'Интерактив для нейросети (HTML)',d:'Один файл со всеми страницами и данными внутри (script#d). Отдай его вместе с промптом',run:dlAiHtml},
{i:<Package size={20}/>,t:'Пакет для нейросети (4 файла)',d:'ai-brief.md, ai-brief.json, spec.json, project.json',run:pack},
{i:<Braces size={20}/>,t:'ИИ-бриф: MD + JSON',d:'Токены, слоты контента, поведение, чек-лист',run:brief},
{i:<Copy size={20}/>,t:'Скопировать ИИ-бриф',d:'Markdown в буфер обмена, вставь в чат нейросети',run:copy},
{i:<Sparkles size={20}/>,t:'Промпт под сервис',d:'Claude, v0, Lovable, Cursor: готовый текст запроса',run:()=>go('ai')}]};
return<div>
<div className="seg hug" role="tablist" style={{marginBottom:10}}>{([['client','Заказчику'],['ai','ИИ-бриф']] as const).map(([k,l])=><button key={k} role="tab" aria-selected={mode===k} className={mode===k?'on':''} onClick={()=>setMode(k)}>{l}</button>)}</div>
{mode==='client'&&<div className="xrow" style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',margin:'0 0 10px'}}>
<label className="rp-l" style={{margin:0}}>Версия</label><input className="inp" style={{width:80}} maxLength={12} value={ver} onChange={e=>setVer(e.target.value)}/>
<label className="rp-l" style={{margin:0}}>Сравнить с</label><select className="inp" style={{width:'auto',maxWidth:220}} value={cmp} onChange={e=>setCmp(e.target.value)}><option value="">без сравнения</option>{snaps.map(s=><option key={s.id} value={s.id}>{s.name} · {fmtAt(s.at)}</option>)}</select>
<label className="rp-l" style={{margin:0}} htmlFor="rpw">Пароль отчёта</label><input id="rpw" className="inp" style={{width:150}} maxLength={40} value={rpw} placeholder="необязательно" title="Мягкая защита интерактивного отчёта: файл не шифруется" onChange={e=>setRpw(e.target.value)}/></div>}
<div className="addm">{L[mode].map(a=><button key={a.t} type="button" className="am" onClick={a.run}><span className="amic">{a.i}</span><b>{a.t}</b><small>{a.d}</small></button>)}</div>
{ho&&mode==='client'&&<div ref={hoRef} className="rp-sh" style={{maxHeight:'none',margin:'10px 0 0',padding:12}}>
<b>Интерактив для заказчика</b>
<label className="rp-l">Страницы в файле (попапы добавляются сами)</label>
<div style={{display:'flex',flexWrap:'wrap',gap:'4px 16px'}}>{pages.map(s=><label key={s.id} className="rp-c"><input type="checkbox" checked={pg.includes(s.id)} onChange={()=>tgp(s.id)}/><span>{s.name}</span></label>)}</div>
<label className="rp-l">Открывается на устройстве</label><div className="seg hug">{(['desktop','tablet','mobile'] as const).map(k=><button key={k} className={hd===k?'on':''} onClick={()=>setHd(k)}>{k==='desktop'?'Desktop':k==='tablet'?'Tablet':'Mobile'}</button>)}</div>
<label className="rp-l">PNG: что скачать</label><div className="seg hug">{([['pages','Страницы'],['blocks','По блокам'],['one','Всё одним файлом']] as const).map(([k,l])=><button key={k} className={ps===k?'on':''} onClick={()=>setPs(k)}>{l}</button>)}</div>
<label className="rp-c" style={{margin:'8px 0'}}><input type="checkbox" checked={fr} onChange={e=>setFr(e.target.checked)}/><span>Рамка устройства (телефон, планшет, окно браузера)</span></label>
<label className="rp-l" htmlFor="xpw">Пароль на открытие (необязательно)</label><input id="xpw" className="inp" maxLength={40} value={pw} placeholder="Например: demo2026" onChange={e=>setPw(e.target.value)}/>
{pw.trim()&&<><label className="rp-l" htmlFor="xph">Подсказка к паролю (её увидит заказчик)</label><input id="xph" className="inp" maxLength={80} value={ph} placeholder="Например: год проекта и слово demo" onChange={e=>setPh(e.target.value)}/><p className="txt" style={{margin:'4px 0 0',fontSize:12}}>Это мягкая защита от случайного просмотра: файл не шифруется. Для секретных данных не подходит.</p></>}
<label className="rp-l">Водяной знак (необязательно)</label><input className="inp" maxLength={30} value={wm} placeholder="Например: ЧЕРНОВИК" onChange={e=>setWm(e.target.value)}/>
<p className="txt" style={{margin:'8px 0',fontSize:12}}>Заказчик смотрит, переключает страницы и размеры, нажимает кнопки. Кнопка «Комментировать» ставит точки; в списке «Скопировать все», Telegram, WhatsApp и файл для автора (загружается в Комментариях).</p>
<button type="button" className="btn pri" onClick={dlHtml}>Скачать HTML</button> <button type="button" className="btn" onClick={dlPng}>Скачать PNG</button> <button type="button" className="btn" onClick={()=>setHo(false)}>Отмена</button></div>}
<p style={{margin:'12px 0 0'}}><button type="button" className="btn" onClick={()=>go('share-old')}>Все способы (ТЗ, проверка, старый список)</button></p>
</div>}

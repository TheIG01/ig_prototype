import {useEffect,useState} from 'react';
import {Camera,RotateCcw,Trash2,GitCompare} from 'lucide-react';import {diffProject} from '../../lib/clientSummary';
import {useStore} from '../../store';
import type {Project} from '../../store';
import {loadSnaps,addSnap,delSnap,ofProject,fmtAt} from '../../lib/snaps';
import type {Snap} from '../../lib/snaps';
import {toast} from '../../lib/toast';import {pagePng} from '../../lib/png';import type {Dev} from '../../lib/dev';
const stamp=()=>new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
export function SnapDialog({pr,onClose}:{pr:Project;onClose:()=>void}){
const [all,setAll]=useState<Snap[]|null>(null);const [name,setName]=useState('');const [busy,setBusy]=useState(false);const [ask,setAsk]=useState<string|null>(null);const [cmpId,setCmpId]=useState<string|null>(null);const [vs,setVs]=useState<{a:string;b:string}|null>(null);const [vsB,setVsB]=useState(false);const [vsMode,setVsMode]=useState<'side'|'wipe'>('side');const [vsPos,setVsPos]=useState(50);const [vsSh,setVsSh]=useState('');const [vsDv,setVsDv]=useState<Dev>('desktop');
useEffect(()=>{setVs(null)},[cmpId,vsSh,vsDv]);useEffect(()=>()=>{setVs(v=>{if(v){URL.revokeObjectURL(v.a);URL.revokeObjectURL(v.b)}return null})},[]);
useEffect(()=>{void loadSnaps().then(setAll).catch(()=>setAll([]))},[]);
const list=all?ofProject(all,pr.id):[];
const fail=(e:unknown)=>toast((e as Error)?.message==='quota'?'Нет места в браузере. Удали старые снимки или скачай копию':'Снимок не сохранился: попробуй ещё раз');
const make=async()=>{setBusy(true);try{setAll(await addSnap(pr,name||'Версия от '+stamp()));setName('');toast('Версия зафиксирована')}catch(e){fail(e)}finally{setBusy(false)}};
const back=async(s:Snap)=>{setBusy(true);try{await addSnap(pr,'Перед возвратом к «'+s.name+'»').then(setAll);useStore.getState().replaceProject(s.p);setAsk(null);toast('Вернул версию «'+s.name+'». Текущее состояние сохранено как снимок');onClose()}catch(e){fail(e)}finally{setBusy(false)}};
const del=async(s:Snap)=>{try{setAll(await delSnap(s.id))}catch(e){fail(e)}};
return<div className="snd">
<p className="txt">Зафиксируй версию перед правками заказчика. Потом можно вернуться к ней одним нажатием. Снимки лежат в браузере, на этом устройстве, и закрыты тем же ПИНом. Хранится до 15 последних на проект.</p>
<div className="snd-new"><input className="inp" value={name} placeholder={'Название, например «До правок заказчика»'} maxLength={60} onChange={e=>setName(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!busy)void make()}}/><button className="btn pri" disabled={busy||!all} onClick={()=>void make()}><Camera size={16}/>Зафиксировать</button></div>
<div className="snd-list">{all===null?<p className="hint">Загрузка…</p>:!list.length?<p className="hint">Снимков пока нет</p>:list.map(s=><div key={s.id} className="snd-row"><div className="snd-i"><b>{s.name}</b><span>{fmtAt(s.at)} · листов {s.sheets} · блоков {s.blocks}</span></div>
{ask===s.id?<><button className="btn pri" disabled={busy} onClick={()=>void back(s)}>Вернуть</button><button className="btn" onClick={()=>setAsk(null)}>Отмена</button></>:<><button className="btn ic" onClick={()=>setCmpId(c=>c===s.id?null:s.id)} title="Сравнить с текущим состоянием: было → стало" aria-label="Сравнить"><GitCompare size={16}/></button><button className="btn" onClick={()=>setAsk(s.id)} title="Вернуть проект к этой версии"><RotateCcw size={16}/>Вернуть</button><button className="btn ic" onClick={()=>void del(s)} title="Удалить снимок" aria-label="Удалить снимок"><Trash2 size={16}/></button></>}</div>)}</div>
{(()=>{const s=list.find(x=>x.id===cmpId);if(!s)return null;const d=diffProject(pr,s.p);const T:[keyof typeof d,string][]=[['added','Добавлено'],['changed','Изменено'],['removed','Удалено']];const n=d.added.length+d.changed.length+d.removed.length;
const common=pr.sheets.filter(x=>s.p.sheets.some(y=>y.id===x.id));const sid=common.some(x=>x.id===vsSh)?vsSh:common[0]?.id||'';
const show=async()=>{if(!sid)return;setVsB(true);try{const [a,b]=await Promise.all([pagePng(s.p,sid,vsDv,0.5),pagePng(pr,sid,vsDv,0.5)]);setVs({a:URL.createObjectURL(a),b:URL.createObjectURL(b)})}catch(e){toast('Картинка не получилась: '+(e as Error).message)}finally{setVsB(false)}};
return<div className="hint" style={{margin:'8px 0'}}><b>Было («{s.name}») → стало (сейчас)</b>{!n?<p style={{margin:'4px 0 0'}}>Отличий нет.</p>:T.map(([k,t])=>d[k].length?<div key={k} style={{marginTop:6}}><b>{t}: {d[k].length}</b><ul style={{margin:'2px 0 0',paddingLeft:18}}>{d[k].slice(0,40).map((x,i)=><li key={i}>{x}</li>)}{d[k].length>40&&<li>…и ещё {d[k].length-40}</li>}</ul></div>:null)}{!!common.length&&<div className="snd-vs" style={{margin:'10px 0 0'}}>
<div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}><b>Визуально</b>
<select className="inp" style={{width:'auto',maxWidth:200}} aria-label="Страница для сравнения" value={sid} onChange={e=>setVsSh(e.target.value)}>{common.map(x=><option key={x.id} value={x.id}>{x.name||x.id}</option>)}</select>
<div className="seg hug" role="group" aria-label="Устройство">{(['desktop','tablet','mobile'] as const).map(k=><button key={k} type="button" className={vsDv===k?'on':''} onClick={()=>setVsDv(k)}>{k==='desktop'?'ПК':k==='tablet'?'Планшет':'Мобилка'}</button>)}</div>
<button type="button" className="btn" disabled={vsB} onClick={()=>void show()}>{vsB?'Рисую…':vs?'Обновить':'Показать картинкой'}</button></div>
{vs&&<><div className="seg hug" role="group" aria-label="Режим" style={{margin:'8px 0'}}>{([['side','Рядом'],['wipe','Шторка']] as const).map(([k,l])=><button key={k} type="button" className={vsMode===k?'on':''} onClick={()=>setVsMode(k)}>{l}</button>)}</div>
{vsMode==='side'?<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,alignItems:'start'}}>{([['Было',vs.a],['Стало',vs.b]] as const).map(([l,u])=><figure key={l} style={{margin:0}}><figcaption style={{fontSize:12,fontWeight:600,marginBottom:4}}>{l}</figcaption><div style={{maxHeight:420,overflow:'auto',border:'1px solid #CBD5E1',borderRadius:8}}><img src={u} alt={l+': '+(sid)} style={{display:'block',width:'100%'}}/></div></figure>)}</div>
:<div><div style={{position:'relative',maxHeight:420,overflow:'auto',border:'1px solid #CBD5E1',borderRadius:8}}><img src={vs.b} alt="Стало" style={{display:'block',width:'100%'}}/><img src={vs.a} alt="Было" style={{position:'absolute',left:0,top:0,width:'100%',clipPath:'inset(0 '+(100-vsPos)+'% 0 0)'}}/><div aria-hidden style={{position:'absolute',top:0,bottom:0,left:vsPos+'%',width:2,background:'#2F6BFF',pointerEvents:'none'}}/></div>
<label style={{display:'flex',gap:8,alignItems:'center',fontSize:12,marginTop:6}}>Было<input type="range" min={0} max={100} value={vsPos} onChange={e=>setVsPos(+e.target.value)} style={{flex:1}} aria-label="Граница между было и стало"/>Стало</label></div>}
<p style={{margin:'6px 0 0',fontSize:12}}>Слева «было» (снимок), справа «стало» (текущий проект). Шрифты Google в картинке заменяются системными.</p></>}</div>}
<p style={{margin:'6px 0 0',fontSize:12}}>Сравниваются блоки по названию, тексту, фону, отступам, высоте, элементам и квизу.</p></div>})()}
{ask&&<p className="hint">Сейчас проект станет таким, каким был в снимке. Текущее состояние я сохраню как новый снимок, так что вернуться обратно можно.</p>}
<div className="btnrow"><button className="btn" onClick={onClose}>Закрыть</button></div></div>}

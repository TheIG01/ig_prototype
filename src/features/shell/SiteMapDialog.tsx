import {useMemo,useRef,useState} from 'react';
import {AppWindow,FileText,TriangleAlert,ZoomIn,ZoomOut,Maximize2,ListChecks} from 'lucide-react';
import {useStore} from '../../store';
import type {Project} from '../../store';
import {buildMap} from '../../lib/sitemap';import type {MapWarn,SiteMap} from '../../lib/sitemap';import {mkLink} from '../../lib/rich';import {toast} from '../../lib/toast';
const CW=190,CH=54,GX=90,GY=24,PAD=16;
type P={x:number;y:number};
/** окно «Карта сайта»: узлы можно двигать, поле панорамировать и масштабировать; стрелки подписаны кнопкой, с которой идёт переход */
export function SiteMapDialog({pr,onClose}:{pr:Project;onClose:()=>void}){
const m=useMemo(()=>buildMap(pr),[pr]);
const [mv,setMv]=useState<Record<string,P>>({});const [vw,setVw]=useState({x:0,y:0,k:1});const drag=useRef<{id?:string;sx:number;sy:number;ox:number;oy:number;moved:boolean}|null>(null);
const pos=new Map<string,P>();const rows:number[]=[];
for(const n of m.nodes){const r=rows[n.depth]??0;rows[n.depth]=r+1;pos.set(n.id,mv[n.id]??{x:PAD+n.depth*(CW+GX),y:PAD+r*(CH+GY)})}
const go=(id:string)=>{useStore.getState().setSheet(id);onClose()};
const path=(a:P,b:P)=>{const fwd=b.x>a.x+CW/2;const x1=fwd?a.x+CW:a.x,y1=a.y+CH/2,x2=fwd?b.x:b.x+CW,y2=b.y+CH/2;
if(Math.abs(b.x-a.x)<CW/2){const o=40;return {d:`M${a.x+CW},${y1} C${a.x+CW+o},${y1} ${b.x+CW+o},${y2} ${b.x+CW},${y2}`,mx:Math.max(a.x,b.x)+CW+o*.75,my:(y1+y2)/2}}
const dx=Math.max(36,Math.abs(x2-x1)/2)*(fwd?1:-1);return {d:`M${x1},${y1} C${x1+dx},${y1} ${x2-dx},${y2} ${x2},${y2}`,mx:(x1+x2)/2,my:(y1+y2)/2}};
const down=(e:React.PointerEvent,id?:string)=>{if(e.button!==0)return;const o=id?pos.get(id) as P:vw;drag.current={id,sx:e.clientX,sy:e.clientY,ox:o.x,oy:o.y,moved:false};(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)};
const move=(e:React.PointerEvent)=>{const d=drag.current;if(!d)return;const dx=e.clientX-d.sx,dy=e.clientY-d.sy;if(!d.moved&&Math.abs(dx)+Math.abs(dy)<4)return;d.moved=true;
if(d.id){const id=d.id;setMv(v=>({...v,[id]:{x:d.ox+dx/vw.k,y:d.oy+dy/vw.k}}))}else setVw(v=>({...v,x:d.ox+dx,y:d.oy+dy}))};
const up=(e:React.PointerEvent,id?:string)=>{const d=drag.current;drag.current=null;try{(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)}catch{/* нет захвата */}if(id&&d&&!d.moved)go(id)};
const zoom=(f:number)=>setVw(v=>({...v,k:Math.max(.4,Math.min(2,+(v.k*f).toFixed(2)))}));
const all=[...pos.values()];const W=Math.max(400,...all.map(p=>p.x+CW+PAD+80)),H=Math.max(200,...all.map(p=>p.y+CH+PAD));
const fit=()=>{setMv({});setVw({x:0,y:0,k:1})};
const withQ=m.nodes.filter(n=>n.quiz>0);
return<div className="smp">
<p className="txt">Схема собирается сама из ссылок кнопок и текстов. Узлы можно двигать, поле тянуть, колесо мыши масштабирует. Нажми на лист, чтобы открыть его.</p>
{!m.edges.length&&<p className="hint">Пока ни одной ссылки между листами. Задай кнопке ссылку «Страница или попап» в панели элемента</p>}
<div className="btnrow"><button className="btn ic" title="Увеличить" onClick={()=>zoom(1.2)}><ZoomIn size={14}/></button><button className="btn ic" title="Уменьшить" onClick={()=>zoom(1/1.2)}><ZoomOut size={14}/></button><button className="btn ic" title="Вернуть вид и расположение" onClick={fit}><Maximize2 size={14}/></button><span className="hint">{Math.round(vw.k*100)}%</span>
<span className="hint" style={{marginLeft:'auto'}}>Цвета: серый обычная, красная недоступна, оранжевая без исходящих ссылок</span></div>
<div className="smp-sc" style={{overflow:'hidden',height:380,position:'relative',touchAction:'none',cursor:drag.current&&!drag.current.id?'grabbing':'grab'}} onPointerDown={e=>{if(e.target===e.currentTarget||(e.target as HTMLElement).closest('svg'))down(e)}} onPointerMove={move} onPointerUp={e=>up(e)} onWheel={e=>zoom(e.deltaY<0?1.1:1/1.1)}>
<div className="smp-cv" style={{width:W,height:H,transform:`translate(${vw.x}px,${vw.y}px) scale(${vw.k})`,transformOrigin:'0 0'}}>
<svg width={W} height={H} className="smp-svg" aria-hidden="true"><defs><marker id="smpA" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" className="smp-ah"/></marker></defs>
{m.edges.map(e=>{const a=pos.get(e.from),b=pos.get(e.to);if(!a||!b||e.from===e.to)return null;const g=path(a,b);const lb=(e.via[0]||'').split(' · ')[0].replace(/[«»]/g,'');return<g key={e.from+e.to}><path d={g.d} className={'smp-e'+(b.x<=a.x?' back':'')} markerEnd="url(#smpA)"><title>{e.via.slice(0,8).join('\n')}</title></path>
<text x={g.mx} y={g.my-4} textAnchor="middle" fontSize="11" fill="currentColor" opacity=".75" style={{paintOrder:'stroke',stroke:'var(--bg,#fff)',strokeWidth:3}}>{lb.length>22?lb.slice(0,21)+'…':lb}{e.via.length>1?' +'+(e.via.length-1):''}</text></g>})}</svg>
{m.nodes.map(n=>{const p=pos.get(n.id) as P;const noOut=n.reach&&!n.popup&&n.out===0&&m.nodes.length>1;return<button key={n.id} className={'smp-n'+(n.popup?' pop':'')+(n.reach?'':' bad')} style={{left:p.x,top:p.y,width:CW,height:CH,cursor:'move',...(noOut?{borderColor:'#f5a524'}:null)}} onPointerDown={e=>{e.stopPropagation();down(e,n.id)}} onPointerMove={move} onPointerUp={e=>up(e,n.id)} title={n.name+(n.quiz?' · квизов: '+n.quiz:'')}>
{n.popup?<AppWindow size={14}/>:<FileText size={14}/>}<b>{n.name}</b><small><span title="Блоков">▦ {n.blocks}</span>{n.vars>0&&<span title="Вариантов блоков на листе (кроме основных)">⇄ {n.vars}</span>}<span title="Входящих ссылок">↓ {n.inn}</span><span title="Исходящих ссылок">↑ {n.out}</span>{n.quiz>0&&<span title="Квизов на листе"><ListChecks size={11}/> {n.quiz}</span>}</small>{!n.reach&&<span className="smp-badge">Недоступна</span>}</button>})}
</div></div>
{!!withQ.length&&<p className="hint">Квиз есть на листах: {withQ.map(n=>'«'+n.name+'»').join(', ')}. Его внутренние переходы и проверку логики смотри в окне квиза, вкладка «Проверка»</p>}
{!!m.warns.length&&<div className="smp-w"><h4><TriangleAlert size={14}/>Что поправить</h4>{m.warns.map((w,i)=><div key={i}><button className={'smp-wr '+w.kind} onClick={()=>go(w.sheetId)}>{w.text}<small style={{display:'block',opacity:.7}}>Нажми, чтобы перейти на лист</small></button><Fix w={w} m={m} pr={pr}/></div>)}</div>}
{!m.warns.length&&<p className="hint">Висячих страниц и битых ссылок нет</p>}
<div className="btnrow"><button className="btn pri" onClick={onClose}>Закрыть</button></div></div>}

/** «Исправить»: привязать ссылку на страницу (битая ссылка, кнопка без ссылки) или привязать кнопку к недоступной странице */
function Fix({w,m,pr}:{w:MapWarn;m:SiteMap;pr:Project}){
const [t,setT]=useState('');const [c,setC]=useState('');const [r,setR]=useState<Record<number,string>>({});
const fl=useStore.getState().fixLink;
const tg=(v:string,on:(x:string)=>void)=><select className="inp" aria-label="Куда вести" value={v} onChange={e=>on(e.target.value)}><option value="">Куда вести…</option>{pr.sheets.filter(x=>x.id!==w.sheetId).map(x=><option key={x.id} value={x.id}>{x.kind==='popup'?'Попап':'Страница'}: {x.name}</option>)}</select>;
const row={display:'flex',gap:6,alignItems:'center',margin:'4px 0'} as const;
if(w.kind==='broken'&&w.fx){const f=w.fx;return<div style={row}>{tg(t,setT)}<button className="btn pri" disabled={!t} onClick={()=>{fl(f.bid,f.eid,mkLink('sheet',t));toast('Ссылка исправлена')}}>Исправить</button></div>}
if(w.kind==='empty'&&w.fxs?.length)return<>{w.fxs.map((f,i)=><div key={f.eid} style={row}><small style={{minWidth:90}}>«{f.label}»</small>{tg(r[i]??'',v=>setR(o=>({...o,[i]:v})))}<button className="btn pri" disabled={!r[i]} onClick={()=>{fl(f.bid,f.eid,mkLink('sheet',r[i]));toast('Ссылка привязана')}}>Привязать</button></div>)}</>;
if(w.kind==='orphan'&&m.empties.length)return<div style={row}><select className="inp" aria-label="Какая кнопка" value={c} onChange={e=>setC(e.target.value)}><option value="">Привязать кнопку…</option>{m.empties.filter(x=>x.sid!==w.sheetId).map(x=><option key={x.eid} value={x.bid+'|'+x.eid}>{x.sname} · «{x.label}»</option>)}</select><button className="btn pri" disabled={!c} onClick={()=>{const [b,e]=c.split('|');fl(b,e,mkLink('sheet',w.sheetId));toast('Кнопка ведёт на страницу');setC('')}}>Привязать сюда</button></div>;
return null}

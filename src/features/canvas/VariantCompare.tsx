import {useEffect,useMemo,useState} from 'react';
import {X,Check,Eye,Download,Image as ImgI,Copy,Send,Wand2,Type} from 'lucide-react';
import {useStore} from '../../store';
import {DEVS,DEVN,onDev} from '../../lib/dev';import type {Dev} from '../../lib/dev';
import {vAll,vIdx,VL} from '../../lib/variants';
import {Thumb} from '../blocks/blocks';
import {buildHtml} from '../../lib/share';import {pagePng} from '../../lib/png';import {download,blockMd} from '../../lib/export';
import {health,diff} from '../../lib/varTools';import {pickPage} from '../../lib/clientPick';
import {toast} from '../../lib/toast';import {Preview} from '../preview/Preview';
const slug=(s:string)=>s.trim().replace(/[^\p{L}\p{N}]+/gu,'_').replace(/^_|_$/g,'')||'blok';
const TW:Record<Dev,number>={desktop:300,tablet:210,mobile:150};
/** «Сравнить варианты»: все варианты блока рядом, выбор активного, просмотр, HTML, PNG и описание для нейросети по каждому */
export function VariantCompare({bid,dev,onClose}:{bid:string;dev:Dev;onClose:()=>void}){
const pr=useStore(s=>s.data?.projects.find(p=>p.id===s.projectId));const sw=useStore(s=>s.switchVariant),ren=useStore(s=>s.renameVariant),carry=useStore(s=>s.carryVariant),fix=useStore(s=>s.tidyBlock);
const sh=pr?.sheets.find(x=>x.blocks.some(q=>q.id===bid));const b=sh?.blocks.find(q=>q.id===bid);
const [d,setD]=useState<Dev>(dev);const [pv,setPv]=useState('');const [busy,setBusy]=useState(false);
const list=useMemo(()=>b?vAll(b):[],[b]);
useEffect(()=>{if(pv)return;const k=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[onClose,pv]);
if(!pr||!sh||!b)return null;
const a=vIdx(b);
const send=()=>{try{download(slug(pr.name)+'_'+slug(b.title)+'_vybor.html',pickPage(b.title,list.map((v,i)=>({name:v.name,html:html(i)}))),'text/html');toast('Файл скачан. Отправь его заказчику: он откроет, выберет и пришлёт ответ')}catch(e){toast('Не получилось: '+(e as Error).message)}};
const html=(i:number)=>buildHtml({...pr,sheets:[{...sh,blocks:[list[i].b]}]},'proto',{dev:d});
const base=(i:number)=>slug(pr.name)+'_'+slug(b.title)+'_'+VL[i]+'_'+d;
const dlHtml=(i:number)=>{try{download(base(i)+'.html',html(i),'text/html');toast('Вариант '+VL[i]+' скачан как интерактив (HTML)')}catch(e){toast('Не получилось: '+(e as Error).message)}};
const dlPng=async(i:number)=>{if(busy)return;setBusy(true);try{const bl=await pagePng(pr,sh.id,d,2,b.id,i);const u=URL.createObjectURL(bl);const l=document.createElement('a');l.href=u;l.download=base(i)+'.png';l.style.display='none';document.body.appendChild(l);l.click();setTimeout(()=>{l.remove();URL.revokeObjectURL(u)},4000);toast('Вариант '+VL[i]+' скачан как PNG')}catch(e){toast('Картинка не получилась: '+(e as Error).message)}finally{setBusy(false)}};
const copyAi=async(i:number)=>{const t='> Вариант '+VL[i]+': '+list[i].name+' (один из '+list.length+' вариантов одного блока)\n\n'+blockMd(pr,list[i].b);try{await navigator.clipboard.writeText(t);toast('Описание варианта '+VL[i]+' скопировано. Вставь его в чат с нейросетью')}catch{download(base(i)+'.md',t,'text/markdown');toast('Буфер недоступен, описание скачано файлом')}};
return<div className="modal" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="sheet wide xl vc-sheet" role="dialog" aria-label="Сравнение вариантов блока">
<div className="vc-top"><h2>Варианты блока «{b.title}»</h2><div className="k-seg vc-dev" role="group" aria-label="Устройство">{DEVS.map(x=><button key={x} type="button" className={x===d?'on':''} aria-pressed={x===d} onClick={()=>setD(x)}>{DEVN[x]}</button>)}</div></div>
<ol className="vc-steps"><li><b>1</b>Посмотри варианты</li><li><b>2</b>Нажми «Выбрать» под лучшим</li><li><b>3</b>Не уверен? Отправь на выбор заказчику</li></ol>
<div className="vc-grid">{list.map(v=>{const on=v.i===a;const show=onDev(v.b,d);return<div key={v.i} className={'vc-card'+(on?' on':'')}>
<div className="vc-h"><span className={'vchip'+(on?' on':'')}>{VL[v.i]}</span><input className="vname" aria-label={'Название варианта '+VL[v.i]} placeholder={'Вариант '+VL[v.i]} maxLength={24} value={b.vn?.[v.i]??''} onChange={e=>ren(b.id,v.i,e.target.value)}/>{on&&<span className="vc-badge"><Check size={12}/>Выбран</span>}</div>
<button type="button" className="vc-th" title={on?'Этот вариант уже выбран':'Выбрать вариант '+VL[v.i]} onClick={()=>{if(!on)sw(b.id,v.i)}}>{show?<Thumb els={v.b.els[d].filter(e=>!e.hid)} h={v.b.h[d]} dev={d} tw={TW[d]} st={pr.style}/>:<span className="vc-no">Блок скрыт на этом устройстве</span>}</button>
<ul className="vc-health">{health(v.b,d).map(h=><li key={h.t} className={h.ok?'ok':'bad'}>{h.ok?'✓':'!'} {h.t}</li>)}</ul>
{!on&&<p className="hint vc-diff">Отличия от выбранного: {diff(v.b,list[a].b,d)}</p>}
<div className="vc-act"><button type="button" className={'btn'+(on?'':' pri')} disabled={on} onClick={()=>sw(b.id,v.i)}><Check size={14}/>{on?'Выбран':'Выбрать'}</button>
{!on&&<button type="button" className="btn" title="Взять этот макет, а заголовки и кнопки оставить из выбранного сейчас" onClick={()=>{carry(b.id,v.i);toast('Макет взят, твои тексты перенесены. Отменить: Ctrl+Z')}}><Type size={14}/>Макет + мои тексты</button>}
{on&&health(v.b,d).some(h=>!h.ok)&&<button type="button" className="btn" title="Увеличит мелкие кнопки и вернёт элементы внутрь экрана. Отменить: Ctrl+Z" onClick={()=>fix(b.id)}><Wand2 size={14}/>Исправить размеры</button>}
<button type="button" className="btn" onClick={()=>{try{setPv(html(v.i))}catch(e){toast('Просмотр не открылся: '+(e as Error).message)}}}><Eye size={14}/>Как на сайте</button></div>
<details className="vc-more"><summary>Скачать и скопировать</summary><div className="vc-act">
<button type="button" className="btn" onClick={()=>dlHtml(v.i)}><Download size={14}/>Страница</button>
<button type="button" className="btn" disabled={busy} onClick={()=>void dlPng(v.i)}><ImgI size={14}/>Картинка</button>
<button type="button" className="btn" onClick={()=>void copyAi(v.i)}><Copy size={14}/>Для нейросети</button></div></details></div>})}</div>
<div className="btnrow">{list.length>1&&<button type="button" className="btn pri" onClick={send}><Send size={16}/>Отправить заказчику на выбор</button>}<button type="button" className="btn" onClick={onClose}><X size={16}/>Закрыть</button></div>
{pv&&<Preview html={pv} onClose={()=>setPv('')}/>}
</div></div>}

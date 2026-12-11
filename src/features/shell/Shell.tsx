import {hk} from '../../lib/hotkeys';
import {useState,useRef,useEffect,lazy,Suspense} from 'react';
import {useLibDrag} from '../../lib/libDrag';
import Onboard from './Onboard';
const ago=(ts:number)=>{const m=Math.round((Date.now()-ts)/60000);if(m<1)return'только что';if(m<60)return m+' мин назад';const h=Math.round(m/60);if(h<24)return h+' ч назад';const d=Math.round(h/24);return d<8?d+' дн. назад':new Date(ts).toLocaleDateString('ru-RU',{day:'numeric',month:'short'})};
import {parseTags} from '../../lib/elLib';import {TplUpdate} from '../blocks/TplUpdate';import {useTplUpd} from '../../lib/tplInstUi';
import {LayersTab} from './LayersTab';import {useLayerUi} from '../../lib/layerUi';import {HELP} from '../../lib/hotkeys';import {HistBody} from './HistBody';
import {Plus,FileText,AppWindow,X,Download,Upload,Monitor,Tablet,Smartphone,Menu,BookmarkPlus,Undo2,Redo2,Settings,ArrowUp,ArrowDown,Copy,Sparkles,PanelLeft,Keyboard,Search,ChevronLeft,Pencil,LayoutTemplate,Eye,Share2,ListChecks,Mail,BookOpen,Command,MoreHorizontal,Camera,Network,Replace,Library,PanelRight,Minimize2,Maximize2} from 'lucide-react';
import {useSecFold,Crumbs,KeysBody,SideGrip} from './chrome';
import {useStore,PRESETS,FW,onDev} from '../../store';
import {DEVS_SHORT} from '../../lib/dev';
import {DelDialog,requestDelBlock} from '../blocks/DelBlock';
import type {Kind,Dev,Project,Sheet,Block} from '../../store';
import {importBackup} from '../../lib/vault';import {SaveBar,BakBar,downloadCopy} from './SaveBar';import {SavedChip} from './ui5';import {useTab} from '../../lib/tabs';import {startSync,stopSync} from '../../lib/sync';
const CheckDialog=lazy(()=>import('./CheckDialog').then(m=>({default:m.CheckDialog})));
const ExportHub=lazy(()=>import('./ExportHub').then(m=>({default:m.ExportHub})));
const ReportDialog=lazy(()=>import('./ReportDialog').then(m=>({default:m.ReportDialog})));
const SiteMapDialog=lazy(()=>import('./SiteMapDialog').then(m=>({default:m.SiteMapDialog})));
const FindDialog=lazy(()=>import('./FindDialog').then(m=>({default:m.FindDialog})));
const SnapDialog=lazy(()=>import('./SnapDialog').then(m=>({default:m.SnapDialog})));
const AiDialog=lazy(()=>import('./AiDialog').then(m=>({default:m.AiDialog})));
const GuideBody=lazy(()=>import('./Guide').then(m=>({default:m.GuideBody})));
const SettingsBody=lazy(()=>import('./Settings').then(m=>({default:m.SettingsBody})));
import {briefMd,specJson,download} from '../../lib/export';
import {toast,dismiss,useToast} from '../../lib/toast';
import {BlockPicker,ContentPanel,Thumb} from '../blocks/blocks';import {runPageSet} from '../../lib/tplSetAdd';import {GroupPick} from '../blocks/GroupPick';import {userCats,tplDiffers} from '../../lib/tplLib';
import {Canvas,RightPanel} from '../canvas/Canvas';
import {Preview} from '../preview/Preview';import {PopupSettings} from './PopupSettings';import {StickyBar} from './StickyBar';
import {buildHtml} from '../../lib/share';
type Modal=''|'proj'|'sheet'|'block'|'type'|'set'|'ren'|'keys'|'hist'|'cmd'|'rst'|'tpl'|'imp'|'add'|'share'|'pdf'|'check'|'letter'|'guide'|'ai'|'snap'|'map'|'find'|'more'|'share-old';
const FORMS:Modal[]=['proj','sheet','block','type','ren','tpl'];
const TITLE:Record<string,string>={proj:'Новый проект',sheet:'Новый лист',block:'Новый блок',type:'Сохранить как тип сайта',ren:'Переименовать',tpl:'Сохранить блок как шаблон'};
const DEVS:Dev[]=['desktop','tablet','mobile'];
try{const pw=localStorage.getItem('igp.pw');if(pw)document.documentElement.style.setProperty('--pw',pw+'px')}catch{/* память недоступна */}
/** тонкая линия слева от правой панели: потяни, чтобы изменить ширину; двойной клик: вернуть */
function PanelGrip(){const down=(e:React.PointerEvent)=>{e.preventDefault();const p=document.querySelector<HTMLElement>('.work>.panel');if(!p)return;const sx=e.clientX,w0=p.offsetWidth,r=document.documentElement;let w=w0;
const mv=(q:PointerEvent)=>{w=Math.max(220,Math.min(640,Math.round(w0+sx-q.clientX)));r.style.setProperty('--pw',w+'px')};const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);try{localStorage.setItem('igp.pw',String(w))}catch{/* память недоступна */}};addEventListener('pointermove',mv);addEventListener('pointerup',up)};
const reset=()=>{document.documentElement.style.removeProperty('--pw');try{localStorage.removeItem('igp.pw')}catch{/* память недоступна */}};
return<div className="pgrip" title="Потяни, чтобы изменить ширину панели. Двойной клик: вернуть" onPointerDown={down} onDoubleClick={reset}><i/></div>}
function Ask({title,children,onClose,wide,xl}:{title:string;children:React.ReactNode;onClose:()=>void;wide?:boolean;xl?:boolean}){return<div className="modal" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className={'sheet'+(wide?' wide':'')+(xl?' wide xl':'')}><h2>{title}</h2>{children}</div></div>}

export function Shell(){
const s=useStore();const tabMode=useTab(x=>x.mode);const d=s.data!;const pr=d.projects.find(p=>p.id===s.projectId);const sh=pr?.sheets.find(x=>x.id===s.sheetId);const tt=useToast(x=>x.t);const curBlk=sh?.blocks.find(x=>x.id===s.blockId);
const [fr,setFr]=useState<Dev>('desktop');const [view,setView]=useState<'struct'|'canvas'>('canvas');const [open,setOpen]=useState(false);const [lt,setLt]=useState<'blocks'|'layers'>('blocks');const [hide,setHide]=useState(false);const [focus,setFocus]=useState(false);const [rp,setRp]=useState(()=>{try{return localStorage.getItem('igp.rp')!=='0'}catch{return true}});const togRp=()=>setRp(v=>{try{localStorage.setItem('igp.rp',v?'0':'1')}catch{/* память недоступна */}return!v});useSecFold();
const [modal,setModal]=useState<Modal>('');const [name,setName]=useState('');const [typeId,setTypeId]=useState('landing');const [kind,setKind]=useState<Kind>('page');
const [ren,setRen]=useState<{k:'proj'|'sheet';id:string}|null>(null);const [q,setQ]=useState('');const [ci,setCi]=useState(0);const [pend,setPend]=useState<File|null>(null);const [outline,setOutline]=useState('');const [after,setAfter]=useState<string|undefined>(undefined);const [pv,setPv]=useState('');const [group,setGroup]=useState('');const [tagsIn,setTagsIn]=useState('');const [descIn,setDescIn]=useState('');const updId=useTplUpd();const [whole,setWhole]=useState(false);
const file=useRef<HTMLInputElement>(null);const autoNm=useRef(true);const [hidT,setHidT]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem('igp.hidT')||'[]')}catch{return[]}});const saveHidT=(a:string[])=>{setHidT(a);try{localStorage.setItem('igp.hidT',JSON.stringify(a))}catch{}};
const types=[...PRESETS,...d.siteTypes].filter(t=>!hidT.includes(t.id));
const close=()=>{setModal('');setName('');setRen(null);setQ('');setCi(0);setPend(null);setOutline('');setGroup('');setTagsIn('');setDescIn('')};const ldDone=useLibDrag(x=>x.done),ldOn=useLibDrag(x=>!!x.on);useEffect(()=>{if(ldDone)close()},[ldDone]);useEffect(()=>{document.body.classList.toggle('lib-drag',ldOn);return()=>document.body.classList.remove('lib-drag')},[ldOn]);
const openForm=(m:Modal)=>{setName('');autoNm.current=true;setModal(m)};
const openAdd=(a?:string)=>{setAfter(a);setName('');setModal('add')};
const eb=sh?.blocks.find(b=>b.id===s.editId);const ed=!!eb;
const addAndEdit=(title:string,tpl?:string,all?:boolean)=>{s.addBlock(title,{after,tpl,dev:tpl||all?undefined:fr});const g=useStore.getState();const b=g.data?.projects.find(p=>p.id===g.projectId)?.sheets.find(x=>x.id===g.sheetId)?.blocks.find(x=>x.id===g.blockId);if(b&&!b.els.desktop.length&&!b.els.tablet.length&&!b.els.mobile.length)g.enterEdit(b.id);if(tpl&&b&&g.data!.blockTpls.find(x=>x.id===tpl)?.set)toast('Набор этапов добавлен из библиотеки',undefined,5000);else if(tpl&&b&&(b.els.desktop.length||b.els.tablet.length||b.els.mobile.length))toast('Блок добавлен из библиотеки',{label:'Отразить слева направо',run:()=>{useStore.getState().flipBlock(b.id,'x');toast('Блок отражён по горизонтали',{label:'Отменить',run:()=>useStore.getState().undo()},5000)}},7000)};
const slug=(n:string)=>n.trim().replace(/[^\p{L}\p{N}]+/gu,'_')||'prototype';
const openPreview=()=>{if(pr)setPv(buildHtml(pr,'proto',{dev:fr}))};
const saveHtml=()=>{if(!pr)return;download(slug(pr.name)+'.html',buildHtml(pr,'proto',{dev:fr}),'text/html');toast('HTML-файл скачан. Открой его в браузере или залей на любой хостинг')};

const eTpl=eb?.tp?d.blockTpls.find(x=>x.id===eb.tp&&!x.set):undefined;
const updTpl=()=>{if(!eb)return;const n=s.updateTpl(eb.id);toast(n?`Шаблон «${n}» обновлён: все правки блока сохранены в библиотеке`:'Шаблон не найден в библиотеке. Сохрани блок как новый шаблон',undefined,5000)};
const saveExit=()=>{const b=eb;const t=eTpl;const diff=!!(b&&t&&tplDiffers(t,b));s.exitEdit(true);if(b&&t&&diff)toast(`Блок изменён. Обновить шаблон «${t.name}» в библиотеке?`,{label:'Обновить',run:()=>{const n=useStore.getState().updateTpl(b.id);if(n)toast(`Шаблон «${n}» обновлён: правки сохранены в библиотеке`)}},9000)};
const cancelEdit=()=>{s.exitEdit(false);toast('Изменения блока отменены')};
useEffect(()=>{if(s.editId&&view!=='canvas')setView('canvas')},[s.editId]);useEffect(()=>{void startSync();return stopSync},[]);
const renId=useLayerUi(q=>q.renId);useEffect(()=>{if(renId){setLt('layers');setHide(false);setOpen(true)}},[renId]);
const startRen=(k:'proj'|'sheet',id:string,cur:string)=>{setRen({k,id});setName(cur);setModal('ren')};
const undoable=(text:string,after:()=>void)=>toast(text,{label:'Отменить',run:()=>{s.undo();after()}},6500);
const dropProject=(p:Project)=>{s.delProject(p.id);undoable(`Проект «${p.name}» удалён`,()=>s.openProject(p.id))};
const dropSheet=(x:Sheet)=>{s.delSheet(x.id);undoable(`Лист «${x.name}» удалён`,()=>s.setSheet(x.id))};
const dropBlock=(b:Block)=>requestDelBlock(b,fr);
const lastOn=(bs:Block[])=>[...bs].reverse().find(q=>onDev(q,fr))?.id;
const tName=(p:Project)=>types.find(t=>t.id===p.typeId)?.name??'Сайт';
const aiPack=(p:Project)=>{download('brief.md',briefMd(p,tName(p)),'text/markdown');setTimeout(()=>download('spec.json',specJson(p,tName(p)),'application/json'),300);setTimeout(()=>download('project.json',JSON.stringify(p,null,2),'application/json'),600)};
const saveMd=(p:Project)=>{download(slug(p.name)+'_tz.md',briefMd(p,tName(p)),'text/markdown');toast('ТЗ скачано (Markdown)')};
const saveSpec=(p:Project)=>{download(slug(p.name)+'_spec.json',specJson(p,tName(p)),'application/json');toast('Спецификация скачана (JSON)')};
const backup=()=>{void downloadCopy()};
const restore=async()=>{const f=pend;close();if(!f)return;try{importBackup(await f.text());toast('Копия загружена. Введи ПИН из этой копии');setTimeout(()=>location.reload(),1500)}catch{toast('Это не файл копии IG prototype')}};
const pickFirst=useRef<(()=>boolean)|null>(null);
const submit=(e:React.FormEvent)=>{e.preventDefault();const n=name.trim();if(!n)return;if(modal==='block'&&pickFirst.current?.())return;
if(modal==='proj')s.addProject(n,typeId);if(modal==='sheet')s.addSheet(n,kind);if(modal==='block')addAndEdit(n);if(modal==='type')s.saveType(n);if(modal==='tpl'&&s.blockId){s.saveBlockTpl(s.blockId,n,group.trim(),whole,parseTags(tagsIn),descIn);setTagsIn('');setDescIn('');toast(whole?`Набор этапов «${n}» в библиотеке блоков`:`Шаблон «${n}» в библиотеке блоков`)}
if(modal==='ren'&&ren){if(ren.k==='proj')s.renameProject(ren.id,n);else s.renameSheet(ren.id,n)}close()};
type Cmd={l:string;k?:string;run:()=>void};
const cmds:Cmd[]=[{l:'Новый проект',run:()=>openForm('proj')},{l:'Импорт структуры из текста (майнд-карта)',run:()=>openForm('imp')},...(pr?[{l:'Просмотр для заказчика',k:'P',run:openPreview},{l:'Экспорт: интерактив, PDF, для ИИ',run:()=>setModal('share')},{l:'Скачать интерактив (HTML)',run:saveHtml},{l:'PDF-отчёт (предпросмотр и печать)',run:()=>setModal('pdf')}]:[]),
...(pr?[{l:'Новый лист',run:()=>openForm('sheet')},{l:'Добавить блок',k:'A',run:()=>openAdd(s.blockId??undefined)},...(s.blockId?[{l:'Сохранить блок как шаблон',run:()=>{setWhole(false);openForm('tpl')}}]:[]),{l:'Переименовать проект',run:()=>startRen('proj',pr.id,pr.name)},{l:'Для ИИ: промпт под сервис',run:()=>setModal('ai')},{l:'Для ИИ: скачать три файла',run:()=>aiPack(pr)},{l:'Сохранить структуру как тип сайта',run:()=>openForm('type')}]:[]),
...(sh?[{l:'Переименовать лист',run:()=>startRen('sheet',sh.id,sh.name)},...sh.blocks.map((b,i)=>({l:`Блок ${i+1}: ${b.title}`,run:()=>s.setBlock(b.id)}))]:[]),
...(pr?[{l:'Карта сайта',run:()=>setModal('map')},{l:'Найти и заменить по проекту',run:()=>setModal('find')},{l:'Проверка перед отправкой',run:()=>setModal('check')},{l:'Письмо заказчику',run:()=>setModal('letter')}]:[]),{l:'Справка и гайд',run:()=>setModal('guide')},
{l:'Вид: холст',run:()=>setView('canvas')},{l:'Вид: структура',run:()=>setView('struct')},
{l:'Размер: Desktop 1440',k:'Alt+Shift+1',run:()=>setFr('desktop')},{l:'Размер: Tablet 768',k:'Alt+Shift+2',run:()=>setFr('tablet')},{l:'Размер: Mobile 390',k:'Alt+Shift+3',run:()=>setFr('mobile')},
{l:'Отменить',k:'Ctrl+Z',run:()=>s.undo()},{l:'Повторить',k:'Ctrl+Shift+Z',run:()=>s.redo()},
{l:'Скачать копию',run:backup},{l:'Загрузить копию',run:()=>tabMode==='ro'?toast('Проект открыт в другой вкладке: забери управление'):file.current?.click()},
{l:'Показать или скрыть панель проектов',k:'Ctrl+\\',run:()=>setHide(v=>!v)},{l:'Показать или скрыть правую панель',k:'Ctrl+Shift+\\',run:togRp},{l:'Режим фокуса: только холст',k:'Ctrl+.',run:()=>setFocus(v=>!v)},{l:'История изменений',k:'Ctrl+Alt+Z',run:()=>setModal('hist')},{l:'Горячие клавиши',k:'?',run:()=>setModal('keys')},{l:'Настройки',run:()=>setModal('set')},{l:'Версии проекта (снимки)',run:()=>setModal('snap')},
...d.projects.map(p=>({l:`Проект: ${p.name}`,run:()=>s.openProject(p.id)})),
...(pr?pr.sheets.map(x=>({l:`Лист: ${x.name}`,run:()=>s.setSheet(x.id)})):[])];
const qw=q.trim().toLowerCase().split(/\s+/).filter(Boolean);const list=cmds.filter(c=>{const t=c.l.toLowerCase();return qw.every(w=>t.includes(w))});const cur=Math.max(0,Math.min(ci,list.length-1));
const exec=(c?:Cmd)=>{if(!c)return;close();c.run()};
useEffect(()=>{const h=(e:KeyboardEvent)=>{
const typing=/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)||!!(e.target as HTMLElement).isContentEditable;const mod=e.ctrlKey||e.metaKey;
if(e.key==='Escape'&&modal){close();return}
if(hk(e,'keys')){e.preventDefault();if(modal==='keys')close();else setModal('keys');return}
if(hk(e,'cmd')){e.preventDefault();if(modal==='cmd')close();else{setQ('');setCi(0);setModal('cmd')}return}
if(hk(e,'save')){e.preventDefault();toast('Сохраняется автоматически');return}
if(hk(e,'rpanel')){e.preventDefault();togRp();return}
if(hk(e,'lpanel')){e.preventDefault();setHide(v=>!v);return}
if(hk(e,'focus')){e.preventDefault();setFocus(v=>!v);return}
if(pv)return;
if(typing||(modal&&modal!=='more'))return;
if(hk(e,'preview')){e.preventDefault();openPreview();return}
if(hk(e,'hist')){e.preventDefault();setModal('hist');return}
if(hk(e,'undo')||hk(e,'redo')){e.preventDefault();e.shiftKey?s.redo():s.undo();return}
if(hk(e,'redoY')){e.preventDefault();s.redo();return}
if(hk(e,'layers')){e.preventDefault();setLt(v=>v==='layers'?'blocks':'layers');setHide(false);setOpen(true);return}
if(hk(e,'props')){e.preventDefault();setHide(false);setOpen(true);setTimeout(()=>{const i=document.querySelector<HTMLInputElement>('.panel.ep input[type=number]');if(i)i.focus();else toast('Выдели элемент, чтобы открыть его свойства')},60);return}
if(hk(e,'layers1')){e.preventDefault();setLt('layers');setHide(false);setOpen(true);return}
if(e.altKey&&e.shiftKey&&!mod){const i=['Digit1','Digit2','Digit3'].indexOf(e.code);if(i>=0){e.preventDefault();setFr(DEVS[i]);return}}
if(e.key==='?'&&!mod)setModal('keys')};
addEventListener('keydown',h);return()=>removeEventListener('keydown',h)});
const form=FORMS.includes(modal);
return<div className={'app'+(hide?' nosb':'')+(focus?' focus':'')}>{focus&&<button className="btn sec focus-exit" onClick={()=>setFocus(false)} title="Вернуть панели (Ctrl+.)"><Minimize2 size={16}/>Выйти из фокуса</button>}
<nav className="rail"><div className="logo">IG</div>
<button className={'rb'+(hide?'':' on')} data-tip="Проекты и слои" data-k="Ctrl+\" aria-label="Проекты, листы и слои" onClick={()=>setHide(v=>!v)}><PanelLeft size={20}/><span>Проекты</span></button>
<button className="rb" data-tip="Команды и поиск" data-k="Ctrl+K" aria-label="Команды и поиск" onClick={()=>{setQ('');setCi(0);setModal('cmd')}}><Command size={20}/><span>Поиск</span></button>
<div className="sp"/>
<button className="rb" data-tip="Гид по функциям" aria-label="Гид по функциям" onClick={()=>setModal('guide')}><BookOpen size={20}/><span>Гид</span></button>
<button className="rb" data-tip="Горячие клавиши" data-k="?" aria-label="Горячие клавиши" onClick={()=>setModal('keys')}><Keyboard size={20}/><span>Клавиши</span></button>
<button className="rb" data-tip="Настройки" aria-label="Настройки" onClick={()=>setModal('set')}><Settings size={20}/><span>Настройки</span></button></nav>
<aside className={'side'+(open?' open':'')} onClick={()=>setOpen(false)}>
<button className="btn pri" onClick={e=>{e.stopPropagation();openForm('proj')}}><Plus size={16}/>Новый проект</button>
<button className="btn" onClick={e=>{e.stopPropagation();openForm('imp')}} title="Вставить структуру из майнд-карты"><FileText size={16}/>Из майнд-карты</button>
<div className="seg lt-tabs">{([['blocks','Блоки'],['layers','Слои']] as const).map(([k,l])=><button key={k} className={lt===k?'on':''} title={k==='layers'?'Слои листа (Alt+L)':'Проекты, листы и блоки'} onClick={e=>{e.stopPropagation();setLt(k)}}>{l}</button>)}</div>
{lt==='layers'?(sh?<><h3>Слои <small>блок › группа › элемент</small></h3><div onClick={e=>e.stopPropagation()}><LayersTab sheet={sh} dev={fr}/></div></>:<p className="hint">Открой лист, чтобы увидеть слои.</p>):<>
<h3>Структура <small>проект › лист › блок</small></h3>
{d.projects.map(p=>{const curP=p.id===s.projectId;return<div key={p.id}>
<button className={'row'+(curP?' on':'')} title={p.name+' · двойной клик: переименовать'} onClick={()=>s.openProject(p.id)} onDoubleClick={e=>{e.stopPropagation();startRen('proj',p.id,p.name)}}><i className="av">{p.name.trim().slice(0,1)||'·'}</i><span>{p.name}<em className="pdate">{ago(p.updatedAt)}</em></span><small>{p.sheets.length}</small><i className="x" title="Удалить проект" onClick={e=>{e.stopPropagation();dropProject(p)}}><X size={14}/></i></button>
{curP&&<div className="tc">{p.sheets.map(x=>{const act=x.id===s.sheetId;return<div key={x.id}>
<button className={'row'+(act?' on':'')} title={x.name+' · двойной клик: переименовать'} onClick={()=>s.setSheet(x.id)} onDoubleClick={e=>{e.stopPropagation();startRen('sheet',x.id,x.name)}}>{x.kind==='popup'?<AppWindow size={16}/>:<FileText size={16}/>}<span>{x.name}</span><em className="tag">{x.kind==='popup'?'попап':'страница'}</em><i className="x" title="Удалить лист" onClick={e=>{e.stopPropagation();dropSheet(x)}}><X size={14}/></i></button>
{act&&<div className="tc">{x.blocks.filter(q=>onDev(q,fr)).map((b,i)=><div key={b.id}><button className={'row sm'+(b.id===s.blockId?' on':'')} title={`${i+1}. ${b.title}`} onClick={()=>s.setBlock(b.id)}><b className="no">{i+1}</b><span>{b.title}</span>{b.dv&&<em className="dvt" title="Блок есть только на этих устройствах">{b.dv.map(d=>DEVS_SHORT[d]).join(' · ')}</em>}<span className="ra"><i title="Редактировать блок" onClick={e=>{e.stopPropagation();s.enterEdit(b.id)}}><Pencil size={13}/></i><i title="Добавить блок после этого" onClick={e=>{e.stopPropagation();openAdd(b.id)}}><Plus size={13}/></i><i title="Выше" onClick={e=>{e.stopPropagation();s.moveBlock(b.id,-1,fr)}}><ArrowUp size={13}/></i><i title="Ниже" onClick={e=>{e.stopPropagation();s.moveBlock(b.id,1,fr)}}><ArrowDown size={13}/></i><i title="Удалить блок" onClick={e=>{e.stopPropagation();dropBlock(b)}}><X size={13}/></i></span></button></div>)}
<button className="row sm mute" onClick={e=>{e.stopPropagation();openAdd(lastOn(x.blocks))}}><Plus size={14}/><span>Добавить блок</span></button></div>}</div>})}
<button className="row mute" onClick={e=>{e.stopPropagation();openForm('sheet')}}><Plus size={16}/><span>Добавить лист</span></button></div>}</div>})}</>}
<SideGrip/></aside>
<main className="main"><div className="top">
<button className="btn ic menu" onClick={()=>setOpen(true)} aria-label="Меню"><Menu size={18}/></button>
{ed&&eb?<><button className="btn t-back" onClick={()=>s.exitEdit(true)} title="Сохранить и вернуться к странице (Esc)"><ChevronLeft size={16}/>К странице</button><Crumbs items={[{label:pr?.name??'Проект',title:'Проект'},{label:sh?.name??'Лист',title:'Лист'},{label:`Блок ${(sh?.blocks.filter(q=>onDev(q,fr)||q===eb).indexOf(eb)??0)+1}: ${eb.title}`,title:'Редактируемый блок'}]}/></>:<><Crumbs items={[{label:pr?.name??'IG prototype',title:'Переименовать проект',onClick:pr?()=>startRen('proj',pr.id,pr.name):undefined},...(sh?[{label:sh.name,title:'Переименовать лист',onClick:()=>startRen('sheet',sh.id,sh.name)}]:[]),...(curBlk&&view==='canvas'?[{label:`Блок ${Math.max(1,sh!.blocks.filter(q=>onDev(q,fr)||q===curBlk).indexOf(curBlk)+1)}: ${curBlk.title}`,title:'Выбранный блок'}]:[])]}/></>}<div className="sp"/>
{!ed&&<div className="seg t-view">{([['canvas','Редактор'],['struct','Список блоков']] as const).map(([k,l])=><button key={k} className={view===k?'on':''} onClick={()=>setView(k)}>{l}</button>)}</div>}
<div className="seg t-dev">{([['desktop',Monitor],['tablet',Tablet],['mobile',Smartphone]] as const).map(([k,I],i)=><button key={k} className={fr===k?'on':''} onClick={()=>setFr(k)} title={`${FW[k]} px (Alt+${i+1})`}><I size={15}/></button>)}</div><div className="sp t-sp2"/>
<i className="vr"/>
<button className="btn ic t-undo" onClick={()=>s.undo()} title="Отменить (Ctrl+Z)"><Undo2 size={16}/></button><button className="btn ic t-undo" onClick={()=>s.redo()} title="Повторить (Ctrl+Shift+Z)"><Redo2 size={16}/></button>
<i className="vr"/>
{!ed&&<div className="more"><button className={'btn ic'+(modal==='more'?' on':'')} onClick={()=>setModal(modal==='more'?'':'more')} title="Ещё: версии, копия, тип сайта" aria-label="Ещё"><MoreHorizontal size={16}/></button>{modal==='more'&&<><div className="more-bg" onClick={()=>setModal('')}/><div className="more-m">{pr&&<button onClick={()=>{setModal('');tabMode==='ro'?toast('Проект открыт в другой вкладке: забери управление'):setModal('snap')}}><Camera size={16}/><span>Версии проекта</span></button>}{pr&&<button onClick={()=>setModal('map')}><Network size={16}/><span>Карта сайта</span></button>}{pr&&<button onClick={()=>{setModal('');tabMode==='ro'?toast('Проект открыт в другой вкладке: забери управление'):setModal('find')}}><Replace size={16}/><span>Найти и заменить</span></button>}{pr&&<button onClick={()=>openForm('type')}><BookmarkPlus size={16}/><span>Сохранить как тип сайта</span></button>}<button onClick={()=>{setModal('');backup()}}><Download size={16}/><span>Скачать копию</span></button><button onClick={()=>{setModal('');tabMode==='ro'?toast('Проект открыт в другой вкладке: забери управление'):file.current?.click()}}><Upload size={16}/><span>Загрузить копию</span></button></div></>}<input ref={file} type="file" accept=".json" hidden onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f){setPend(f);setModal('rst')}}}/></div>}
{!ed&&pr&&<button className="btn pri t-prev" onClick={openPreview} title="Просмотр для заказчика (P)"><Eye size={16}/><span className="tl">Просмотр</span></button>}{!ed&&pr&&<button className="btn t-share" onClick={()=>setModal('share')} title="Отдать заказчику: ссылка, PDF, ТЗ"><Share2 size={16}/><span className="tl">Поделиться</span></button>}{!ed&&pr&&<button className="btn t-ai" onClick={()=>setModal('ai')} title="Промпт для нейросети: Claude, v0, Lovable, Cursor"><Sparkles size={16}/><span className="tl">Для ИИ</span></button>}
{sh&&view==='canvas'&&<button className={'btn ic ghost deskonly'+(rp?' on':'')} onClick={togRp} title="Правая панель (Ctrl+Shift+\)" aria-label="Показать или скрыть правую панель" aria-pressed={rp}><PanelRight size={16}/></button>}<button className="btn ic ghost deskonly" onClick={()=>setFocus(true)} title="Режим фокуса: только холст (Ctrl+.)" aria-label="Режим фокуса"><Maximize2 size={16}/></button><button className="btn ic mobonly" onClick={()=>setModal('set')} title="Настройки"><Settings size={16}/></button>
{ed&&eb&&<><i className="vr"/>{eTpl&&<button className="btn lib" onClick={updTpl} title={`Заменить шаблон «${eTpl.name}» в библиотеке этим блоком: элементы, авто-лейаут, фон, отступы, квиз`}><Library size={15}/><span className="tl">Обновить в библиотеке</span></button>}<button className="btn" onClick={()=>{setWhole(false);setName(eb.title);setModal('tpl')}} title="Сохранить этот блок в библиотеку как новый шаблон"><LayoutTemplate size={15}/><span className="tl">{eTpl?'Как новый':'В библиотеку'}</span></button></>}
<span className={'status'+(s.saveErr?' e':tabMode==='ro'?' r':s.status==='saving'?' s':'')}><i/>{s.saveErr?'Не сохранено':tabMode==='ro'?'Только чтение':s.status==='saving'?'Сохраняю':'Сохранено'}</span>
{ed&&<><i className="vr"/><button className="btn t-cancel" onClick={cancelEdit} title="Откатить все правки в этом блоке">Не сохранять</button><button className="btn pri t-save" onClick={saveExit} title="Ctrl+Enter">Сохранить</button></>}</div>
<SaveBar/><BakBar/><SavedChip/><div className="work"><div className="stagew"><div className="stage">{!sh?<div className="empty"><h2>{pr?'Добавь первую страницу':'Привет! Начнём прототип'}</h2><p>{pr?'В проекте пока нет страниц':'Три простых шага до первого прототипа'}</p><button className="btn pri" onClick={()=>openForm(pr?'sheet':'proj')}><Plus size={16}/>{pr?'Добавить лист':'Новый проект'}</button>{!pr&&<div className="welc"><div><b>1</b><span>Создай проект<small>Выбери тип сайта и название</small></span></div><div><b>2</b><span>Собери страницу из блоков<small>Готовые макеты или с нуля</small></span></div><div><b>3</b><span>Покажи заказчику<small>Кнопки «Просмотр» и «Поделиться» сверху</small></span></div></div>}<p className="hint">Подсказка: Ctrl+K открывает поиск по командам</p></div>:
view==='canvas'?<Canvas dev={fr} W={FW[fr]} onAdd={openAdd}/>:<div className="frame" style={{maxWidth:FW[fr]*.6+120}}>{sh.blocks.filter(b=>onDev(b,fr)).map(b=><div className={'blk'+(b.id===s.blockId?' sel':'')} key={b.id} onClick={()=>s.setBlock(b.id)}><Thumb els={b.els[fr]} h={b.h[fr]} dev={fr} tw={120}/><b>{b.title}</b>{b.text&&<small>{b.text}</small>}<span className="acts" onClick={e=>e.stopPropagation()}><button className="btn ic" title="Добавить блок после" onClick={()=>openAdd(b.id)}><Plus size={14}/></button><button className="btn ic" title="Выше" onClick={()=>s.moveBlock(b.id,-1,fr)}><ArrowUp size={14}/></button><button className="btn ic" title="Ниже" onClick={()=>s.moveBlock(b.id,1,fr)}><ArrowDown size={14}/></button><button className="btn ic" title="Дублировать" onClick={()=>s.dupBlock(b.id)}><Copy size={14}/></button><button className="btn ic" title="Удалить" onClick={()=>dropBlock(b)}><X size={14}/></button></span></div>)}
<button className="blk" style={{width:'100%',border:0}} onClick={()=>openAdd(lastOn(sh.blocks))}><Plus size={16}/>Добавить блок</button></div>}</div></div>{sh&&(rp||view!=='canvas')&&<PanelGrip/>}{sh&&(view!=='canvas'?<ContentPanel/>:!rp?null:<RightPanel dev={fr} onTpl={()=>openForm('tpl')}/>)}</div></main>
<DelDialog/>{modal==='set'&&<Ask title="Настройки" onClose={close}><Suspense fallback={<div className="skel"/>}><SettingsBody onBackup={backup}/></Suspense></Ask>}
{modal==='guide'&&<Ask title="Гид по функциям" wide onClose={close}><Suspense fallback={<div className="skel"/>}><GuideBody/></Suspense></Ask>}
{modal==='keys'&&<Ask title="Горячие клавиши" wide onClose={close}><KeysBody help={HELP}/></Ask>}
{modal==='hist'&&<Ask title="История изменений" onClose={close}><HistBody/></Ask>}
{modal==='rst'&&<Ask title="Загрузить копию" onClose={close}><p className="txt">Данные на этом устройстве заменятся данными из файла «{pend?.name}». Перед этим скачай текущую копию, если она нужна</p><div className="btnrow"><button className="btn" onClick={close}>Отмена</button><button className="btn pri" onClick={restore}>Заменить данные</button></div></Ask>}
{modal==='cmd'&&<div className="modal cmdk" onMouseDown={e=>e.target===e.currentTarget&&close()}><div className="pal"><div className="pal-in"><Search size={16}/><input autoFocus placeholder="Команда, проект или лист" value={q} onChange={e=>{setQ(e.target.value);setCi(0)}} onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();setCi(Math.min(cur+1,list.length-1))}else if(e.key==='ArrowUp'){e.preventDefault();setCi(Math.max(cur-1,0))}else if(e.key==='Enter'){e.preventDefault();exec(list[cur])}}}/></div>
<div className="pal-list">{list.map((c,i)=><button key={c.l} className={i===cur?'on':''} onMouseEnter={()=>setCi(i)} onClick={()=>exec(c)}><span>{c.l}</span>{c.k&&<kbd>{c.k}</kbd>}</button>)}{!list.length&&<p className="hint">Ничего не найдено</p>}</div></div></div>}
{modal==='add'&&<Ask title="Новый блок" onClose={close}><div className="addm"><button type="button" className="am dash" onClick={()=>{addAndEdit('Блок');close()}}><span className="amic"><Plus size={20}/></span><b>Создать с нуля</b><small>Пустой блок. Откроется редактор: рисуй элементы сам</small></button><button type="button" className="am" onClick={()=>setModal('block')}><span className="amic"><LayoutTemplate size={20}/></span><b>Из библиотеки</b><small>Готовые макеты и твои шаблоны по группам</small></button></div></Ask>}
{(modal==='check'||modal==='letter')&&pr&&<Suspense fallback={null}><CheckDialog pr={pr} tab0={modal==='letter'?'letter':'check'} onGo={i=>{s.setSheet(i.sheetId);s.enterEdit(i.blockId);if(i.elId)s.setEl(i.elId);if(i.dev)setFr(i.dev);close()}} onClose={close}/></Suspense>}
{modal==='find'&&pr&&<Ask title="Найти и заменить" wide onClose={close}><Suspense fallback={<div className="skel"/>}><FindDialog pr={pr} onClose={close}/></Suspense></Ask>}{modal==='map'&&pr&&<Ask title="Карта сайта" wide onClose={close}><Suspense fallback={<div className="skel"/>}><SiteMapDialog pr={pr} onClose={close}/></Suspense></Ask>}{modal==='snap'&&pr&&<Ask title="Версии проекта" wide onClose={close}><Suspense fallback={<div className="skel"/>}><SnapDialog pr={pr} onClose={close}/></Suspense></Ask>}
{updId&&<TplUpdate id={updId}/>}{modal==='ai'&&pr&&<Ask title="Для нейросети" wide onClose={close}><Suspense fallback={<div className="skel"/>}><AiDialog pr={pr} typeName={tName(pr)}/></Suspense></Ask>}
{modal==='pdf'&&pr&&<Suspense fallback={null}><ReportDialog pr={pr} dev={fr} onClose={close}/></Suspense>}
{modal==='share'&&pr&&<Ask title="Экспорт" wide onClose={close}><Suspense fallback={<div className="skel"/>}><ExportHub pr={pr} typeName={tName(pr)} go={m=>setModal(m as typeof modal)} html={()=>{saveHtml();close()}}/></Suspense></Ask>}
{modal==='share-old'&&pr&&<Ask title="Экспорт (все способы)" wide onClose={close}><p className="txt">Размер для файла и PDF: {FW[fr]} px (переключается сверху)</p><div className="addm">
<button type="button" className="am" onClick={()=>setModal('check')}><span className="amic"><ListChecks size={20}/></span><b>Проверка перед экспортом</b><small>Пустые тексты, ссылки в никуда, формы без обязательных полей, блоки без задачи текста. Список с переходом к месту</small></button>
<button type="button" className="am" onClick={()=>setModal('letter')}><span className="amic"><Mail size={20}/></span><b>Письмо заказчику</b><small>Готовый текст: название, ссылка, вопросы. Кнопка «Скопировать»</small></button>
<button type="button" className="am" onClick={()=>{saveHtml();close()}}><span className="amic"><Eye size={20}/></span><b>Интерактив (HTML)</b><small>Один файл: кликабельные переходы, попапы, переключение размеров. Открывается без интернета, ссылкой делится как любой файл на хостинге. Заметок внутри нет</small></button>
<button type="button" className="am" onClick={()=>setModal('pdf')}><span className="amic"><Share2 size={20}/></span><b>PDF-отчёт</b><small>Обложка с логотипом, оглавление, каждый блок со снимком, текстами и таблицей характеристик. A4 или Letter, предпросмотр, выбор листов, заметки по желанию</small></button>
<button type="button" className="am" onClick={()=>setModal('ai')}><span className="amic"><Sparkles size={20}/></span><b>Для нейросети</b><small>Готовый промпт под Claude, v0, Lovable или Cursor: бриф, структура, стиль, что нельзя менять</small></button>
<button type="button" className="am" onClick={()=>{saveMd(pr);close()}}><span className="amic"><Pencil size={20}/></span><b>ТЗ (Markdown)</b><small>Читаемое задание: блоки по порядку, тексты, статус «обязательно/опционально», адаптив</small></button>
<button type="button" className="am" onClick={()=>{saveSpec(pr);close()}}><span className="amic"><Sparkles size={20}/></span><b>Спецификация (JSON)</b><small>Для ИИ-агентов: страницы, блоки, тексты, токены стиля, размеры по устройствам, переходы</small></button></div></Ask>}
{modal==='imp'&&<Ask title="Импорт структуры из майнд-карты" wide onClose={close}><form onSubmit={e=>{e.preventDefault();const n=name.trim()||'Новый проект';if(!outline.trim())return;s.importOutline(n,outline);toast('Проект собран из текста');close()}}>
<input className="inp" autoFocus placeholder="Название проекта" value={name} onChange={e=>{autoNm.current=!e.target.value.trim();setName(e.target.value)}}/>
<textarea className="inp outl" placeholder={'Вставь текстовую структуру. Например:\n# Главная\n## 1 экран\nЗаголовок и подзаголовок\n## Преимущества\n# Спасибо\n## Подтверждение'} value={outline} onChange={e=>setOutline(e.target.value)}/>
<p className="txt">Уровень 1 это страница, уровень 2 блок, глубже это текст блока. Подходят заголовки markdown (#, ##) или список с отступами из экспорта майнд-карты. Знакомые блоки (1 экран, Тарифы, FAQ…) сразу получают макет, остальные пустые. Попап: добавь слово «попап» к названию страницы</p>
<button className="btn pri" style={{width:'100%',justifyContent:'center'}}>Собрать проект</button></form></Ask>}
{form&&<Ask title={TITLE[modal]} xl={modal==='block'} onClose={close}><form onSubmit={submit}>
<input className="inp" autoFocus placeholder={modal==='block'?'Поиск или название нового блока':'Название'} value={name} onChange={e=>setName(e.target.value)}/>
{modal==='block'&&<BlockPicker first={pickFirst} q={name} tpls={d.blockTpls} cur={curBlk?{id:curBlk.id,title:curBlk.title}:null} onPick={n=>{addAndEdit(n,undefined,true);close()}} onTpl={id=>{addAndEdit('',id);close()}} onSet={st=>{runPageSet(st,after);close()}}/>}
{modal==='tpl'&&<>{curBlk?.sv?.tab&&<label className="chk"><input type="checkbox" checked={whole} onChange={e=>setWhole(e.target.checked)}/> Сохранить весь набор этапов ({curBlk.sv.n})</label>}<GroupPick value={group} groups={userCats({blockTpls:d.blockTpls,tplMeta:d.tplMeta})} onChange={setGroup}/><input className="inp" placeholder="Теги через запятую: первый экран, форма" value={tagsIn} onChange={e=>setTagsIn(e.target.value)}/><textarea className="inp" rows={2} maxLength={400} placeholder="Когда использовать: например, первый экран для услуги с формой" value={descIn} onChange={e=>setDescIn(e.target.value)}/><p className="hint">Слоты (что меняется в каждом блоке, а что фиксировано) отмечаются в панели элемента: секция «Слот шаблона». Лучше отметить до сохранения.</p></>}
{modal==='proj'&&<><p className="txt steps"><b>1</b> Выбери тип сайта <b>2</b> Впиши название <b>3</b> Нажми «Создать» или Enter</p><div className="types">{types.map(t=><button type="button" key={t.id} className={typeId===t.id?'on':''} onClick={()=>{setTypeId(t.id);if(!name.trim()||autoNm.current){setName(t.name);autoNm.current=true}}}>{t.name}</button>)}<button type="button" onClick={()=>{const n=prompt('Название нового типа')?.trim();if(n)useStore.getState().addType(n)}}>+ Добавить тип</button></div>{(()=>{const ct=types.find(t=>t.id===typeId);const own=ct&&d.siteTypes.some(t=>t.id===ct.id);return ct?<div className="btnrow">{own&&<button type="button" className="btn" onClick={()=>{const n=prompt('Новое название типа',ct.name)?.trim();if(n)useStore.getState().renameType(ct.id,n)}}>Переименовать «{ct.name}»</button>}<button type="button" className="btn" onClick={()=>{if(confirm('Удалить тип «'+ct.name+'»? Созданные сайты не пострадают.')){if(own)useStore.getState().delType(ct.id);else saveHidT([...hidT,ct.id]);const nx=types.find(t=>t.id!==ct.id);setTypeId(nx?.id||'')}}}>Удалить</button></div>:null})()}</>}
{modal==='sheet'&&<div className="seg" style={{marginBottom:14}}>{(['page','popup'] as Kind[]).map(k=><button type="button" key={k} className={kind===k?'on':''} onClick={()=>setKind(k)}>{k==='page'?'Страница':'Попап'}</button>)}</div>}
{!(modal==='block'&&!name.trim())&&<button className="btn pri" style={{width:'100%',justifyContent:'center'}} disabled={!name.trim()&&modal!=='block'}>{!name.trim()&&modal!=='block'?'Впиши название, чтобы создать':modal==='ren'||modal==='type'||modal==='tpl'?'Сохранить':modal==='block'?'Создать пустой блок «'+name.trim()+'»':'Создать'}</button>}</form></Ask>}
{pv&&<Preview html={pv} onClose={()=>setPv('')}/>}
{sh?.kind==='popup'&&<PopupSettings sh={sh}/>}{sh&&sh.kind!=='popup'&&fr==='mobile'&&view==='canvas'&&<StickyBar sh={sh}/>}<Onboard/>{tt&&<div className="toast" key={tt.id}><span>{tt.text}</span>{tt.act&&<button onClick={()=>{tt.act!.run();dismiss()}}>{tt.act.label}</button>}</div>}</div>}

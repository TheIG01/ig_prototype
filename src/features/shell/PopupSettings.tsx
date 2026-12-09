import {useState,useEffect} from 'react';
import {SlidersHorizontal,X,RotateCcw,Eye} from 'lucide-react';
import {useStore} from '../../store';
import type {Sheet,PopCfg} from '../../store';

const POS:[NonNullable<PopCfg['pos']>,string][]=[['c','Центр'],['t','Сверху'],['b','Снизу'],['l','Слева'],['r','Справа']];
const AN:[NonNullable<PopCfg['an']>,string][]=[['up','Снизу вверх'],['down','Сверху вниз'],['left','Слева'],['right','Справа'],['zoom','Увеличение'],['fade','Проявление'],['none','Без анимации']];
const SH:[0|1|2,string][]=[[0,'Нет'],[1,'Мягкая'],[2,'Сильная']];
const PRE:[string,string,PopCfg][]=[
 ['Классика','Окно по центру',{pos:'c',w:720,r:16,ov:45,bl:0,an:'up',sh:1,pd:16}],
 ['Мягкий фон','Размытие страницы',{pos:'c',w:720,r:20,ov:30,bl:8,an:'zoom',sh:2,pd:16}],
 ['Шторка снизу','Для мобильных',{pos:'b',w:560,r:20,ov:50,bl:0,an:'up',sh:2,pd:0}],
 ['Панель справа','Корзина, меню',{pos:'r',w:480,r:0,ov:40,bl:0,an:'right',sh:2,pd:0}],
 ['Строгий','Не закрывается по фону',{pos:'c',w:640,r:8,ov:70,bl:0,an:'fade',sh:1,pd:16,nc:1}],
 ['Cookie-плашка','Снизу, один раз',{pos:'b',w:1200,r:12,ov:0,bl:0,an:'up',sh:2,pd:12,tr:'timer',trv:1,once:'a'}]];
const TR:[string,string][]=[['','По кнопке'],['timer','Через время'],['scroll','Прокрутка'],['exit','Выход (ПК)']];
const ON:[string,string][]=[['','Каждый раз'],['s','Раз за визит'],['a','Один раз']];

/** Настройки окна попапа для просмотра (интерактивная страница, ссылка, PDF-отчёт). Плавающая панель, видна только на листе-попапе. */
export function PopupSettings({sh}:{sh:Sheet}){
 const [open,setOpen]=useState(false);const [pv,setPv]=useState(false);const set=useStore(s=>s.setPopup);const q=sh.pp||{};const up=(p:PopCfg)=>set(sh.id,p);
 const rng=(l:string,k:'w'|'r'|'ov'|'bl'|'ms'|'pd'|'trv'|'sc',def:number,min:number,max:number,step:number,u:string)=><label className="pps-r"><span>{l}<b>{(q[k]??def)+u}</b></span><input type="range" min={min} max={max} step={step} value={q[k]??def} onChange={e=>up({[k]:+e.target.value})}/></label>;
 const seg=<T extends string|number>(l:string,a:[T,string][],cur:T,k:keyof PopCfg)=><div className="pps-g"><span>{l}</span><div className="pps-s">{a.map(([v,t])=><button type="button" key={String(v)} className={cur===v?'on':''} onClick={()=>up({[k]:v} as PopCfg)}>{t}</button>)}</div></div>;
 useEffect(()=>{const n=document.querySelector<HTMLElement>('.stage');if(!n||!pv)return;const c=q.oc||'#0F172A';const m=/^#?([0-9a-f]{6})$/i.exec(c);const v=m?parseInt(m[1],16):0x0F172A;const old=n.style.background;n.style.background='rgba('+(v>>16)+','+((v>>8)&255)+','+(v&255)+','+(q.ov??45)/100+')';return()=>{n.style.background=old}},[pv,q.oc,q.ov]);
 return<>
  <button type="button" className="pps-fab" onClick={()=>setOpen(!open)} title="Размер, затемнение, положение и анимация попапа в просмотре"><SlidersHorizontal size={15}/>Окно попапа</button>
  {open&&<div className="pps" role="dialog" aria-label="Настройки попапа">
   <div className="pps-h"><b>Окно попапа</b><button type="button" onClick={()=>setOpen(false)} aria-label="Закрыть"><X size={16}/></button></div>
   <p className="pps-t">Настройки видны в просмотре, по ссылке и в PDF-отчёте. Макет внутри окна правится на холсте.</p>
   <div className="pps-pre">{PRE.map(([n,d,c])=><button type="button" key={n} onClick={()=>up({...c,nc:c.nc})} title={d}><b>{n}</b><i>{d}</i></button>)}</div>
   <div className="pps-g"><span>Когда показывать сам</span><div className="pps-s">{TR.map(([v,t])=><button type="button" key={v} className={(q.tr??'')===v?'on':''} onClick={()=>up({tr:(v||undefined) as PopCfg['tr'],trv:v==='timer'?(q.trv??5):v==='scroll'?(q.trv??50):undefined,...(v?{}:{once:undefined})})}>{t}</button>)}</div></div>
   {q.tr==='timer'&&rng('Через','trv',5,1,60,1,' с')}{q.tr==='scroll'&&rng('Прокрутка страницы','trv',50,10,100,5,'%')}
   {q.tr&&<div className="pps-g"><span>Не показывать повторно</span><div className="pps-s">{ON.map(([v,t])=><button type="button" key={v} className={(q.once??'')===v?'on':''} onClick={()=>up({once:(v||undefined) as PopCfg['once']})}>{t}</button>)}</div></div>}
   {seg('Положение',POS,q.pos??'c','pos')}
   {rng('Масштаб окна (100% = как в макете)','sc',100,50,300,10,'%')}
   {rng('Макс. ширина','w',720,320,1440,10,' px')}
   {rng('Скругление углов','r',16,0,40,2,' px')}
   {rng('Отступ от края экрана','pd',16,0,64,4,' px')}
   {rng('Затемнение страницы','ov',45,0,90,5,'%')}
   {rng('Размытие страницы','bl',0,0,20,1,' px')}
   <label className="pps-r"><span>Цвет затемнения<b>{q.oc||'#0F172A'}</b></span><input type="color" value={q.oc||'#0F172A'} onChange={e=>up({oc:e.target.value})}/></label>
   <label className="pps-r"><span>Фон окна<b>{q.bg||'как в макете'}</b></span><span className="pps-c"><input type="color" value={q.bg||'#ffffff'} onChange={e=>up({bg:e.target.value})}/>{q.bg&&<button type="button" onClick={()=>up({bg:undefined})}>сброс</button>}</span></label>
   {seg('Тень окна',SH,q.sh??1,'sh')}
   {seg('Появление',AN,q.an??'up','an')}
   {rng('Скорость анимации','ms',240,0,800,20,' мс')}
   <label className="pps-k"><input type="checkbox" checked={!q.x0} onChange={e=>up({x0:e.target.checked?undefined:1})}/>Показывать крестик</label>
   <label className="pps-k"><input type="checkbox" checked={!q.nc} onChange={e=>up({nc:e.target.checked?undefined:1})}/>Закрывать по клику на фон и Esc</label>
   <label className="pps-k"><input type="checkbox" checked={pv} onChange={e=>setPv(e.target.checked)}/>Показать затемнение на холсте</label>
   <div className="pps-f"><button type="button" onClick={()=>set(sh.id,null)}><RotateCcw size={14}/>Сбросить всё</button>
   <button type="button" className="pri" onClick={()=>setOpen(false)}><Eye size={14}/>Готово</button></div>
  </div>}
 </>}

import type {El} from '../store';
/** Компонент для просмотра (тип `cmp`): k вид, items пункты (по строке), v число, on включён. Пункт со знаком «+» в начале отмечен или раскрыт */
/** Табы: o ориентация (h сверху, v сбоку), s вид (line линия, pill таблетки, box папки, seg сегмент), p сторона для вертикальных (s слева, e справа), a выравнивание горизонтальных (s по левому краю, c по центру, f на всю ширину), v открытая сразу вкладка (с 0) */
/** Таймер: tm режим, mn минут, un дата и время окончания (ГГГГ-ММ-ДДTЧЧ:ММ), dt время суток для «каждый день», tf формат, tv вид, tl подписи единиц, te что делать в конце, tx текст в конце, tb фон цифр, tc цвет цифр, tw ширина цифр */
export type TmMode='dur'|'open'|'until'|'daily'|'cycle';export type TmFmt='auto'|'dhms'|'hms'|'ms';export type TmView='box'|'dark'|'pill'|'plain'|'line';export type TmEnd='stay'|'hide'|'text'|'restart';
export interface CP{k:string;items?:string[];v?:number;on?:1;o?:'h'|'v';s?:'line'|'pill'|'box'|'seg';p?:'s'|'e';a?:'s'|'c'|'f';tm?:TmMode;mn?:number;un?:string;dt?:string;tf?:TmFmt;tv?:TmView;tl?:0|1;te?:TmEnd;tx?:string;tb?:string;tc?:string;al?:'s'|'c'|'e'}
export const TM_MODES:[TmMode,string,string][]=[['dur','От первого визита','Каждый посетитель получает свои N минут от первого открытия. Перезагрузка не сбрасывает'],['open','С каждого открытия','Отсчёт начинается заново при каждом открытии страницы'],['until','До даты','Общий срок для всех: акция до конкретного дня и часа'],['daily','Каждый день до часа','Каждый день до выбранного времени (например, до 23:59), потом снова завтра'],['cycle','По кругу','Отсчёт N минут, дойдя до нуля, начинается снова']];
export const TM_FMTS:[TmFmt,string][]=[['auto','Авто'],['dhms','Дни:часы:мин:сек'],['hms','Часы:мин:сек'],['ms','Мин:сек']];
export const TM_VIEWS:[TmView,string][]=[['box','Плитки'],['dark','Тёмные'],['pill','Капсула'],['plain','Строка'],['line','Тонкий']];
export const TM_ENDS:[TmEnd,string][]=[['stay','Нули'],['hide','Скрыть'],['text','Текст'],['restart','Заново']];
export const TM_UNITS:Record<string,string>={d:'дн',h:'ч',m:'мин',s:'сек'};
/** значения по умолчанию */
export const TM0:Partial<CP>={tm:'dur',mn:15,tf:'auto',tv:'box',tl:1,te:'stay'};
const pad=(n:number)=>String(Math.max(0,Math.floor(n))).padStart(2,'0');
/** сколько секунд до конца, как его видит редактор (просмотр считает то же по часам посетителя) */
export function tmLeft(c:CP,now=Date.now()):number{const m=Math.max(1,Math.round(c.mn??15))*60;const md=c.tm??'dur';
if(md==='until'){const t=c.un?new Date(c.un).getTime():NaN;return isFinite(t)?Math.max(0,Math.floor((t-now)/1000)):m}
if(md==='daily'){const [h,mi]=(c.dt||'23:59').split(':').map(Number);const d=new Date(now);d.setHours(h||0,mi||0,0,0);let t=d.getTime();if(t<=now)t+=864e5;return Math.floor((t-now)/1000)}
return m}
/** сегменты: u единица, v число, show виден ли. Формат auto прячет нулевые дни и часы */
export function tmParts(sec:number,f:TmFmt='auto'):{u:string;v:string;show:boolean}[]{const s=Math.max(0,Math.floor(sec));const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),ss=s%60;
if(f==='ms')return[{u:'d',v:'00',show:false},{u:'h',v:'00',show:false},{u:'m',v:pad(s/60),show:true},{u:'s',v:pad(ss),show:true}];
if(f==='hms')return[{u:'d',v:'00',show:false},{u:'h',v:pad(s/3600),show:true},{u:'m',v:pad(m),show:true},{u:'s',v:pad(ss),show:true}];
const hd=f==='dhms'||d>0,hh=f==='dhms'||d>0||h>0;return[{u:'d',v:pad(d),show:hd},{u:'h',v:pad(h),show:hh},{u:'m',v:pad(m),show:true},{u:'s',v:pad(ss),show:true}]}
export const TAB_STYLES=[['line','Линия'],['pill','Таблетки'],['box','Папки'],['seg','Сегмент']] as const;
export const tabCls=(c:CP)=>` cp-o-${c.o==='v'?'v':'h'} cp-s-${c.s??'line'} cp-p-${c.p==='e'?'e':'s'} cp-a-${c.a??'s'}`;
/** размер табов по числу вкладок и ориентации */
export const tabSize=(n:number,o:'h'|'v'='h'):[number,number]=>o==='v'?[480,Math.max(170,n*46+24)]:[440,170];
/** названия по умолчанию для нового набора вкладок */
export const tabItems=(n:number):string[]=>Array.from({length:n},(_,i)=>`Вкладка ${i+1} | Текст вкладки ${i+1}`);
/** готовые виды табов для панели «Табы» */
export const TAB_PRESETS:{id:string;name:string;cp:Partial<CP>}[]=[
{id:'h-line',name:'Линия сверху',cp:{o:'h',s:'line'}},{id:'h-pill',name:'Таблетки сверху',cp:{o:'h',s:'pill'}},{id:'h-box',name:'Папки сверху',cp:{o:'h',s:'box'}},{id:'h-seg',name:'Сегмент сверху',cp:{o:'h',s:'seg',a:'f'}},
{id:'v-line',name:'Линия слева',cp:{o:'v',s:'line',p:'s'}},{id:'v-line-e',name:'Линия справа',cp:{o:'v',s:'line',p:'e'}},{id:'v-pill',name:'Таблетки слева',cp:{o:'v',s:'pill',p:'s'}},{id:'v-box',name:'Папки слева',cp:{o:'v',s:'box',p:'s'}}];
export interface CmpKind{k:string;l:string;w:number;h:number;text:string;items?:string[];v?:number;on?:1;hint?:string}
export const CMP_KINDS:CmpKind[]=[
{k:'radio',l:'Радиокнопки',w:280,h:130,text:'Способ связи',items:['+Телефон','Мессенджер','Почта'],hint:'Один пункт на строку. Знак «+» в начале: выбран сразу'},
{k:'check',l:'Чекбоксы',w:280,h:130,text:'Что нужно',items:['+Замер','Доставка','Монтаж'],hint:'Один пункт на строку. Знак «+» в начале: отмечен сразу'},
{k:'switch',l:'Переключатель',w:300,h:32,text:'Присылать напоминания',on:1},
{k:'slider',l:'Ползунок',w:280,h:60,text:'Бюджет',v:50},
{k:'progress',l:'Прогресс',w:280,h:44,text:'Готово',v:60},
{k:'rating',l:'Рейтинг',w:220,h:56,text:'Оценка',v:4},
{k:'tooltip',l:'Подсказка',w:240,h:90,text:'Что это?',items:['Короткое пояснение появляется при наведении или нажатии'],hint:'Первая строка: текст подсказки'},
{k:'table',l:'Таблица',w:440,h:170,text:'',items:['Тариф | Цена | Срок','Старт | 10 000 ₽ | 5 дней','Бизнес | 25 000 ₽ | 10 дней','Максимум | 60 000 ₽ | 20 дней'],hint:'Одна строка таблицы на строку, ячейки через «|». Первая строка: заголовок'},
{k:'accordion',l:'Аккордеон',w:440,h:210,text:'',items:['+Сколько это стоит | Цена зависит от площади и материалов','Как быстро начнёте | В течение трёх дней после договора','Есть ли гарантия | Да, на все работы три года'],hint:'Пункт: «Заголовок | Текст». Знак «+» в начале: раскрыт сразу'},
{k:'timer',l:'Таймер',w:380,h:112,text:'Акция заканчивается через',hint:'Режим, срок, вид и что показать в конце настраиваются справа'},
{k:'tabs',l:'Табы',w:440,h:170,text:'',items:['Описание | Текст первой вкладки','Состав | Текст второй вкладки','Отзывы | Текст третьей вкладки'],hint:'Вкладка: «Название | Текст»'}];
export const cmpKind=(k?:string)=>CMP_KINDS.find(x=>x.k===k);
export const cmpLabel=(k?:string)=>cmpKind(k)?.l??'Компонент';
export const cmpPatch=(k:string):Partial<El>=>{const d=cmpKind(k);if(!d)return{};return{cp:{k,...(k==='timer'?TM0:{}),...(d.items?{items:[...d.items]}:{}),...(d.v!==undefined?{v:d.v}:{}),...(d.on?{on:1 as const}:{})},text:d.text,w:d.w,h:d.h}};
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'} as Record<string,string>)[c]);
const mark=(s:string)=>s[0]==='+'?{on:true,t:s.slice(1).trim()}:{on:false,t:s};
const pair=(s:string)=>{const i=s.indexOf('|');return i<0?{h:s.trim(),b:''}:{h:s.slice(0,i).trim(),b:s.slice(i+1).trim()}};
/** разметка компонента; интерактив включает просмотр по классам и атрибутам data-cp */
export function cmpHtml(e:El):string{const c=e.cp;if(!c)return'';const k=c.k;const it=c.items??[];const tx=esc(e.text??'');const v=Math.max(0,Math.min(100,Math.round(c.v??50)));
const lab=tx?`<div class="cp-l">${tx}</div>`:'';const root=(x:string,m='')=>`<div class="cp cp-${k}${m}" data-cp="${k}">${x}</div>`;
if(k==='radio'||k==='check'){let seen=false;return root(lab+it.map(r=>{const m=mark(r);const on=m.on&&(k==='check'||!seen);if(on)seen=true;return`<div class="cp-o${on?' on':''}"><i></i><span>${esc(m.t)}</span></div>`}).join(''))}
if(k==='switch')return root(`<div class="cp-sw${c.on?' on':''}"><i></i></div><span>${tx}</span>`);
if(k==='slider')return root(`<div class="cp-h"><span>${tx}</span><b>${v}</b></div><input class="cp-rg" type="range" min="0" max="100" value="${v}">`);
if(k==='progress')return root(`<div class="cp-h"><span>${tx}</span><b>${v}%</b></div><div class="cp-bar"><i style="width:${v}%"></i></div>`);
if(k==='rating'){const n=Math.max(0,Math.min(5,Math.round(c.v??0)));return root(lab+`<div class="cp-st">${[1,2,3,4,5].map(i=>`<span class="cp-s${i<=n?' on':''}" data-i="${i}">★</span>`).join('')}</div>`)}
if(k==='tooltip')return root(`<span class="cp-tr">${tx}<i>?</i></span><div class="cp-tip">${esc(it[0]??'')}</div>`);
if(k==='table'){const rows=it.map(r=>r.split('|').map(x=>esc(x.trim())));if(!rows.length)return root(lab);const [hd,...bd]=rows;return root(lab+`<table class="cp-t"><thead><tr>${hd.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${bd.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`)}
if(k==='accordion')return root(lab+it.map(r=>{const m=mark(r);const p=pair(m.t);return`<div class="cp-a${m.on?' open':''}"><div class="cp-ah"><span>${esc(p.h)}</span><i></i></div><div class="cp-ab">${esc(p.b)}</div></div>`}).join(''));
if(k==='timer'){const md=c.tm??'dur',tf=c.tf??'auto',tv=c.tv??'box';const sec=tmLeft(c);const ps=tmParts(sec,tf);const first=ps.findIndex(x=>x.show);
const st=(c.tb?'--tb:'+c.tb+';':'')+(c.tc?'--tc:'+c.tc+';':'');
const segs=ps.map((p,i)=>`<span class="cp-tu" data-u="${p.u}"${p.show?'':' hidden'}${i===first?' data-f="1"':''}><b>${p.v}</b>${c.tl===0?'':`<small>${TM_UNITS[p.u]}</small>`}</span>`).join('');
return `<div class="cp cp-timer cp-tv-${tv} cp-ta-${c.al??'s'}" data-cp="timer" data-tm="${md}" data-mn="${Math.max(1,Math.round(c.mn??15))}" data-un="${esc(c.un??'')}" data-dt="${esc(c.dt??'23:59')}" data-tf="${tf}" data-te="${c.te??'stay'}" data-et="${esc(c.tx??'')}" data-id="${esc(e.id)}"${st?` style="${st}"`:''}>${lab}<div class="cp-tms">${segs}</div><div class="cp-te" hidden>${esc(c.tx??'')}</div></div>`}
if(k==='tabs'){const ps=it.map(pair);const a=Math.max(0,Math.min(ps.length-1,Math.round(c.v??0)));return root(lab+`<div class="cp-tw"><div class="cp-tbs">${ps.map((p,i)=>`<span class="cp-tb${i===a?' on':''}" data-i="${i}">${esc(p.h)}</span>`).join('')}</div><div class="cp-tpw">${ps.map((p,i)=>`<div class="cp-tp${i===a?' on':''}" data-i="${i}">${esc(p.b)}</div>`).join('')}</div></div>`,tabCls(c))}
return root(lab)}

/** ИИ-бриф (1.93): токены, слоты контента, поведение, чек-лист. Markdown и JSON из одних данных. */
import type {Project,Block,El} from '../store';
import {DEVS} from '../store';
import {FW} from './dev';
import {linkOf,parseLink} from './rich';
import {buildMap} from './sitemap';
import {cmCount} from './comments';

const tx=(s:string)=>s.replace(/\s+/g,' ').trim();
const cnt=(m:Map<string,number>,k?:string)=>{if(k)m.set(k,(m.get(k)||0)+1)};
const top=(m:Map<string,number>,n=12)=>[...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([v,c])=>({v,n:c}));

export interface AiBrief{md:string;json:string}
export function buildAiBrief(p:Project,typeName:string):AiBrief{
const nm:Record<string,string>={};for(const s of p.sheets){nm[s.id]=s.name;for(const b of s.blocks)nm[b.id]=b.title}
const col=new Map<string,number>(),fs=new Map<string,number>(),rad=new Map<string,number>();
const slots:{sheet:string;block:string;id:string;kind:string;slot:string;text:string}[]=[];
const beh:{sheet:string;block:string;what:string}[]=[];
for(const s of p.sheets)for(const b of s.blocks){
for(const d of DEVS){if(b.dv&&!b.dv.includes(d))continue;for(const e of b.els[d]){if(e.hid)continue;
cnt(col,e.fill);cnt(col,e.c);cnt(col,e.stroke);if(e.fs)cnt(fs,String(e.fs));if(e.r)cnt(rad,String(e.r));
if(d!=='desktop')continue;
const isTxt=!!e.text&&e.t!=='line'&&e.t!=='img';
if(isTxt)slots.push({sheet:s.name,block:b.title,id:e.id,kind:e.role||e.t,slot:e.ti||(e.sl?'меняется':'фиксировано'),text:tx(e.text).slice(0,160)});
const lk=linkOf(e);const l=lk!==undefined?parseLink(lk):null;
if(l&&l.v.trim()){const to=l.k==='sheet'||l.k==='block'?(nm[l.v]?'«'+nm[l.v]+'»':'удалённая цель'):l.v;beh.push({sheet:s.name,block:b.title,what:'«'+(tx(e.text)||e.t).slice(0,40)+'» → '+(l.k==='sheet'?'страница ':l.k==='block'?'блок ':l.k+' ')+to})}
if(e.hv&&(e.hv.fill||e.hv.c||e.hv.stroke))beh.push({sheet:s.name,block:b.title,what:'«'+(tx(e.text)||e.t).slice(0,30)+'»: при наведении меняется '+[e.hv.fill&&'заливка '+e.hv.fill,e.hv.c&&'цвет '+e.hv.c,e.hv.stroke&&'обводка '+e.hv.stroke].filter(Boolean).join(', ')});
if(e.tg)beh.push({sheet:s.name,block:b.title,what:'«'+(tx(e.text)||e.t).slice(0,30)+'»: переключает вкладку'})}}
if(b.fo?.length)beh.push({sheet:s.name,block:b.title,what:'форма, обязательные поля: '+b.fo.join(', ')+(b.fm?.to?'; заявки на '+b.fm.to:'')});
if(b.quiz)beh.push({sheet:s.name,block:b.title,what:'квиз, вопросов: '+b.quiz.steps.length});
if(b.sv?.tab)beh.push({sheet:s.name,block:b.title,what:'вкладка '+(b.sv.i+1)+' из '+b.sv.n});
if(b.dv)beh.push({sheet:s.name,block:b.title,what:'показывается только на: '+b.dv.join(', ')});
if(b.tm)beh.push({sheet:s.name,block:b.title,what:'автопоказ через '+b.tm+' с'});
}
const map=buildMap(p);const cm=cmCount(p.sheets.flatMap(x=>x.blocks));
const nBlocks=p.sheets.reduce((n,s)=>n+s.blocks.length,0);
const noGoal=p.sheets.flatMap(s=>s.blocks.filter(b=>!b.goal?.trim()&&!b.quiz).map(b=>s.name+' / '+b.title));
const tokens={palette:p.style.palette,fonts:{head:p.style.head,body:p.style.body},roles:p.style.roles,widths:FW,usedColors:top(col),usedFontSizes:top(fs),usedRadius:top(rad,6)};
const check=[
'Каждая страница из «Структуры» существует и открывается по своему адресу ('+p.sheets.length+' шт.)',
'Все '+nBlocks+' блоков идут в том же порядке, что в брифе; ничего не добавлено и не пропущено',
'Цвета, шрифты и размеры только из токенов выше; новые значения не придумывай',
'Три ширины: '+DEVS.map(d=>d+' '+FW[d]+' px').join(', ')+'; на каждой нет горизонтальной прокрутки',
'Тексты в слотах «меняется» можно заменить по смыслу, «фиксировано» оставь как есть',
'Все переходы и поведение из раздела «Поведение» работают',
'Кнопки без ссылки не оставлены без действия: спроси, куда они ведут'+(map.warns.length?' (в прототипе предупреждений: '+map.warns.length+')':''),
...(cm.open?['Учтены открытые комментарии: '+cm.open]:[]),
'Формы отправляют данные и показывают ответ об успехе и об ошибке',
'У всех кнопок и ссылок есть состояния hover, focus и disabled'];
const T=(t:string)=>t.length>80?t.slice(0,79)+'…':t;
const md=['# ИИ-бриф: '+p.name,'','Тип сайта: '+typeName+'. Страниц: '+p.sheets.length+', блоков: '+nBlocks+'. Координаты каждого элемента лежат в project.json, токены и слоты в ai-brief.json.','',
'## 1. Токены',
'- Палитра: '+p.style.palette.join(', '),
'- Шрифты: заголовки '+p.style.head+', текст '+p.style.body,
'- Ширины: '+DEVS.map(d=>d+' '+FW[d]+' px').join(', '),
'- Размеры текста по ролям: '+Object.entries(p.style.roles).map(([r,v])=>r+' '+v.fs+' px'+(v.b?' жирный':'')).join('; '),
'- Чаще всего в макете: цвета '+(top(col,8).map(x=>x.v).join(', ')||'нет')+'; размеры '+(top(fs,8).map(x=>x.v).join(', ')||'нет')+'; скругления '+(top(rad,4).map(x=>x.v).join(', ')||'нет'),'',
'## 2. Структура',...p.sheets.map(s=>'- '+(s.kind==='popup'?'попап ':'страница ')+'«'+s.name+'»: '+s.blocks.map(b=>b.title).join(' → ')),
...(map.edges.length?['','Переходы между страницами:',...map.edges.map(e=>'- '+nm[e.from]+' → '+nm[e.to]+' ('+e.via.slice(0,2).join('; ')+')')]:[]),'',
'## 3. Слоты контента (десктоп)',...p.sheets.flatMap(s=>s.blocks.map(b=>{const l=slots.filter(x=>x.id&&x.sheet===s.name&&x.block===b.title);return'### '+s.name+' / '+b.title+(b.goal?.trim()?'\nЗадача текста: '+b.goal.trim():'')+'\n'+(l.length?l.map(x=>'- ['+x.kind+', '+x.slot+'] '+T(x.text)).join('\n'):'- текстов нет')})),'',
'## 4. Поведение',...(beh.length?beh.map(x=>'- '+x.sheet+' / '+x.block+': '+x.what):['- особого поведения нет']),'',
'## 5. Чек-лист для проверки результата',...check.map(c=>'- [ ] '+c),
...(noGoal.length?['','Блоки без задачи текста (тексты пиши по смыслу блока): '+noGoal.slice(0,12).join('; ')]:[]),''].join('\n');
const json=JSON.stringify({kind:'ig-ai-brief',v:1,name:p.name,type:typeName,tokens,structure:p.sheets.map(s=>({name:s.name,popup:s.kind==='popup',blocks:s.blocks.map(b=>({title:b.title,required:b.req!=='opt',goal:b.goal||''}))})),transitions:map.edges.map(e=>({from:nm[e.from],to:nm[e.to],via:e.via})),slots,behavior:beh,checklist:check,warnings:map.warns.map(w=>w.text)},null,1);
return{md,json}}
export type {Block,El};

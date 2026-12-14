import type {Project,Block,Sheet} from '../store';
import {rolesOf} from './funnel';
/** Аудит конверсии: простые правила воронки по страницам */
export interface AuditItem{sheet:string;text:string;bid?:string}
const has=(b:Block,t:string)=>b.els.desktop.some(e=>!e.hid&&e.t===t);
export const isForm=(b:Block)=>!!b.quiz||has(b,'input');
const isCta=(b:Block)=>!!b.quiz||has(b,'btn')||has(b,'input');
export function auditSheet(s:Sheet):AuditItem[]{const out:AuditItem[]=[];const add=(text:string,b?:Block)=>out.push({sheet:s.name,text,bid:b?.id});
const bs=s.blocks;if(s.kind==='popup'||bs.length<3)return out;const roles=bs.map(b=>rolesOf(b.title));
if(!isCta(bs[0]))add('На первом экране нет кнопки или формы',bs[0]);
let gap=0;for(const b of bs){gap=isCta(b)?0:gap+b.h.desktop;if(gap>3200){add('Больше 4 экранов подряд без кнопки или формы, последний блок «'+b.title+'»',b);gap=0}}
const f=bs.findIndex(isForm);if(f<0)add('На странице нет формы заявки');
if(!roles.some(r=>r.includes('trust')))add('Нет блоков доверия: отзывы, кейсы, гарантии или цифры');
else if(f>0&&!roles.slice(0,f).some(r=>r.includes('trust')))add('Перед первой формой нет доверия (гарантии, отзывы, цифры)',bs[f]);
if(!roles.some(r=>r.includes('obj')))add('Не закрыты возражения: нет FAQ, цен или этапов работы');
return out}
export const audit=(p:Project):AuditItem[]=>p.sheets.flatMap(auditSheet);

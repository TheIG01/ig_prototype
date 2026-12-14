/** Состояния блока для отчёта заказчику и ИИ-пакета: обычное, наведение, открыто, ошибка, успех */
import type {Block,Project} from '../store';
import {tView} from './tabsBlock';
const SN={ps:'нажатие',er:'ошибка',ok:'успех'} as const;
export function statesOf(b:Block):string[]{
const all=b.tb?[b,...b.tb.s.map((_,i)=>i===b.tb!.a?b:tView(b,i))]:[b];
const els=all.flatMap(x=>x.els.desktop).filter(e=>!e.hid);
const out:string[]=[];
for(const e of els){if(!e.sts)continue;const nm=(e.t==='btn'?'Кнопка':e.t==='input'?'Поле':'Элемент')+(e.text?' «'+e.text.replace(/\s+/g,' ').slice(0,40)+'»':'');
for(const k of ['ps','er','ok'] as const){const v=e.sts[k];if(!v)continue;const d=[v.fill&&'фон '+v.fill,v.c&&'текст '+v.c,v.stroke&&'рамка '+v.stroke,v.tx&&'надпись «'+v.tx+'»'].filter(Boolean).join(', ');if(d)out.push(nm+', '+SN[k]+': '+d)}}
if(els.some(e=>e.t==='btn'))out.push('Кнопки: обычное, наведение, нажатие, фокус с клавиатуры');
if(b.quiz||els.some(e=>e.t==='input'))out.push('Форма: пустая, заполнение, ошибка (подсказка у поля), успех (сообщение после отправки)');
if(b.tb)out.push(b.tb.k==='acc'?'Аккордеон: пункт свёрнут и раскрыт':'Переключатели: активный и неактивный');
return[...new Set(out)]}
export const statesMd=(p:Project)=>'# Состояния блоков\n\n'+(p.sheets.flatMap(s=>s.blocks.map(b=>{const l=statesOf(b);return l.length?'## '+s.name+' / '+b.title+'\n'+l.map(x=>'- '+x).join('\n')+'\n':''})).filter(Boolean).join('\n')||'Интерактивных элементов нет\n');

/** Дополнительные разделы PDF-отчёта (S6): цель/ТЗ, карта сайта, статусы, попапы, квиз, вопросы, до/после, шаги, сроки.
 *  Каждый раздел = набор «атомов» фиксированной высоты, report.ts раскладывает их по страницам. */
import type {Project} from '../store';
import {buildMap} from './sitemap';
import {blockStat,diffProject} from './clientSummary';
import {cmWhen} from './comments';
import {audit} from './audit';
export interface XAtom{h:number;html:string;kw?:boolean}
export interface XSec{key:string;label:string;atoms:XAtom[]}
export const EXTRA:[string,string][]=[['goal','Цель и задачи текстов (ТЗ)'],['map','Карта сайта'],['audit','Что усилить для конверсии'],['status','Статусы блоков'],['popups','Попапы'],['quiz','Квиз: логика и расчёт'],['ask','Вопросы к заказчику'],['diff','Что изменилось (до/после)'],['next','Следующие шаги'],['terms','Сроки и стоимость']];
export const EXTRA_KEYS=EXTRA.map(x=>x[0]);
export interface XIn{keys:string[];next:string;terms:string;old?:{name:string;p:Project};lines:(t:string,n:number)=>string[];n:number;T:(s:string)=>string}
const esc=(s:unknown)=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'} as Record<string,string>)[c]);
const SN:Record<string,string>={ok:'Готов к согласованию',ask:'Есть вопросы',opt:'Опционально',new:'Новый',chg:'Изменён'};
const POS:Record<string,string>={c:'по центру',t:'сверху',b:'снизу',l:'слева',r:'справа'};
const ANI:Record<string,string>={fade:'плавно',zoom:'увеличение',up:'снизу вверх',down:'сверху вниз',left:'слева',right:'справа',none:'без анимации'};
export function extraSections(p:Project,o:XIn):XSec[]{
const H=(t:string):XAtom=>({h:52,kw:true,html:'<h2>'+esc(o.T(t))+'</h2>'});
const cap=(t:string):XAtom=>({h:28,kw:true,html:'<h4>'+esc(o.T(t))+'</h4>'});
const gap:XAtom={h:10,html:'<div style="height:10px"></div>'};
const P=(t:string,cls='',n=o.n):XAtom[]=>o.lines(o.T(t),n).map(l=>({h:17,html:'<div class="ln '+cls+'">'+esc(l)+'</div>'}));
const row=(cols:string,cells:string[],th=false):XAtom=>({h:24,html:'<div class="tr'+(th?' th':'')+'" style="grid-template-columns:'+cols+'">'+cells.map(c=>'<span>'+esc(o.T(c))+'</span>').join('')+'</div>'});
const none=()=>P('Пока нет данных для этого раздела.','nn');
const out:XSec[]=[];
for(const key of o.keys){
const a:XAtom[]=[];let label=EXTRA.find(x=>x[0]===key)?.[1]??key;
if(key==='goal'){a.push(H(label));
for(const s of p.sheets)for(const b of s.blocks){const g=b.goal?.trim(),t=b.text.trim();if(!g&&!t)continue;a.push(cap((s.kind==='popup'?'Попап: ':'')+s.name+' · '+b.title));if(g)a.push(...P('Задача текста: '+g));if(t)a.push(...P('Заметки: '+t,'nn'));a.push(gap)}
if(a.length===1)a.push(...none())}
else if(key==='map'){a.push(H(label));const m=buildMap(p);const nm=new Map(p.sheets.map(s=>[s.id,s.name]));
const C='1fr 70px 70px 70px 120px';a.push(row(C,['Страница','Блоков','Входов','Выходов','Статус'],true));
for(const n of m.nodes)a.push(row(C,[(n.popup?'Попап: ':'')+n.name,String(n.blocks),String(n.inn),String(n.out),n.reach?(n.quiz?'есть квиз':'—'):'недоступна']));
if(m.edges.length){a.push(gap,cap('Переходы'));for(const e of m.edges)a.push(...P('• '+(nm.get(e.from)||'?')+' → '+(nm.get(e.to)||'?')))}
if(m.warns.length){a.push(gap,cap('Замечания по структуре'));for(const w of m.warns)a.push(...P('• '+w.text))}}
else if(key==='audit'){a.push(H(label));const au=audit(p);for(const x of au)a.push(...P('• '+x.sheet+': '+x.text));if(!au.length)a.push(...P('Замечаний по воронке нет.'))}
else if(key==='status'){a.push(H(label));const C='30px 1fr 160px 90px';
for(const s of p.sheets){if(!s.blocks.length)continue;a.push({h:28,kw:true,html:'<h4>'+esc(o.T((s.kind==='popup'?'Попап: ':'')+s.name))+'</h4>'},row(C,['№','Блок','Статус','Вопросы'],true));
s.blocks.forEach((b,i)=>{const op=(b.cmt??[]).filter(c=>!c.done).length;a.push(row(C,[String(i+1),b.title,SN[blockStat(b)],op?op+' откр.':'—']))});a.push(gap)}
if(a.length===1)a.push(...none())}
else if(key==='popups'){a.push(H(label));const m=buildMap(p);const nm=new Map(p.sheets.map(s=>[s.id,s.name]));
for(const s of p.sheets.filter(x=>x.kind==='popup')){const c=s.pp||{};const from=m.edges.filter(e=>e.to===s.id).map(e=>nm.get(e.from)||'?');
a.push(cap(s.name),...P((c.w?'Ширина '+c.w+' px':'Ширина по макету')+' · положение '+(POS[c.pos||'c'])+' · анимация '+(ANI[c.an||'fade'])+(c.x0?' · без крестика':'')+(c.nc?' · не закрывается по фону':'')+' · блоков: '+s.blocks.length),...P('Открывается со страниц: '+(from.length?from.join(', '):'нигде не привязан')),gap)}
if(a.length===1)a.push(...none())}
else if(key==='quiz'){a.push(H(label));
for(const s of p.sheets)for(const b of s.blocks){const q=b.quiz;if(!q)continue;a.push(cap(s.name+' · '+b.title),...P('Вопросов: '+q.steps.length+(q.calc?.on?' · с расчётом стоимости':'')));
const nameOf=(id?:string)=>{if(!id)return'';if(id==='@end')return'конец (заявка)';const i=q.steps.findIndex(x=>x.id===id);return i>=0?'вопрос '+(i+1):id};
q.steps.forEach((st,i)=>{a.push(...P((i+1)+'. '+st.q+(st.multi?' (можно несколько)':'')+(st.go?' → '+nameOf(st.go):'')));
for(const op of st.opts)a.push(...P('   • '+op.t+(op.pr?' · '+(op.pr>0?'+':'')+op.pr:'')+(op.mu&&op.mu!==1?' · ×'+op.mu:'')+(op.go?' → '+nameOf(op.go):''),'nn'));
for(const r of st.rl??[])a.push(...P('   Если '+r.c.map(c=>{const si=q.steps.findIndex(x=>x.id===c.s);return(si>=0?'вопрос '+(si+1):c.s)+': «'+(q.steps[si]?.opts[c.o]?.t??'?')+'»'}).join(r.op==='or'?' ИЛИ ':' И ')+' → '+nameOf(r.go),'nn'))});
const c=q.calc;if(c?.on){a.push(cap('Расчёт цены'),...P('База '+c.base+' '+c.unit+' + цены ответов, умножить на множители'+(c.f?'; формула: '+c.f:'')),...P((c.spread?'Показывается «от–до» с разбросом ±'+c.spread+'%. ':'')+'Округление до '+c.round+(c.disc?'. Скидка '+c.disc+'%':'')+(c.live?'. Плашка «вживую»: '+c.liveText:'')))}
a.push(gap)}
if(a.length===1)a.push(...none())}
else if(key==='ask'){a.push(H(label));let n=0;
for(const s of p.sheets)for(const b of s.blocks)for(const c of b.cmt??[]){if(c.done)continue;n++;const m=c.msgs[0];a.push(...P('☐ '+n+'. '+s.name+' / '+b.title+': '+(m?.text||'')+(m?' ('+(m.by||'Автор')+', '+cmWhen(m.at)+')':'')))}
for(const s of p.sheets)for(const b of s.blocks)if(b.req==='opt')a.push(...P('☐ Нужен ли блок «'+b.title+'» ('+s.name+')? Он помечен как опциональный.'));
if(!a.length||a.length===1)a.push(...none())}
else if(key==='diff'){a.push(H(label+(o.old?' · с версией «'+o.old.name+'»':'')));
if(!o.old)a.push(...P('Выбери версию для сравнения в настройках отчёта.','nn'));
else{const d=diffProject(p,o.old.p);const T:[keyof typeof d,string][]=[['added','Добавлено'],['changed','Изменено'],['removed','Удалено']];let any=false;
for(const [k,t] of T)if(d[k].length){any=true;a.push(cap(t+' ('+d[k].length+')'));for(const x of d[k])a.push(...P('• '+x))}
if(!any)a.push(...P('Отличий нет.','nn'))}}
else if(key==='next'||key==='terms'){label=key==='next'?'Следующие шаги':'Сроки и стоимость';a.push(H(label));const t=(key==='next'?o.next:o.terms).trim();if(t)a.push(...P(t));else a.push(...P('Текст раздела пуст: заполни его во вкладке «Разделы».','nn'))}
else continue;
out.push({key,label,atoms:a})}
return out}

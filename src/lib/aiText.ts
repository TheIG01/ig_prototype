/** Тексты от ИИ: задание с пронумерованными текстами для любого чата → разбор ответа → замена на всех устройствах. */
import type {Project,El,Block} from '../store';
import {vList,vIdx,VL} from './variants';
import {screenKey} from './quiz';import type {QuizCfg,QEx} from './quiz';
import type {Dev} from './dev';
import {DEVS} from './dev';
import type {Lines} from './rich';

export interface TRow{n:number;sheetId:string;blockId:string;block:string;kind:string;text:string;ids:string[];devs:string[];part:string}
const KIND:Partial<Record<El['t'],string>>={text:'текст',btn:'кнопка',input:'поле',list:'список'};
const WORD=/[\p{L}₽%]/u;

/** все «холсты» блока: активный и остальные варианты, вкладки каждого из них. Объекты делят данные с проектом: правки попадают в слепки */
export interface Part{key:string;suf:string;b:Block;main:boolean}
export function blockParts(b:Block):Part[]{
const out:Part[]=[];
for(const [vi,v] of vList(b)){const vs=vi===vIdx(b)?'':', вариант '+VL[vi];
out.push({key:vi+'/m',suf:vs,b:v,main:true});
const t=v.tb;if(t)t.s.forEach((s,i)=>{if(s&&i!==t.a)out.push({key:vi+'/t'+i,suf:vs+', вкладка '+(i+1),b:{...v,els:s.els,h:s.h,lay:s.lay,tb:undefined,quiz:undefined},main:false})})}
return out}

/** тексты настроек квиза: [объект, поле]; выключенные экраны пропускаются */
type Ref=[Record<string,string>,string];
function quizRefs(c:QuizCfg):Ref[]{
const out:Ref[]=[];
const f=(o:unknown,...keys:string[])=>{const r=o as Record<string,string>|undefined;if(r)for(const k of keys)if(typeof r[k]==='string'&&WORD.test(r[k]))out.push([r,k])};
const arr=(a:string[]|undefined)=>{if(a)a.forEach((_,i)=>f(a,String(i)))};
const ex=(l?:QEx[])=>{for(const x of l??[]){f(x,'title');arr(x.items)}};
f(c,'title','sub','sticker','giftsTitle','counterStart','counterAfter','cardTitle','cardDef');arr(c.gifts);f(c.cons,'role');f(c.bonus,'text','done');f(c.txt,'next','back','skip');f(c.look,'badgeText');ex(c.exq);
for(const s of c.steps){f(s,'q','sub','tag','nx','msg','other','ph');for(const o of s.opts)f(o,'t','sub','bd');ex(s.ex)}
if(c.bridge.on){f(c.bridge,'q','msg');arr(c.bridge.opts);ex(c.bridge.ex)}
if(c.promo?.on)f(c.promo,'text','end');
f(c.phone,'title','sub','hint','cta','consent','remind','msg','matchTitle','timerText','stock','proof');ex(c.phone.ex);
if(c.load.on){f(c.load,'title','sub','counterText','doneTitle','cta');arr(c.load.lines);ex(c.load.ex)}
f(c.thanks,'title','text','msg','cta','copy');arr(c.thanks.steps);ex(c.thanks.ex);
for(const r of c.results??[])f(r,'title','text','cta');
return out}

/** свои элементы квиза на других экранах (на текущем они лежат в самом блоке) */
const ovParts=(q:QuizCfg)=>{const cur=screenKey(q,q.view);return Object.entries(q.ov??{}).filter(([k])=>k!==cur)};

/** один и тот же текст на разных устройствах — одна строка; одинаковые тексты в разных местах блока — разные (по порядку чтения) */
export function collectTexts(pr:Project,only?:string|null):TRow[]{
const rows:TRow[]=[];
for(const sh of pr.sheets){if(only&&sh.id!==only)continue;
for(const b of sh.blocks){
const add=(part:string,block:string,kind:string,text:string,ids:string[],devs:string[])=>{const r:TRow={n:0,sheetId:sh.id,blockId:b.id,block,kind,text,ids,devs,part};rows.push(r);return r};
/* кнопки вкладок повторяются в каждом этапе: берём их только из первого */
const dup=(d:Dev,e:El)=>{if(!e.tg||!b.sv?.tab||b.sv.x)return false;for(const o of sh.blocks){if(o===b)return false;if(o.sv?.g===b.sv.g&&!o.sv.x&&o.els[d].some(q=>q.tg===e.tg&&q.text===e.text))return true}return false};
const canvas=(part:string,title:string,c:Block,skip:(d:Dev,e:El)=>boolean,dv?:Dev[])=>{const map=new Map<string,TRow>();
for(const d of DEVS){if(dv&&!dv.includes(d))continue;
const seen=new Map<string,number>();
const es=(c.els[d]??[]).filter(e=>KIND[e.t]&&!e.hid&&WORD.test(e.text)&&!skip(d,e)).sort((a,z)=>Math.round(a.y/8)-Math.round(z.y/8)||a.x-z.x);
for(const e of es){const i=seen.get(e.text)??0;seen.set(e.text,i+1);const k=i+'|'+e.text;
const r=map.get(k);
if(r){r.ids.push(e.id);if(!r.devs.includes(d))r.devs.push(d)}else map.set(k,add(part,title,KIND[e.t]!,e.text,[e.id],[d]))}}};
for(const p of blockParts(b)){const c=p.b,title=b.title+p.suf,q=c.quiz;
if(q){for(const [o,k] of quizRefs(q))add(p.key,title,'квиз',o[k],[],[...DEVS]);
canvas(p.key,title,c,(_d,e)=>!!e.qz,c.dv);
for(const [key,ov] of ovParts(q))canvas(p.key+'/o'+key,title,{...c,els:ov as Block['els']},()=>false,c.dv)}
else canvas(p.key,title,c,p.key===vIdx(b)+'/m'?dup:()=>false,c.dv);
if(c.tb&&!c.tb.hd&&!q)c.tb.n.forEach((t,i)=>{if(WORD.test(t))add(p.key,title,'вкладка',t,[String(i)],[...DEVS])});
if(p.main)for(const [k,kind] of FM){const t=c.fm?.[k];if(t&&WORD.test(t))add(p.key,title,kind,t,[k],[...DEVS])}}}}
rows.forEach((r,i)=>{r.n=i+1});
return rows}
const FM=[['consent','согласие'],['thanks','спасибо']] as const;

/** блоки, которые ИИ может предложить убрать. Этапы одной группы идут одной строкой; каркас страницы и формы не трогаем */
export interface Unit{n:number;title:string;ids:string[]}
const FIXED=/^(Шапка|Подвал|Юридическое|1 экран|Квиз|Форма заявки|Остались вопросы)/i;
export function dropUnits(pr:Project):Unit[]{
const out:Unit[]=[];
for(const sh of pr.sheets){if(sh.kind==='popup'||/спасибо|политика/i.test(sh.name))continue;
const groups=new Map<string,Unit>();
for(const b of sh.blocks){if(FIXED.test(b.title))continue;
const g=b.sv&&!b.sv.x?b.sv.g:undefined;const u=g?groups.get(g):undefined;
if(u){u.ids.push(b.id);continue}
const x={n:out.length+1,title:b.title,ids:[b.id]};out.push(x);if(g)groups.set(g,x)}}
return out}
/** строки «УБРАТЬ Б3» (можно несколько номеров в строке) */
export function parseDrop(answer:string):Set<number>{
const s=new Set<number>();
for(const line of answer.split(/\r?\n/))if(/^[\s*-]*УБРАТЬ/i.test(line))for(const x of line.matchAll(/[БB]\s*(\d+)/gi))s.add(+x[1]);
return s}

export function textPrompt(rows:TRow[],brief:string,units:Unit[]=[]):string{
const drop=units.length?`\nЛИШНИЕ БЛОКИ:\nСначала реши, какие блоки этому клиенту не нужны (нечем наполнить или не подходят нише). Убирай только явно лишние. Для каждого напиши отдельной строкой «УБРАТЬ Б3» в начале ответа, внутри того же блока кода. Тексты убранных блоков не пиши, их номера пропусти.\n${units.map(u=>'Б'+u.n+' '+u.title).join('\n')}\n`:'';
let last='';
const body=rows.map(r=>{const head=r.blockId+r.block!==last?'\n## Блок «'+r.block+'»\n':'';last=r.blockId+r.block;
const dv=r.devs.includes('desktop')?'':r.devs.includes('tablet')?', версия для планшета':', версия для телефона';
return head+'['+r.n+'] ('+r.kind+dv+', до '+Math.max(12,Math.ceil(r.text.length*1.15))+' зн.) '+r.text.replace(/\n/g,'\\n')}).join('\n');
return`Ты сильный маркетолог и копирайтер. Перепиши тексты прототипа сайта под клиента. Сейчас в нём тексты-образцы: сохраняй роль каждой строки, меняй смысл под клиента.

О КЛИЕНТЕ:
${brief.trim()||'(не заполнено)'}

ПРАВИЛА:
- Русский язык, конкретно и без штампов.
- Не выдумывай цифры, отзывы, имена, гарантии и сертификаты: чего нет в описании клиента, пиши в квадратных скобках, например [срок], [имя].
- Не превышай лимит знаков.
- Строки «версия для телефона/планшета» — это сокращённые копии текстов того же блока: смысл и цены должны совпадать с основными.
- \\n внутри строки означает перенос, сохраняй его. Знаки | и вставки в фигурных скобках тоже сохраняй.
- Ответь только строками вида «[номер] новый текст», все номера по порядку, одним блоком кода, без пояснений.
${drop}
ТЕКСТЫ:
${body}`}

/** строки «[12] текст»; всё остальное (пояснения, ```) пропускается */
export function parseTexts(answer:string):Map<number,string>{
const m=new Map<number,string>();
for(const line of answer.split(/\r?\n/)){const x=line.match(/^\s*(?:[-*]\s+)?\**\[(\d+)\]\**\s*(?:\((?:текст|кнопка|поле|список|вкладка|квиз|согласие|спасибо)[^)]*\)\s*)?(.*?)\s*$/);
if(x&&x[2])m.set(+x[1],x[2].replace(/\\n/g,'\n'))}
return m}

const setText=(e:El,t:string)=>{if(e.text===t)return;
if(e.rt){const rt:Lines=t.split('\n').map((s,i)=>{const l=e.rt![i];return s?[l&&l.length===1?{...l[0],t:s}:{t:s}]:[]});
if(rt.some(l=>l.some(p=>Object.keys(p).length>1)))e.rt=rt;else delete e.rt}
e.text=t};

/** замена в черновике проекта; возвращает число заполненных строк. Квизы с новыми текстами настроек попадают в quizzes: их макет надо пересобрать */
export function applyTexts(pr:Project,rows:TRow[],ans:Map<number,string>,quizzes?:Set<Block>):number{
let n=0;const refs=new Map<QuizCfg,Ref[]>();const taken=new Set<string>();
for(const r of rows){const t=ans.get(r.n);if(t===undefined)continue;
const sh=pr.sheets.find(s=>s.id===r.sheetId);const b=sh?.blocks.find(x=>x.id===r.blockId);if(!sh||!b)continue;
const [vi,kind,...rest]=r.part.split('/');const p=blockParts(b).find(x=>x.key===vi+'/'+kind);if(!p)continue;
const c=p.b;let hit=false;
if(r.kind==='квиз'){const q=c.quiz;if(!q)continue;
let l=refs.get(q);if(!l){l=quizRefs(q);refs.set(q,l)}
/* одинаковые строки квиза заменяются по очереди: каждая строка берёт следующее место */
const i=l.findIndex(([o,k],j)=>o[k]===r.text&&!taken.has(r.blockId+vi+':'+j));
if(i>=0){taken.add(r.blockId+vi+':'+i);l[i][0][l[i][1]]=t;hit=true;quizzes?.add(c)}}
else if(r.kind==='вкладка'){const i=+r.ids[0];if(c.tb&&c.tb.n[i]===r.text){c.tb.n[i]=t;hit=true}}
else if(r.kind==='согласие'||r.kind==='спасибо'){const k=r.ids[0] as 'consent'|'thanks';if(c.fm&&c.fm[k]===r.text){c.fm[k]=t;hit=true}}
else{const ov=rest.length?c.quiz?.ov?.[rest.join('/').slice(1)]:undefined;if(rest.length&&!ov)continue;
const els=(ov??c.els) as Block['els'];const ids=new Set(r.ids);
for(const d of DEVS)for(const e of els[d]??[]){if(!ids.has(e.id))continue;
hit=true;
if(e.tg&&b.sv?.tab&&!b.sv.x)for(const o of sh.blocks)if(o!==b&&o.sv?.g===b.sv.g&&!o.sv.x)for(const q of o.els[d])if(q.tg===e.tg&&q.text===r.text)setText(q,t);
setText(e,t)}}
if(hit)n++}
return n}

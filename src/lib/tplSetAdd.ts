// Вставка набора страниц из библиотеки: блоки добавляются по очереди обычным addBlock,
// поэтому всё, что умеет вставка одного блока (авто-лейаут, вкладки, квиз), работает и здесь.
import {useStore} from '../store';
import {toast} from './toast';
import type {PageSet} from './tplGoals';
import {setCount} from './tplGoals';

const S=()=>useStore.getState();
const blocksNow=()=>{const g=S();return g.data?.projects.find(p=>p.id===g.projectId)?.sheets.find(x=>x.id===g.sheetId)?.blocks??[]};
const pl=(n:number,f:[string,string,string])=>{const a=n%100,b=n%10;return n+' '+(a>10&&a<15?f[2]:b===1?f[0]:b>1&&b<5?f[1]:f[2])};

/** блоки по очереди после блока after (без after: в конец листа); возвращает число вставленных блоков и шагов отмены */
function addList(names:string[],after?:string){
let a=after,blocks=0,ops=0;
for(const n of names){
const before=blocksNow();const len0=before.length;const i=a?before.findIndex(x=>x.id===a):-1;const at=i>=0?i:len0-1;
S().addBlock(n,{after:a});
const now=blocksNow();const k=now.length-len0;
if(k<=0)continue;
blocks+=k;ops++;a=now[at+k]?.id??a}
return{blocks,ops}}

/** добавляет набор: одна страница идёт в текущий лист, несколько создают новые листы. Возвращает число добавленных блоков */
export function runPageSet(set:PageSet,after?:string):number{
let blocks=0,ops=0,sheets=0,first='';
if(set.pages.length===1){const r=addList(set.pages[0].blocks,after);blocks=r.blocks;ops=r.ops}
else for(const p of set.pages){
const list=S().data?.projects.find(x=>x.id===S().projectId)?.sheets??[];
/* пустой открытый лист занимаем первой страницей набора, чтобы не оставалась пустая «Главная» */
const cur=list.find(x=>x.id===S().sheetId);
if(!first&&cur&&!cur.blocks.length&&cur.kind==='page'&&(p.kind??'page')==='page'){first=cur.id;const r=addList(p.blocks);blocks+=r.blocks;ops+=r.ops;continue}
const had=list.length;
S().addSheet(p.name,p.kind??'page');
const now=S().data?.projects.find(x=>x.id===S().projectId)?.sheets.length??0;
if(now<=had)break;
sheets++;ops++;if(!first)first=S().sheetId??'';
const r=addList(p.blocks);blocks+=r.blocks;ops+=r.ops}
if(first)S().setSheet(first);
if(!blocks)return 0;
toast(`Добавлено: ${pl(blocks,['блок','блока','блоков'])}`+(sheets?` на ${pl(sheets,['новом листе','новых листах','новых листах'])}`:` из набора «${set.label}»`),{label:'Отменить',run:()=>{for(let i=0;i<ops;i++)S().undo()}},8000);
return blocks}

export const setLabel=(s:PageSet)=>s.pages.length>1?`Создать ${pl(s.pages.length,['страницу','страницы','страниц'])} и ${pl(setCount(s),['блок','блока','блоков'])}`:`Добавить все блоки (${setCount(s)}) на страницу`;

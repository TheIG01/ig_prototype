// Экземпляры шаблона блока (1.90): слоты, предпросмотр различий и массовое «Обновить во всех экземплярах».
// Элемент связан с шаблоном ключом ti (id элемента в момент сохранения шаблона), поля слота (sl) сохраняют содержимое экземпляра.
import type {Data,Block,BlockTpl,El} from '../store';
import {fresh,blockExtras,EXTRA_KEYS} from './tplCore';
import {normalizeQuiz} from './quiz';
import {DEVS} from './dev';
import type {Dev} from './dev';

/** поля, которые слот сохраняет у экземпляра: содержимое, а не вид */
export const SLOT_KEYS=['text','rt','lt','go','ln','ic'] as const;
/** блочные настройки, которые остаются у экземпляра */
const KEEP_BLOCK=['fm','goal'] as const;

const clone=<T,>(v:T):T=>JSON.parse(JSON.stringify(v)) as T;
const lh=(e:El)=>e.t==='line'?0:e.h;
const plain=(e:El)=>{const o={...e} as Record<string,unknown>;delete o.id;delete o.ti;for(const k of SLOT_KEYS)delete o[k];return JSON.stringify(o)};

export interface InstRef{pid:string;pname:string;sid:string;sname:string;bid:string;title:string}
export interface InstDiff extends InstRef{add:number;del:number;chg:number;keep:number;own:number;approx:boolean;same:boolean;outdated:boolean}
interface Merged{els:Record<Dev,El[]>;add:number;del:number;chg:number;keep:number;own:number;approx:boolean}

/** сколько слотов в шаблоне (по ПК) */
export const slotCount=(t:BlockTpl)=>t.els.desktop.filter(e=>e.sl).length;
export const slotsIn=(b:Block)=>b.els.desktop.filter(e=>e.sl).length;
export const isOutdated=(t:BlockTpl,b:Block)=>(t.rev??0)>(b.tr??0);

/** собрать экземпляр заново из шаблона, не трогая содержимое слотов и элементы, добавленные самим пользователем */
function merge(t:BlockTpl,b:Block):Merged{
const f=fresh(t.els);const out={} as Record<Dev,El[]>;let add=0,del=0,chg=0,keep=0,own=0,approx=false;
for(const d of DEVS){
const old=b.els[d];const res:El[]=[];const used=new Set<El>();
const pos=!old.some(e=>e.ti);if(pos&&old.length)approx=true;
const by=new Map<string,El>();if(!pos)for(const e of old)if(e.ti)by.set(e.ti,e);
f[d].forEach((ne,i)=>{
let o:El|undefined;
if(pos){const c=old[i];if(c&&c.t===ne.t)o=c}else if(ne.ti)o=by.get(ne.ti);
if(!o){add++;res.push(ne);return}
used.add(o);
if(ne.sl){for(const k of SLOT_KEYS){const v=(o as unknown as Record<string,unknown>)[k];const n=ne as unknown as Record<string,unknown>;if(v===undefined)delete n[k];else n[k]=clone(v)}keep++}
if(plain(o)!==plain(ne))chg++;
res.push(ne)});
const keys=new Set(f[d].map(e=>e.ti).filter(Boolean));
for(const o of old){if(used.has(o))continue;if(pos||(o.ti&&!keys.has(o.ti))){del++}else{own++;res.push(o)}}
out[d]=res}
return{els:out,add,del,chg,keep,own,approx}}

/** все блоки проекта, сделанные из шаблона (наборы вкладок не считаются) */
export function instances(d:Data,tplId:string):{ref:InstRef;b:Block}[]{
const out:{ref:InstRef;b:Block}[]=[];
for(const p of d.projects)for(const s of p.sheets)for(const b of s.blocks)if(b.tp===tplId)out.push({ref:{pid:p.id,pname:p.name,sid:s.id,sname:s.name,bid:b.id,title:b.title},b});
return out}

/** предпросмотр: что изменится в каждом экземпляре */
export function impact(d:Data,tplId:string):InstDiff[]{
const t=d.blockTpls.find(x=>x.id===tplId);if(!t||t.set)return[];
return instances(d,tplId).map(({ref,b})=>{const m=merge(t,b);const hd=DEVS.some(x=>b.h[x]!==Math.max(t.h[x],...m.els[x].map(e=>e.y+lh(e))));
return{...ref,add:m.add,del:m.del,chg:m.chg,keep:m.keep,own:m.own,approx:m.approx,outdated:isOutdated(t,b),same:!m.add&&!m.del&&!m.chg&&!hd}})}

/** применить шаблон к выбранным экземплярам (bids), вернуть сколько блоков обновлено; меняет черновик Data */
export function applyAll(d:Data,tplId:string,bids:string[]):number{
const t=d.blockTpls.find(x=>x.id===tplId);if(!t||t.set)return 0;
const only=new Set(bids);let n=0;
for(const{b}of instances(d,tplId)){if(!only.has(b.id))continue;
const m=merge(t,b);
const keep:Record<string,unknown>={};for(const k of KEEP_BLOCK)if((b as unknown as Record<string,unknown>)[k]!==undefined)keep[k]=(b as unknown as Record<string,unknown>)[k];
const quiz=b.quiz;
for(const k of EXTRA_KEYS)delete (b as unknown as Record<string,unknown>)[k];
Object.assign(b,blockExtras(t),keep);
if(quiz)b.quiz=quiz;else if(t.quiz)b.quiz=normalizeQuiz(clone(t.quiz));
for(const dv of DEVS){b.els[dv]=m.els[dv];b.h[dv]=Math.max(t.h[dv],...m.els[dv].map(e=>e.y+lh(e)))}
b.tr=t.rev??0;n++}
return n}

/** слоты: все тексты и кнопки блока или снять все */
export function slotAll(b:Block,mode:'text'|'none'){
for(const d of DEVS)for(const e of b.els[d]){if(mode==='none'){delete e.sl;continue}if(e.t==='text'||e.t==='btn'||e.t==='input')e.sl=1}}

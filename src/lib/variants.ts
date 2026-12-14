import type {Block,VarSnap} from '../store';
/** Варианты блока (до 5). Активный вариант = сами поля блока (так работают просмотр, экспорт, отчёты без правок).
 *  Остальные лежат слепками в b.vr[i] (null на месте активного). b.va — номер активного, b.vn — свои названия. */
export const VMAX=5;
export const VL='ABCDE';
/** поля, которые у каждого варианта свои (содержимое, адаптив dv, триггеры rv/rd/stk, квиз); title, sv, an, cmt общие */
export const VK=['text','goal','req','bg','pd','tm','quiz','dv','h','els','lay','guides','fo','fm','tr','tp','stk','rv','rd','tb'] as const;
const cl=<T,>(x:T):T=>x===undefined?x:JSON.parse(JSON.stringify(x)) as T;
export const vSnap=(b:Block):VarSnap=>{const o:Record<string,unknown>={};const r=b as unknown as Record<string,unknown>;for(const k of VK)if(r[k]!==undefined)o[k]=cl(r[k]);return o as VarSnap};
export const vLoad=(b:Block,s:VarSnap)=>{const r=b as unknown as Record<string,unknown>;const q=s as unknown as Record<string,unknown>;for(const k of VK)delete r[k];for(const k of VK)if(q[k]!==undefined)r[k]=cl(q[k])};
export const vCount=(b:Block)=>b.vr?.length??1;
export const vIdx=(b:Block)=>b.va??0;
export const vName=(b:Block,i:number)=>b.vn?.[i]||'Вариант '+VL[i];
/** то же без глубокого копирования: общие ссылки на данные слепка (для быстрого поиска; замены в черновике попадают в сам слепок) */
export function vRaw(b:Block,i:number):Block{const s=b.vr?.[i];if(!s||i===vIdx(b))return b;const o={...b} as unknown as Record<string,unknown>;for(const k of VK)delete o[k];Object.assign(o,s);delete o.vr;delete o.va;delete o.vn;return o as unknown as Block}
/** все варианты блока по очереди: [номер, блок] */
export const vList=(b:Block):[number,Block][]=>Array.from({length:vCount(b)},(_,i)=>[i,vRaw(b,i)]);
/** блок «как будто выбран вариант i», без изменения данных: для превью, экспорта и отчётов */
export function vView(b:Block,i:number):Block{if(!b.vr||i===vIdx(b)||!b.vr[i])return b;const o={...b} as unknown as Record<string,unknown>;for(const k of VK)delete o[k];Object.assign(o,cl(b.vr[i] as unknown as Record<string,unknown>));delete o.vr;delete o.va;delete o.vn;return o as unknown as Block}
export const vAll=(b:Block):{i:number;name:string;on:boolean;b:Block}[]=>Array.from({length:vCount(b)},(_,i)=>({i,name:vName(b,i),on:i===vIdx(b),b:vView(b,i)}));

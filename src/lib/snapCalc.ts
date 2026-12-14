/** Привязка «как в Figma»: одинаковые зазоры между соседями и расстояния до ближайших элементов. Чистые функции без зависимостей. */
export interface Bx{x:number;y:number;w:number;h:number}
/** Если слева и справа (сверху и снизу) есть соседи, элемент встаёт ровно посередине между ними: зазоры равны */
export function gapSnap(m:Bx,others:Bx[],T:number):{x?:number;y?:number}{
const out:{x?:number;y?:number}={};
const ovY=(o:Bx)=>o.y<m.y+m.h&&o.y+o.h>m.y,ovX=(o:Bx)=>o.x<m.x+m.w&&o.x+o.w>m.x;
let L:Bx|undefined,R:Bx|undefined,U:Bx|undefined,D:Bx|undefined;
for(const o of others){
if(ovY(o)){if(o.x+o.w<=m.x+1&&(!L||o.x+o.w>L.x+L.w))L=o;if(o.x>=m.x+m.w-1&&(!R||o.x<R.x))R=o}
if(ovX(o)){if(o.y+o.h<=m.y+1&&(!U||o.y+o.h>U.y+U.h))U=o;if(o.y>=m.y+m.h-1&&(!D||o.y<D.y))D=o}}
if(L&&R){const x=Math.round((L.x+L.w+R.x-m.w)/2);if(Math.abs(x-m.x)<T)out.x=x}
if(U&&D){const y=Math.round((U.y+U.h+D.y-m.h)/2);if(Math.abs(y-m.y)<T)out.y=y}
return out}
/** ближайшая цель привязки в пределах T, иначе запасное значение */
export function nearest(v:number,ts:number[],T:number,fb:number):number{let b=T,r=fb;for(const t of ts)if(Math.abs(t-v)<b){b=Math.abs(t-v);r=Math.round(t)}return r}

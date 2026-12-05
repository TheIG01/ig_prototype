const SKIP=new Set(['id','text','nm','title','goal','tp']);
/** заменяет цвет old на nw везде внутри obj (элементы, фон блока, тени, квиз), регистр не важен; возвращает число замен */
export function recolor(o:unknown,old:string,nw:string):number{
let n=0;const lo=old.toLowerCase();
const walk=(x:unknown):void=>{
if(Array.isArray(x)){x.forEach((v,i)=>{if(typeof v==='string'&&v.toLowerCase()===lo){(x as unknown[])[i]=nw;n++}else walk(v)});return}
if(x&&typeof x==='object'){const r=x as Record<string,unknown>;for(const k of Object.keys(r)){if(SKIP.has(k))continue;const v=r[k];if(typeof v==='string'){if(v.toLowerCase()===lo){r[k]=nw;n++}}else walk(v)}}};
walk(o);return n}

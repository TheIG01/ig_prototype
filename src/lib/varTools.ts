import type {Block,El} from '../store';
import {DEVS,FW} from './dev';import type {Dev} from './dev';import {smallTap} from './tidy';
const vis=(b:Block,d:Dev)=>b.els[d].filter(e=>!e.hid);
const words=(a:El[])=>a.reduce((n,e)=>n+((e.text??'').match(/[\p{L}\p{N}]+/gu)?.length??0),0);
const byPos=(a:El,b:El)=>a.y-b.y||a.x-b.x;
/** простая проверка понятными словами */
export function health(b:Block,d:Dev):{ok:boolean;t:string}[]{const a=vis(b,d),out:{ok:boolean;t:string}[]=[];
const btn=a.filter(e=>e.t==='btn').sort(byPos)[0];
out.push(btn?{ok:true,t:'Есть кнопка'}:{ok:false,t:'Нет кнопки: человеку некуда нажать'});
if(btn&&d==='mobile'&&btn.y>640)out.push({ok:false,t:'Кнопку не видно без прокрутки'});
const w=words(a);out.push({ok:w<=120,t:w<=120?'Читается быстро ('+w+' сл.)':'Много текста ('+w+' сл.)'});
const s=a.filter(e=>smallTap(e,d)).length;if(s)out.push({ok:false,t:'Мелкие кнопки и поля: '+s});
const o=a.filter(e=>(e.t==='text'||e.t==='btn'||e.t==='input')&&(e.x<0||e.x+e.w>FW[d]+1||e.y+e.h>b.h[d]+1)).length;
out.push({ok:!o,t:o?'Вылезает за край: '+o:'Ничего не вылезает'});return out}
/** чем вариант отличается от выбранного */
export function diff(v:Block,cur:Block,d:Dev):string{const a=vis(v,d),c=vis(cur,d),r:string[]=[];
const dw=words(a)-words(c);if(dw)r.push((dw>0?'+':'−')+Math.abs(dw)+' сл.');
const dh=v.h[d]-cur.h[d];if(Math.abs(dh)>20)r.push(dh>0?'выше на '+dh:'ниже на '+-dh);
const n=(x:El[],t:string)=>x.filter(e=>e.t===t).length;
for(const [t,l] of [['btn','кнопок'],['img','картинок'],['input','полей']] as const){const k=n(a,t)-n(c,t);if(k)r.push(l+' '+(k>0?'+':'−')+Math.abs(k))}
return r.join(' · ')||'только расположение или мелкие правки'}
/** тексты из from в макет to: заголовок к заголовку (по размеру шрифта), кнопка к кнопке */
export function carryTexts(to:Block,from:Block){for(const d of DEVS)for(const t of ['text','btn','input'] as const){
const sort=(x:El,y:El)=>t==='text'?(y.fs??16)-(x.fs??16)||byPos(x,y):byPos(x,y);
const s=vis(from,d).filter(e=>e.t===t&&e.text?.trim()).sort(sort);
to.els[d].filter(e=>e.t===t&&!e.hid&&!e.lk&&e.text?.trim()).sort(sort).forEach((e,i)=>{const x=s[i];if(x){e.text=x.text;delete e.rc}})}}

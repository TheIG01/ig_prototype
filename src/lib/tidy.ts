import type {El} from '../store';
import {FW} from './dev';import type {Dev} from './dev';
/** «Навести порядок»: элементы в пределах холста, читаемый шрифт, поля на телефоне, кнопки под палец. Ничего не наезжает: кнопка растёт, только если рядом есть место */
const hit=(a:El,x:number,y:number,w:number,h:number)=>a.x<x+w&&a.x+a.w>x&&a.y<y+h&&a.y+a.h>y;
export const tapMin=(d:Dev)=>d==='desktop'?40:44;
export const smallTap=(e:El,d:Dev)=>(e.t==='btn'||e.t==='input')&&e.w>=120&&e.h>=32&&e.h<tapMin(d);
export function tidy(els:El[],d:Dev,H:number):El[]{const W=FW[d];
const out=els.map(e=>{if(e.lk||e.hid||e.rot)return e;const n={...e};
if(n.fs&&n.fs<12&&n.t!=='rect')n.fs=12;
if(n.t==='text'||n.t==='btn'||n.t==='input'){if(n.w>W)n.w=W;if(n.x<0)n.x=0;if(n.x+n.w>W)n.x=W-n.w;
if(d==='mobile'&&n.t!=='text'&&n.w>300&&(n.x<16||n.x+n.w>W-16)){n.x=16;n.w=W-32}}return n});
return out.map(e=>{if(e.lk||e.hid||e.rot||!smallTap(e,d))return e;const h=tapMin(d),y=e.y-Math.floor((h-e.h)/2);
if(y<0||y+h>H)return e;
const bad=out.some(o=>o.id!==e.id&&!o.hid&&hit(o,e.x,y,e.w,h)&&!(o.x<=e.x&&o.y<=y&&o.x+o.w>=e.x+e.w&&o.y+o.h>=y+h));
return bad?e:{...e,y,h}})}

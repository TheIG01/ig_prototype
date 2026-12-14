/** Карта сайта (1.63): собирается из ссылок кнопок и текстов. Листы это узлы, переходы между ними это рёбра. */
import type {Project} from '../store';
import {DEVS} from '../store';
import {linkOf,parseLink,spanLinks} from './rich';import {vList,vIdx,VL} from './variants';

export interface MapEdge{from:string;to:string;via:string[]}
export interface MapNode{id:string;name:string;popup:boolean;depth:number;reach:boolean;inn:number;out:number;blocks:number;quiz:number;vars:number}
export interface MapWarn{kind:'orphan'|'broken'|'empty';sheetId:string;text:string;fx?:{bid:string;eid:string};fxs?:{bid:string;eid:string;label:string}[]}
export interface MapBtn{sid:string;sname:string;bid:string;eid:string;label:string}
export interface SiteMap{nodes:MapNode[];edges:MapEdge[];warns:MapWarn[];cols:number;empties:MapBtn[]}

export function buildMap(pr:Project):SiteMap{
const sheets=pr.sheets;const byId=new Map(sheets.map(s=>[s.id,s]));const blockSheet=new Map<string,string>();
for(const s of sheets)for(const b of s.blocks)blockSheet.set(b.id,s.id);
const anSheet=new Map<string,string>();for(const s of sheets)for(const b of s.blocks)if(b.an)anSheet.set(b.an,s.id);const emB=new Map<string,MapBtn[]>();
const em=new Map<string,MapEdge>();const warns:MapWarn[]=[];const seen=new Set<string>();const empty=new Map<string,Set<string>>();
for(const s of sheets)for(const b0 of s.blocks)for(const [vi,b] of vList(b0))for(const d of DEVS){if(b.dv&&!b.dv.includes(d))continue;const vs=vi===vIdx(b0)?'':' · вариант '+VL[vi];
for(const e of b.els[d]){if(e.hid)continue;
const ls:string[]=[];const own=linkOf(e);if(own!==undefined)ls.push(own);for(const x of spanLinks(e))ls.push(x.h);
const label=(e.text||'').trim().replace(/\s+/g,' ').slice(0,40)||'элемент';
for(const raw of ls){const l=parseLink(raw);if(!l||!l.v.trim())continue;
const hv=l.k==='url'&&l.v.trim().charAt(0)==='#'?l.v.trim().slice(1):'';if(l.k!=='sheet'&&l.k!=='block'&&!hv)continue;
const to=hv?(byId.has(hv)?hv:blockSheet.get(hv)??anSheet.get(hv)):l.k==='sheet'?(byId.has(l.v)?l.v:undefined):blockSheet.get(l.v);
const key=s.id+'|'+b.id+'|'+e.id.replace(/^.*?_/,'')+'|'+label+'|'+raw;
if(!to){const k='x|'+key;if(!seen.has(k)){seen.add(k);warns.push({kind:'broken',sheetId:s.id,...(raw===own&&!vs?{fx:{bid:b.id,eid:e.id}}:{}),text:'«'+label+'» в блоке «'+b.title+vs+'» ведёт на удалённую '+(l.k==='sheet'?'страницу':'часть сайта')})}continue}
if(to===s.id&&l.k==='block')continue;
const k=s.id+'>'+to;let ed=em.get(k);if(!ed){ed={from:s.id,to,via:[]};em.set(k,ed)}
const v='«'+label+'» · '+b.title+vs;if(!ed.via.includes(v))ed.via.push(v)}
if(e.t==='btn'&&!ls.some(r=>{const l=parseLink(r);return !!l&&!!l.v.trim()})){let set=empty.get(s.id);if(!set){set=new Set();empty.set(s.id,set)}set.add(label);const L=emB.get(s.id)??[];if(!vs&&!L.some(x=>x.label===label)){L.push({sid:s.id,sname:s.name,bid:b.id,eid:e.id,label});emB.set(s.id,L)}}}}
for(const s of sheets)for(const b of s.blocks)for(const r of b.quiz?.results??[]){const u=(r.url||'').trim();if(u.charAt(0)!=='#')continue;const h=u.slice(1);const to=byId.has(h)?h:blockSheet.get(h)??anSheet.get(h);const nm='Результат квиза «'+(r.title||'').slice(0,24)+'» · '+b.title;
if(!to){warns.push({kind:'broken',sheetId:s.id,text:'Результат квиза в блоке «'+b.title+'» ведёт на несуществующую часть сайта ('+u+')'});continue}if(to===s.id)continue;const k=s.id+'>'+to;let ed=em.get(k);if(!ed){ed={from:s.id,to,via:[]};em.set(k,ed)}if(!ed.via.includes(nm))ed.via.push(nm)}
const edges=[...em.values()];
const root=sheets.find(s=>s.kind!=='popup')??sheets[0];const depth=new Map<string,number>();
if(root){depth.set(root.id,0);const q=[root.id];while(q.length){const c=q.shift() as string;for(const e of edges)if(e.from===c&&!depth.has(e.to)){depth.set(e.to,(depth.get(c) as number)+1);q.push(e.to)}}}
const nodes:MapNode[]=sheets.map(s=>({id:s.id,name:s.name,popup:s.kind==='popup',depth:depth.get(s.id)??-1,reach:depth.has(s.id),inn:edges.filter(e=>e.to===s.id&&e.from!==s.id).length,out:edges.filter(e=>e.from===s.id&&e.to!==s.id).length,blocks:s.blocks.length,quiz:s.blocks.filter(b=>!!b.quiz).length,vars:s.blocks.reduce((a,b)=>a+(b.vr?b.vr.length-1:0),0)}));
const mx=Math.max(0,...nodes.map(n=>n.depth));
for(const n of nodes)if(!n.reach)n.depth=mx+1;
for(const n of nodes)if(!n.reach)warns.unshift({kind:'orphan',sheetId:n.id,text:(n.popup?'Попап':'Страница')+' «'+n.name+'» недоступна: на неё не ведёт ни одна ссылка от первой страницы'});
for(const s of sheets){const set=empty.get(s.id);if(set&&set.size)warns.push({kind:'empty',sheetId:s.id,fxs:(emB.get(s.id)??[]).slice(0,4),text:'Кнопки без ссылки на листе «'+s.name+'»: '+[...set].slice(0,4).map(x=>'«'+x+'»').join(', ')+(set.size>4?' и ещё '+(set.size-4):'')})}
const cols=nodes.some(n=>!n.reach)?mx+2:mx+1;
return{nodes,edges,warns,cols,empties:[...emB.values()].flat()}}

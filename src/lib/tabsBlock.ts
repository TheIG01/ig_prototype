import type {Block,El,TabCfg,TabSnap} from '../store';
import {FW} from './dev';import type {Dev} from './dev';import {uid} from './uid';import {fresh} from './tplCore';
/** Блок-контейнер «Табы»: ОДИН блок, внутри N вкладок (до 12), у каждой свой холст на каждое устройство.
 *  Активная вкладка = сами поля блока (h, els, lay, guides), остальные лежат слепками в b.tb.s[i] (null на месте активной).
 *  Вид: tabs | acc | slider | steps. В экспорте контейнер раскрывается в обычные блоки со вкладками (tbExpand). */
export const TMAX=12;
export const TKIND:Record<TabCfg['k'],string>={tabs:'Табы',acc:'Аккордеон',slider:'Слайдер',steps:'Шаги'};
export const TK=['h','els','lay','guides'] as const;
const DV:Dev[]=['desktop','tablet','mobile'];
const cl=<T,>(x:T):T=>x===undefined?x:JSON.parse(JSON.stringify(x)) as T;
export const tSnap=(b:Block):TabSnap=>{const o:Record<string,unknown>={};const r=b as unknown as Record<string,unknown>;for(const k of TK)if(r[k]!==undefined)o[k]=cl(r[k]);return o as unknown as TabSnap};
export const tLoad=(b:Block,s:TabSnap)=>{const r=b as unknown as Record<string,unknown>;const q=s as unknown as Record<string,unknown>;for(const k of TK)delete r[k];for(const k of TK)if(q[k]!==undefined)r[k]=cl(q[k])};
export const tCount=(b:Block)=>b.tb?.n.length??0;
export const tName=(b:Block,i:number)=>b.tb?.n[i]?.trim()||'Вкладка '+(i+1);
/** пустая вкладка: та же высота, без элементов */
export const tEmpty=(b:Block):TabSnap=>({h:{...b.h},els:{desktop:[],tablet:[],mobile:[]}});
/** копия вкладки с новыми id элементов */
export const tCopy=(s:TabSnap):TabSnap=>{const c=cl(s);if(c.els)c.els=fresh(c.els);return c};
export function mkTabs(b:Block,k:TabCfg['k']){b.tb={k,n:['Вкладка 1','Вкладка 2','Вкладка 3'],a:0,s:[null,tEmpty(b),tEmpty(b)]}}
/** блок «как будто активна вкладка i» без изменения данных */
export function tView(b:Block,i:number):Block{const t=b.tb;if(!t)return b;const o={...b} as unknown as Record<string,unknown>;delete o.tb;if(i!==t.a&&t.s[i]){for(const k of TK)delete o[k];Object.assign(o,cl(t.s[i] as unknown as Record<string,unknown>))}return o as unknown as Block}
/** все вкладки по очереди: [номер, блок] */
export const tList=(b:Block):[number,Block][]=>Array.from({length:tCount(b)},(_,i)=>[i,tView(b,i)]);

const bt=(id:string,x:number,y:number,w:number,h:number,text:string,o:Partial<El>):El=>({id,t:'btn',x,y,w,h,text,...o});
/** контейнер → обычные блоки со вкладками (для просмотра, HTML, PNG, отчёта) */
export function tbExpand(bs:Block[]):Block[]{return bs.flatMap(b=>b.tb&&b.tb.n.length>1&&!b.quiz?expand(b):[b])}
function expand(b:Block):Block[]{const t=b.tb!,n=t.n.length;const own=!!t.hd;const g=t.g||'tb_'+b.id;const out:Block[]=[];
const base=(i:number,suf:string,v:Block):Block=>{const o={...v} as Block;o.id=out.length?b.id+'~'+suf:b.id;if(out.length){delete o.an;delete o.stk;delete o.rv;delete o.rd;delete o.cmt;delete o.vr;delete o.va;delete o.vn}else if(o.cmt)o.cmt=o.cmt.map(c=>c);delete o.tb;return o};
if(t.k==='acc'&&!own){for(let i=0;i<n;i++){const gi=g+'_'+i;const v=tView(b,i);const hh={} as Record<Dev,number>;const he={} as Record<Dev,El[]>;
for(const d of DV){const W=FW[d],p=d==='mobile'?12:40;hh[d]=68;he[d]=[bt(b.id+'~a'+i+d,p,8,W-2*p,52,(i===t.a?'':'')+tName(b,i),{fs:d==='mobile'?15:18,al:'l',tg:gi+':1:t',...(i===0?{dc:1}:{}),sk:'t'+i})]}
const H=base(i,'h'+i,{...v,title:b.title+' · '+tName(b,i),h:hh,els:he,lay:undefined,guides:undefined} as Block);H.pd=undefined;out.push(H);
const B=base(i,'b'+i,{...v,title:b.title+' · '+tName(b,i)+' (содержимое)'} as Block);B.sv={v:'tb',g:gi,i:1,n:2,tab:true};out.push(B)}return out}
for(let i=0;i<n;i++){const v=tView(b,i);const els={} as Record<Dev,El[]>;const h={} as Record<Dev,number>;
for(const d of DV){const W=FW[d],mob=d==='mobile',p=mob?12:40;let hd=0,ft=0;const add:El[]=[];const H0=v.h[d];
if(!own&&(t.k==='tabs'||t.k==='steps')){const cols=mob?Math.min(n,3):Math.min(n,6),rows=Math.ceil(n/cols),gap=8,tw=(W-2*p-gap*(cols-1))/cols;hd=rows*52+20;
for(let k=0;k<n;k++)add.push(bt(b.id+'~t'+i+'_'+k+d,p+(k%cols)*(tw+gap),12+Math.floor(k/cols)*52,tw,44,(t.k==='steps'?(tw<95?String(k+1):(k+1)+'. '+tName(b,k)):tName(b,k)),{fs:tw<110?12:14,...(k===i?{acc:true}:{}),tg:g+':'+k,sk:'t'+k}));
if(t.k==='steps'&&i<n-1){ft=64;add.push(bt(b.id+'~n'+i+d,W-p-160,hd+H0+10,160,44,'Далее →',{acc:true,fs:14,tg:g+':'+(i+1)}))}}
if(!own&&t.k==='slider'){ft=56;add.push(bt(b.id+'~l'+i+d,8,H0/2-22,44,44,'‹',{fs:20,tg:g+':'+((i+n-1)%n)}),bt(b.id+'~r'+i+d,W-52,H0/2-22,44,44,'›',{fs:20,tg:g+':'+((i+1)%n)}));
const tot=n*12+(n-1)*10;for(let k=0;k<n;k++)add.push(bt(b.id+'~d'+i+'_'+k+d,(W-tot)/2+k*22,H0+22,12,12,'',{fs:1,r:6,...(k===i?{acc:true}:{}),tg:g+':'+k}))}
els[d]=[...v.els[d].map(e=>hd?{...e,y:e.y+hd}:e),...add];h[d]=H0+hd+ft}
const o=base(i,'t'+i,{...v,h,els,lay:undefined,guides:undefined} as Block);o.sv={v:'tb',g,i,n,tab:true};if(i>0)o.title=b.title+' · '+tName(b,i);out.push(o)}
return out}
/** «Объединить в один блок»: этапы одной группы (sv) → вкладки одного блока-контейнера. Кнопки вкладок остаются в самих этапах (hd) */
export function mergeStages(bl:Block[],b:Block):boolean{const sv=b.sv;if(!sv||!sv.tab||b.tb)return false;const g=sv.g;
const st=bl.filter(x=>x.sv?.g===g&&x.sv.tab&&!x.sv.x).sort((p,q)=>p.sv!.i-q.sv!.i);if(st.length<2)return false;
const first=st[0];const nm=st.map((x,i)=>{const e=first.els.desktop.find(q=>q.tg===g+':'+i);const t=(e?.text||'').replace(/^\d+\.\s*/,'').trim();return t&&!/^\d+$/.test(t)?t.slice(0,40):'Этап '+(i+1)});
const snaps=st.map(x=>tCopy(tSnap(x)));const keep=first;
tLoad(keep,snaps[0]);keep.tb={k:'tabs',n:nm,a:0,s:[null,...snaps.slice(1)],g,hd:1};delete keep.sv;keep.title=(first.title||'Этапы').replace(/\s*[·—-]\s*(этап|шаг)?\s*1\b.*$/i,'')||'Этапы';
for(const x of st.slice(1)){const i=bl.indexOf(x);if(i>=0)bl.splice(i,1)}return true}
export const newTabId=()=>uid();

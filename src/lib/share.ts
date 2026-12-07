// One renderer for everything the client sees: in-app preview (iframe), downloadable HTML, PDF report (print).
import type {Project} from '../store';
import type {Dev} from './dev';import {artHtml,resolve,styleCss,lineAttr} from './art';import type {El} from '../store';import {quizFrame} from './quiz';import type {QuizCfg} from './quiz';import {typo} from './typo';import {isRich,richHtml,parseLink,hrefOf,escH,RICH_CSS} from './rich';import {getUi} from './ui';import CMP_CSS from './forms.css?raw';import {cmNums,cmWhen} from './comments';
/** quizFrame вставляется в страницу как QF (см. buildHtml) */
declare const QF:(c:unknown,s:unknown,d:string)=>{h:number;els:{id:string;t:string;x:number;y:number;w:number;h:number;text:string;fs?:number;b?:boolean;al?:string;c?:string;fill?:string;stroke?:string;sw?:number;r?:number;op?:number;role?:string;qa?:string;qz?:1;hid?:1}[];kinds:string[];ln:number};
/** Runs inside the generated page, so it must not reference anything outside itself. */
function runtime(){
type E={id:string;t:string;x:number;y:number;w:number;h:number;text:string;fs?:number;b?:boolean;al?:string;acc?:boolean;go?:string;lk?:string;a?:string;k?:string;tg?:string;dc?:1;hid?:1;qz?:1;act?:{k:'show'|'hide'|'toggle';target:string};h0?:1};
type B={id:string;title:string;text:string;sv?:{g:string;i:number;tab:boolean};dv?:string[];fb?:1;th?:string;cm?:{n:number;dev:string;x:number;y:number;done?:1;ln:string[]}[];h:Record<string,number>;els:Record<string,E[]>;quiz?:{auto:boolean;steps:{multi?:boolean;skip?:boolean;max?:number;auto?:0|1}[];phone:{mins:number};load:{lines:string[];ms?:number;auto?:boolean}}};
type QS={pos:number;ans:number[][];phone:string;consent:boolean;err:string;li:number;t0:number};
const qs:Record<string,QS>={};const qst=(b:B):QS=>qs[b.id]||(qs[b.id]={pos:0,ans:[],phone:'',consent:true,err:'',li:0,t0:0});
const geo=(b:B)=>{if(b.quiz){const o=QF(b.quiz,qst(b),dev);return{h:o.h,els:(o.els as unknown as E[]).filter(e=>!e.hid)}}return{h:b.h[dev],els:b.els[dev].filter(e=>!e.hid)}};
type S={id:string;name:string;kind:string;blocks:B[];pp?:{w?:number;r?:number;ov?:number;oc?:string;bl?:number;pos?:string;an?:string;ms?:number;sh?:number;bg?:string;x0?:number;nc?:number;pd?:number}};
type Nt={id:string;sheet:string;block:string;dev:string;x:number;y:number;text:string;by:string;at:number};
const P=JSON.parse(document.getElementById('d')!.textContent||'{}') as {name:string;sheets:S[]};
const app=document.getElementById('app') as HTMLElement;
const mode=document.body.getAttribute('data-mode');
const FW:Record<string,number>={desktop:1440,tablet:768,mobile:390};
const esc=(s:unknown)=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'} as Record<string,string>)[c]);
let dev=document.body.getAttribute('data-start')||(innerWidth<600?'mobile':innerWidth<1000?'tablet':'desktop');
const firstPage=P.sheets.find(s=>s.kind!=='popup')||P.sheets[0];
let sid=firstPage?firstPage.id:'';let hist:string[]=[];let pop='';let hint=true;const tabs:Record<string,number>={};let cmOn=true;let fade=false;const sc:Record<string,number>={};let pins:{y0:number;y1:number;e:E;b:B}[]=[];let lastW=innerWidth;let nm=false;let nts:Nt[]=[];const NK='igp.n.'+P.name;if(mode==='proto'&&parent===window){try{const q=JSON.parse(localStorage.getItem(NK)||'[]');if(Array.isArray(q))nts=q as Nt[]}catch{nts=[]}}
const vis=(b:B)=>!b.sv||!b.sv.tab||(tabs[b.sv.g]||0)===b.sv.i;
const dflC:Record<string,Record<string,number>>={};
const tabAt=(g:string)=>{if(tabs[g]!==undefined)return tabs[g];let m=dflC[dev];if(!m){m=dflC[dev]={};for(const s of P.sheets)for(const b of s.blocks)for(const e of (b.els as unknown as Record<string,E[]>)[dev]||[])if(e.dc&&e.tg)m[e.tg.split(':')[0]]=+e.tg.split(':')[1]}return m[g]||0};
const ids:Record<string,boolean>={};for(const s of P.sheets)ids[s.id]=true;
const cur=()=>P.sheets.find(s=>s.id===sid)||P.sheets[0];
const kq=(e:E&{fill?:string;stroke?:string;sw?:number;r?:number;op?:number;c?:string;role?:string})=>(e.fill?'background:'+(e.fill==='none'?'transparent':e.fill)+';':'')+(e.stroke?'border-color:'+(e.stroke==='none'?'transparent':e.stroke)+';':'')+(e.sw!==undefined?'border-width:'+e.sw+'px;border-style:'+(e.sw?'solid':'none')+';':'')+(e.r!==undefined?'border-radius:'+e.r+'px;':'')+(e.op!==undefined&&e.op<1?'opacity:'+e.op+';':'')+(e.c?'color:'+e.c+';':'')+'';
const qel=(e0:E,dy:number,bid:string)=>{const e=e0 as E&{qa?:string;fill?:string;stroke?:string;sw?:number;r?:number;op?:number;c?:string};const qa=e.qa||'';const clk=!!qa&&!/^(timer|load|phone|spin)/.test(qa);
if(qa==='spin')return '<div class="el qspin" style="left:'+e.x+'px;top:'+(e.y+dy)+'px;width:'+e.w+'px;height:'+e.h+'px;border-width:'+(e.sw||3)+'px;border-top-color:'+(e.stroke||'#0F172A')+'"></div>';
const st='left:'+e.x+'px;top:'+(e.y+dy)+'px;width:'+e.w+'px;height:'+e.h+'px;'+(e.fs?'font-size:'+e.fs+'px;':'')+(e.b?'font-weight:700;':'')+(e.al==='c'?'text-align:center;justify-content:center;':e.al==='r'?'text-align:right;justify-content:flex-end;':'')+kq(e);
const at=(qa?' data-qa="'+qa+'" data-qb="'+bid+'"':'');if(qa==='phone')return '<input class="el input qin" type="tel" inputmode="tel" autocomplete="tel" style="'+st+'"'+at+' placeholder="'+esc(e.text)+'" value="'+esc(qfind(bid)?qst(qfind(bid) as B).phone:'')+'">';
return '<div class="el '+e.t+(clk?' qk':'')+'" style="'+st+'"'+at+'>'+esc(e.text)+'</div>'};
const el=(e:E,dy:number)=>{const go=!!(e.go&&ids[e.go])||!!e.lk;const tp=e.tg?e.tg.split(':'):null;const on=!!tp&&tabAt(tp[0])===+tp[1];const chip=!!tp&&tp[0].indexOf('ch_')===0;const cb=!tp&&!e.a&&e.t==='text'&&e.text.charAt(0)==='☐';
const st='left:'+e.x+'px;top:'+((e.t==='line'?e.y-6:e.y)+dy)+'px;width:'+e.w+'px;height:'+(e.t==='line'?12:e.h)+'px;'+(e.h0?'display:none;':'')+(e.fs?'font-size:'+e.fs+'px;':'')+(e.b?'font-weight:700;':'')+(e.al==='c'?'text-align:center;justify-content:center;':e.al==='r'?'text-align:right;justify-content:flex-end;':'')+(e.k||'');
const big=e.t==='btn'&&!tp&&e.w>=180&&e.h>=44;return '<div class="el '+e.t+(go?' go':'')+(big?' big':'')+(cb?' cb':'')+(tp?' tg'+(chip?' chip':'')+(on?' tgon':''):'')+'" style="'+st+'"'+(cb?' role="checkbox" tabindex="0" aria-checked="false"':'')+(chip?' role="radio" tabindex="0" aria-checked="'+on+'"':'')+' data-el="'+esc(e.id)+'"'+(e.act?' data-action="'+e.act.k+'" data-target="'+esc(e.act.target)+'"':'')+(e.go&&ids[e.go]?' data-go="'+e.go+'"':'')+(e.lk||'')+(tp?' data-tg="'+esc(e.tg||'')+'"':'')+'>'+(e.t==='line'?'<i'+(e.a||'')+'></i>':e.a?e.a:esc(e.text))+'</div>'};
const box=(blocks:B[])=>{let y=0,x0=1e9,x1=0,y0=1e9,y1=0;for(const b of blocks){if(b.dv&&b.dv.indexOf(dev)<0)continue;const g=geo(b);for(const e of g.els){x0=Math.min(x0,e.x);x1=Math.max(x1,e.x+e.w);y0=Math.min(y0,y+e.y);y1=Math.max(y1,y+e.y+e.h)}y+=g.h}return x1>x0?{x0:x0-24,x1:x1+24,y0:y0-24,y1:y1+24}:{x0:0,x1:FW[dev],y0:0,y1:y}};
const frame=(blocks:B[],k:number,lines:boolean,c?:{x0:number;x1:number;y0:number;y1:number})=>{let y=0,inner='';
for(const b of blocks){if(b.dv&&b.dv.indexOf(dev)<0)continue;const g=geo(b);const h=g.h;const eh=g.els.map(e=>b.quiz&&e.qz?qel(e,y,b.id):el(e,y)).join('');inner+=(b.fb&&!b.quiz?'<div class="fb" data-fb="'+b.id+'"'+(b.th?' data-th="'+esc(b.th)+'"':'')+'>'+eh+'</div>':eh)+((cmOn||mode==='report')&&b.cm?b.cm.filter(c=>c.dev===dev).map(c=>'<i class="cmk'+(c.done?' dn':'')+'" data-t="'+esc(c.ln.join(' · '))+'" style="left:'+c.x+'px;top:'+(y+c.y)+'px">'+c.n+'</i>').join(''):'')+(mode==='proto'&&parent===window?nts.filter(n=>n.block===b.id&&n.dev===dev).map(n=>'<i class="cmk nt" data-t="'+esc((n.by||'Заметка')+': '+n.text)+'" style="left:'+n.x+'px;top:'+(y+n.y)+'px">'+(nts.indexOf(n)+1)+'</i>').join(''):'');y+=h;if(lines)inner+='<i class="bd" style="top:'+y+'px"></i>'}
const cx=c?c.x0:0,cy=c?c.y0:0,cw=c?c.x1-c.x0:FW[dev],ch=c?c.y1-c.y0:y;
return '<div class="fw" style="width:'+cw*k+'px;height:'+ch*k+'px"><div class="fi" style="width:'+FW[dev]+'px;height:'+y+'px;transform:translate('+(-cx*k)+'px,'+(-cy*k)+'px) scale('+k+')">'+inner+'</div></div>'};
const cml=(b:B)=>{const a=(b.cm||[]).filter(c=>c.dev===dev);return a.length?'<ul class="cl">'+a.map(c=>'<li class="'+(c.done?'dn':'')+'"><b>'+c.n+'.</b> '+esc(c.ln.join(' · '))+(c.done?' (решено)':'')+'</li>').join('')+'</ul>':''};
const POSL:Record<string,string>={c:'по центру',t:'сверху',b:'снизу',l:'слева',r:'справа'};
/** попап в PDF-отчёте: страница-фон, затемнение и окно в том положении, размере и стиле, что заданы в настройках листа */
const repPop=(s:S,k:number)=>{const q=s.pp||{};const bl=s.blocks.filter(b=>(!b.dv||b.dv.indexOf(dev)>=0)&&vis(b));if(!bl.length)return '';const c=box(bl);const pd=q.pd??16;const kk=Math.min(Math.min(FW[dev]-2*pd,q.w||720)/(c.x1-c.x0),1)*k;const sw=FW[dev]*k;const th=Math.max((c.y1-c.y0)*kk+2*pd*k,sw*(dev==='desktop'?.5:dev==='tablet'?.9:1.6));
const ws='border-radius:'+(q.r??16)*k+'px;box-shadow:'+SHD[q.sh??1]+(q.bg?';background:'+q.bg:'');
const cap='Окно: '+(POSL[q.pos||'c']||'по центру')+' · ширина '+(q.w||720)+' px · затемнение '+(q.ov??45)+'%'+(q.bl?' · размытие '+q.bl+' px':'')+(q.x0?' · без крестика':'')+(q.nc?' · не закрывается по фону':'');
return '<figure><figcaption>'+esc(cap)+'</figcaption><div class="rps" style="width:'+sw+'px;min-height:'+th+'px;padding:'+pd*k+'px;place-items:'+(ALN[q.pos||'c']||'center')+'"><div class="rpb"'+(q.bl?' style="filter:blur('+q.bl*k+'px)"':'')+'></div><div class="rpo" style="background:'+rgba(q.oc||'#0F172A',(q.ov??45)/100)+'"></div><div class="pp rpw" style="'+ws+'">'+frame(bl,kk,false,c)+(q.x0?'':'<i class="rpx">×</i>')+'</div></div></figure>'};
const report=()=>{const k=dev==='desktop'?980/1440:dev==='tablet'?.85:1;const notes=document.body.getAttribute('data-notes')==='1';
app.innerHTML='<section class="cover"><h1>'+esc(P.name)+'</h1><p>Прототип · '+dev+' '+FW[dev]+' px · '+new Date().toLocaleDateString('ru-RU')+'</p></section>'+
P.sheets.map(s=>'<section><h2>'+(s.kind==='popup'?'Попап: ':'Страница: ')+esc(s.name)+'</h2>'+(s.kind==='popup'?repPop(s,k)+s.blocks.filter(b=>(!b.dv||b.dv.indexOf(dev)>=0)&&(cml(b)||(notes&&b.text.trim()))).map(b=>'<div class="rpn"><b>'+esc(b.title)+'</b>'+cml(b)+(notes&&b.text.trim()?'<p class="nt">'+esc(b.text)+'</p>':'')+'</div>').join(''):s.blocks.filter(b=>!b.dv||b.dv.indexOf(dev)>=0).map((b,i)=>'<figure><figcaption>'+(i+1)+'. '+esc(b.title)+'</figcaption>'+frame([b],k,false)+cml(b)+(notes&&b.text.trim()?'<p class="nt">'+esc(b.text)+'</p>':'')+'</figure>').join(''))+'</section>').join('')};
const cmBtn=()=>{const n=cur().blocks.reduce((a,b)=>a+(b.cm?b.cm.length:0),0);return n?'<button data-act="cm" class="'+(cmOn?'on':'')+'">Комментарии: '+n+'</button>':''};
const ntBtn=()=>mode==='proto'&&parent===window?'<button data-act="nt" class="'+(nm?'on':'')+'">Заметка</button>'+(nts.length?'<button data-act="ntdl">Скачать заметки: '+nts.length+'</button>':''):'';
const nsave=()=>{try{localStorage.setItem(NK,JSON.stringify(nts))}catch{/* память недоступна */}};
const ntDl=()=>{const o={kind:'igp-notes',v:1,project:P.name,at:Date.now(),notes:nts};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a.download='client-notes-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
const ntOpen=(cx:number,cy:number,fi:HTMLElement)=>{const sh=cur();const r=fi.getBoundingClientRect();const k=r.width/FW[dev]||1;const X=(cx-r.left)/k,Y=(cy-r.top)/k;let y=0,hit:B|undefined,y0=0,hh=0;
for(const b of sh.blocks.filter(vis)){if(b.dv&&b.dv.indexOf(dev)<0)continue;const h=geo(b).h;if(Y>=y||!hit){hit=b;y0=y;hh=h}y+=h}
if(!hit)return;const hb:B=hit;const old=document.getElementById('nf');if(old)old.remove();
const f=document.createElement('div');f.id='nf';f.innerHTML='<b>Заметка к этому месту</b><textarea rows="3" maxlength="2000" placeholder="Напиши, что поправить"></textarea><input maxlength="40" placeholder="Твоё имя"><div><button data-nf="ok">Сохранить</button><button data-nf="no">Отмена</button></div>';document.body.appendChild(f);
const ta=f.querySelector('textarea') as HTMLTextAreaElement,ni=f.querySelector('input') as HTMLInputElement;try{ni.value=localStorage.getItem('igp.cn')||''}catch{/* память недоступна */}ta.focus();
f.addEventListener('click',ev=>{const a=(ev.target as HTMLElement).closest('[data-nf]');if(!a)return;if(a.getAttribute('data-nf')==='ok'){const text=ta.value.trim();if(!text){ta.focus();return}const by=ni.value.trim().slice(0,40);try{localStorage.setItem('igp.cn',by)}catch{/* память недоступна */}
nts.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),sheet:sh.id,block:hb.id,dev,x:Math.round(Math.max(0,Math.min(FW[dev],X))),y:Math.round(Math.max(0,Math.min(hh,Y-y0))),text:text.slice(0,2000),by,at:Date.now()});nsave();f.remove();render()}else f.remove()})};
document.addEventListener('click',e=>{if(!nm||mode==='report')return;const t=e.target as HTMLElement;if(!t||!t.closest||t.closest('.cmk')||t.closest('#nf'))return;const fi=t.closest('main .fi') as HTMLElement|null;if(!fi)return;e.preventDefault();e.stopPropagation();ntOpen(e.clientX,e.clientY,fi)},true);
const bar=()=>'<header><button data-act="back"'+(hist.length||pop||parent!==window?'':' disabled')+'>‹ Назад</button><b>'+esc(P.name)+'</b><span>'+esc(cur().name)+'</span><i class="sp"></i><nav>'+
['desktop','tablet','mobile'].map(d=>'<button data-dev="'+d+'" class="'+(d===dev?'on':'')+'">'+(d==='desktop'?'Desktop':d==='tablet'?'Tablet':'Mobile')+'</button>').join('')+'</nav>'+cmBtn()+ntBtn()+'<button data-act="hint" class="'+(hint?'on':'')+'">Подсветка ссылок</button></header>';
const mainBtn=(b:B):E|undefined=>{if(b.quiz)return undefined;const a=b.els.mobile.filter(e=>e.t==='btn'&&!e.tg&&e.text);return a.find(e=>e.acc)||a.sort((p,q)=>q.w*q.h-p.w*p.h)[0]};
const rgba=(h:string,a:number)=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return 'rgba(15,23,42,'+a+')';const n=parseInt(m[1],16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')'};
const SHD=['none','0 10px 30px rgba(15,23,42,.25)','0 24px 64px rgba(15,23,42,.45)'];
const ALN:Record<string,string>={c:'center',t:'start center',b:'end center',l:'center start',r:'center end'};
/** попап с настройками листа: ширина, углы, затемнение, размытие, положение, анимация, тень, фон, крестик */
const popHtml=(ps:S)=>{const q=ps.pp||{};const pd=q.pd??16,ms=q.ms??240,an=q.an||'up';const c=box(ps.blocks.filter(vis));
const k=Math.min(Math.min(innerWidth-2*pd,q.w||720)/(c.x1-c.x0),1);
const ovs='background:'+rgba(q.oc||'#0F172A',(q.ov??45)/100)+';padding:'+pd+'px;place-items:'+(ALN[q.pos||'c']||'center')+';animation-duration:'+Math.min(ms,400)+'ms'+(q.bl?';backdrop-filter:blur('+q.bl+'px);-webkit-backdrop-filter:blur('+q.bl+'px)':'');
const pps='border-radius:'+(q.r??16)+'px;box-shadow:'+SHD[q.sh??1]+(q.bg?';background:'+q.bg:'')+';animation:'+(an==='none'?'none':'pa-'+an+' '+ms+'ms cubic-bezier(.2,.8,.2,1)');
return '<div class="ov" data-act="close"'+(q.nc?' data-nc="1"':'')+' style="'+ovs+'"><div class="pp" role="dialog" aria-modal="true" aria-label="'+esc(ps.name)+'" style="'+pps+'">'+frame(ps.blocks.filter(vis),k,false,c)+(q.x0?'':'<button class="x" data-act="close" aria-label="Закрыть">×</button>')+'</div></div>'};
const proto=()=>{const W=FW[dev];const w=Math.min(innerWidth-(innerWidth>700?48:0),W);const sh=cur();const ps=pop?P.sheets.find(s=>s.id===pop):undefined;
pins=[];if(dev==='mobile'&&sh){let y=0;for(const b of sh.blocks.filter(vis)){if(b.dv&&b.dv.indexOf(dev)<0)continue;const g=geo(b);const e=mainBtn(b);if(e)pins.push({y0:y,y1:y+g.h,e,b});y+=g.h}}
app.className=(hint?'hint':'')+(nm?' nmode':'');
app.innerHTML=bar()+'<main'+(fade?' class="fd"':'')+'>'+(sh?frame(sh.blocks.filter(vis),w/W,false):'')+'</main><div class="pin" id="pin"></div>'+(ps?popHtml(ps):'')};
const pinUpd=()=>{const pn=document.getElementById('pin');if(!pn)return;const fi=document.querySelector('.fi') as HTMLElement|null;if(!fi||!pins.length||pop){if(pn)pn.className='pin';return}
const r=fi.getBoundingClientRect();const k=r.width/FW[dev];const vb=innerHeight;const mid=vb*.55;let hit:typeof pins[0]|undefined;
for(const p of pins){const t=r.top+p.y0*k,b=r.top+p.y1*k;if(t<mid&&b>mid){hit=p;break}}
if(!hit){pn.className='pin';return}
const bt=r.top+(hit.y0+hit.e.y)*k,bb=bt+hit.e.h*k;const seen=bt>=0&&bb<=vb-8;
const key=hit.e.text+'|'+(hit.e.go||'')+'|'+(hit.e.lk||'')+'|'+(hit.e.tg||'')+'|'+hit.b.id;if(pn.getAttribute('data-k')!==key){pn.setAttribute('data-k',key);pn.innerHTML='<button class="pb"'+(hit.b.fb?' data-fbid="'+hit.b.id+'"':'')+(hit.e.go&&ids[hit.e.go]?' data-go="'+hit.e.go+'"':'')+(hit.e.lk||'')+(hit.e.tg?' data-tg="'+esc(hit.e.tg)+'"':'')+'>'+esc(hit.e.text)+'</button>'}
pn.className='pin'+(seen&&hit!==pins[0]?'':' on')};
const render=()=>{if(mode==='report')report();else{proto();fade=false;pinUpd();tmTick();qtick()}};
let raf=0;const tick=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(mode!=='report')pinUpd()})};
let tt=0;const toast=(m:string,ms=1800)=>{let n=document.getElementById('tt');if(!n){n=document.createElement('div');n.id='tt';document.body.appendChild(n)}n.textContent=m;n.className='on';clearTimeout(tt);tt=window.setTimeout(()=>{n!.className=''},ms)};
/* квиз: шаги, ответы, телефон, загрузка и таймер работают по настройкам блока */
const qfind=(bid:string)=>{for(const s of P.sheets)for(const b of s.blocks)if(b.id===bid)return b;return undefined};
const qkinds=(b:B)=>QF(b.quiz,qst(b),dev).kinds;
/* «Подбор»: каждые ms миллисекунд проверяется ещё один пункт, потом готовый экран и переход дальше (или кнопка, если авто-переход выключен) */
const qload=(b:B)=>{const S=qst(b);S.li=0;const ms=Math.max(300,(b.quiz&&b.quiz.load.ms)||900);const iv=setInterval(()=>{if(qkinds(b)[S.pos]!=='load'){clearInterval(iv);return}const N=QF(b.quiz,S,dev).ln;if(S.li<N){S.li++;render();return}clearInterval(iv);if(b.quiz&&b.quiz.load.auto!==false){const p=S.pos;setTimeout(()=>{if(qst(b).pos===p&&qkinds(b)[p]==='load'){S.pos++;S.li=0;render()}},Math.max(1400,Math.round(ms*1.6)))}},ms)};
const qadv=(b:B)=>{const S=qst(b);S.pos++;S.err='';const k=qkinds(b)[S.pos];if(k==='phone'&&!S.t0)S.t0=Date.now();if(k==='load')qload(b);render()};
const qact=(bid:string,act:string)=>{const b=qfind(bid);if(!b||!b.quiz)return;const S=qst(b);const kinds=qkinds(b);const kind=kinds[S.pos];const nq=b.quiz.steps.length;
if(act.indexOf('o:')===0){const i=+act.slice(2);const sp=kind==='q'?b.quiz.steps[S.pos]:null;const multi=!!sp&&!!sp.multi;const a=S.ans[S.pos]||[];if(multi&&sp&&sp.max&&a.indexOf(i)<0&&a.length>=sp.max){S.err='max';render();return}S.ans[S.pos]=multi?(a.indexOf(i)>=0?a.filter(x=>x!==i):a.concat(i)):[i];S.err='';render();const au=sp&&sp.auto!==undefined?!!sp.auto:b.quiz.auto;if(!multi&&au)setTimeout(()=>{if(qst(b).pos===S.pos)qact(bid,'next')},320);return}
if(act==='next'){if(kind==='load'){S.pos++;S.li=0;S.err='';render();return}if(!(S.ans[S.pos]&&S.ans[S.pos].length)){S.err='sel';render();return}qadv(b);return}
if(act==='skip'){S.ans[S.pos]=[];qadv(b);return}
if(act==='back'){if(S.pos>0){S.pos--;S.err='';render()}return}
if(act.indexOf('tab:')===0){const i=+act.slice(4);if(i<=S.pos&&i<nq&&S.pos<nq){S.pos=i;S.err='';render()}return}
if(act==='consent'){S.consent=!S.consent;S.err='';render();return}
if(act==='submit'){if(S.phone.replace(/\D/g,'').length<10){S.err='phone';render();return}if(!S.consent){S.err='consent';render();return}qadv(b);return}
if(act==='restart'){delete qs[bid];render()}};
const qtick=()=>{document.querySelectorAll('[data-qa^="timer:"]').forEach(n=>{const b=qfind(n.getAttribute('data-qb')||'');if(!b||!b.quiz)return;const S=qst(b);if(!S.t0)S.t0=Date.now();const mins=+((n.getAttribute('data-qa')||'').split(':')[1])||b.quiz.phone.mins;const left=Math.max(0,mins*60-Math.floor((Date.now()-S.t0)/1000));const v=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');n.textContent=(n.textContent||'').replace(/\d+:\d\d/,v)})};
setInterval(qtick,1000);
/* таймеры (компонент «Таймер»): считают по часам посетителя. dur хранит старт в браузере, open стартует с открытия страницы, until до даты, daily до часа каждый день, cycle по кругу */
const T0=Date.now();const tmMem:Record<string,number>={};
const tmGet=(id:string,set?:number):number=>{const k='igp.t.'+P.name+'.'+id;try{if(set!==undefined){localStorage.setItem(k,String(set));return set}return +(localStorage.getItem(k)||0)}catch{if(set!==undefined)tmMem[k]=set;return tmMem[k]||0}};
function tmTick(){if(mode==='report')return;document.querySelectorAll('[data-cp="timer"]').forEach(n=>{const g=(a:string)=>n.getAttribute(a)||'';const md=g('data-tm'),m=Math.max(1,+g('data-mn')||15)*60,id=g('data-id'),now=Date.now(),te=g('data-te');let left=m;
if(md==='until'){const t=g('data-un')?new Date(g('data-un')).getTime():NaN;left=isFinite(t)?Math.floor((t-now)/1000):m}
else if(md==='daily'){const hm=g('data-dt').split(':');const d=new Date(now);d.setHours(+hm[0]||0,+hm[1]||0,0,0);let t=d.getTime();if(t<=now)t+=864e5;left=Math.floor((t-now)/1000)}
else{let st=md==='open'?T0:tmGet(id);if(!st){st=now;tmGet(id,now)}const el=Math.floor((now-st)/1000);
if(md==='cycle')left=m-(el%m);else{left=m-el;if(left<=0&&te==='restart'){tmGet(id,now);left=m}}}
const end=left<=0;left=Math.max(0,left);const root=n as HTMLElement;
root.classList.toggle('ended',end&&te==='text');const tx=root.querySelector('.cp-te');if(tx)(tx as HTMLElement).hidden=!(end&&te==='text');if(te==='hide')root.style.visibility=end?'hidden':'';
const tf=g('data-tf');const d=Math.floor(left/86400),h=Math.floor(left%86400/3600),mi=Math.floor(left%3600/60),s=left%60;
const p=(v:number)=>String(Math.floor(v)).padStart(2,'0');
const v:Record<string,string>={d:p(d),h:p(h),m:p(mi),s:p(s)};const sh:Record<string,boolean>={d:false,h:false,m:true,s:true};
if(tf==='ms'){v.m=p(left/60)}else if(tf==='hms'){v.h=p(left/3600);sh.h=true}else{const full=tf==='dhms';sh.d=full||d>0;sh.h=full||d>0||h>0}
let first=true;(['d','h','m','s']).forEach(u=>{const sg=root.querySelector('.cp-tu[data-u="'+u+'"]') as HTMLElement|null;if(!sg)return;const b=sg.querySelector('b');if(b&&b.textContent!==v[u])b.textContent=v[u];sg.hidden=!sh[u];if(sh[u]){if(first){sg.setAttribute('data-f','1');first=false}else sg.removeAttribute('data-f')}})})}
setInterval(tmTick,1000);
/* поля формы: маска, проверка, сообщения об ошибках; компоненты: radio, check, switch, rating, tooltip, аккордеон, табы */
const mDig=(m:string,v:string)=>{const pre=((m.match(/^[^_#9]*/)||[''])[0]).replace(/\D/g,'');let d=v.replace(/\D/g,'');if(pre&&d.indexOf(pre)===0)d=d.slice(pre.length);return d};
const mFmt=(m:string,v:string)=>{const d=mDig(m,v);let o='',p='',i=0;for(const c of m){if(c==='_'||c==='#'||c==='9'){if(i>=d.length)break;o+=p+d[i++];p=''}else p+=c}return o};
const ffShow=(w:Element,msg:string)=>{const q=w.closest('.el');if(q)q.classList.toggle('bad',!!msg);const h=w.querySelector('.ff-h');if(h)h.textContent=msg||h.getAttribute('data-h')||''};
const ffMsg=(w:Element):string=>{const k=w.getAttribute('data-k')||'';const req=w.hasAttribute('data-req');const m=w.getAttribute('data-mask')||'';const nm=w.getAttribute('data-nm')||'';const er=w.getAttribute('data-err')||'';const q=nm?' «'+nm+'»':'';
if(k==='hidden')return'';
if(k==='choice')return req&&!w.querySelector('input:checked')?er||'Выбери вариант'+(nm?' в поле «'+nm+'»':''):'';
if(k==='check'){const c=w.querySelector('input') as HTMLInputElement|null;return req&&c&&!c.checked?er||'Поставь галочку'+(nm?' «'+nm+'»':''):''}
if(k==='file'){const f=w.querySelector('input') as HTMLInputElement|null;return req&&f&&!(f.files&&f.files.length)?er||'Прикрепи файл'+q:''}
const c=w.querySelector('.ff-i') as HTMLInputElement|null;if(!c)return'';const v=c.value.trim();
if(!v)return req?er||'Заполни поле'+q:'';
const bad=er||'Проверь поле'+q;
if(m){if(mDig(m,v).length<(m.match(/[_#9]/g)||[]).length)return bad}else if(k==='tel'&&v.replace(/\D/g,'').length<10)return bad;
if(k==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))return bad;
return''};
const ffCheck=(root:Element):string=>{let first='';root.querySelectorAll('.ff-w').forEach(w=>{const m=ffMsg(w);ffShow(w,m);if(m&&!first)first=m});return first};
const cpa=(t:HTMLElement):boolean=>{const r=t.closest('[data-cp]');if(!r)return false;const k=r.getAttribute('data-cp');
if(k==='radio'){const o=t.closest('.cp-o');if(o){r.querySelectorAll('.cp-o').forEach(n=>n.classList.remove('on'));o.classList.add('on')}return true}
if(k==='check'){const o=t.closest('.cp-o');if(o)o.classList.toggle('on');return true}
if(k==='switch'){const o=r.querySelector('.cp-sw');if(o)o.classList.toggle('on');return true}
if(k==='rating'){const s=t.closest('.cp-s');if(s){const n=+(s.getAttribute('data-i')||'0');const cur=r.querySelectorAll('.cp-s.on').length;const to=n===cur?0:n;r.querySelectorAll('.cp-s').forEach(x=>x.classList.toggle('on',+(x.getAttribute('data-i')||'0')<=to))}return true}
if(k==='tooltip'){r.classList.toggle('open');return true}
if(k==='accordion'){const a=t.closest('.cp-ah');if(a&&a.parentElement)a.parentElement.classList.toggle('open');return true}
if(k==='tabs'){const b=t.closest('.cp-tb');if(b){const i=b.getAttribute('data-i');r.querySelectorAll('.cp-tb,.cp-tp').forEach(x=>x.classList.toggle('on',x.getAttribute('data-i')===i))}return true}
return true};
document.addEventListener('input',e=>{const t=e.target as HTMLInputElement;if(!t||!t.getAttribute)return;if(t.getAttribute('data-qa')==='phone'){const b=qfind(t.getAttribute('data-qb')||'');if(b)qst(b).phone=t.value}
const w=t.closest?t.closest('.ff-w'):null;if(w){const m=w.getAttribute('data-mask');if(m&&t.classList.contains('ff-i'))t.value=mFmt(m,t.value);ffShow(w,'')}
if(t.classList&&t.classList.contains('cp-rg')&&t.parentElement){const o=t.parentElement.querySelector('.cp-h b');if(o)o.textContent=t.value}});
document.addEventListener('change',e=>{const t=e.target as HTMLInputElement;const w=t&&t.closest?t.closest('.ff-w'):null;if(!w)return;ffShow(w,'');if(t.type==='file'){const sp=w.querySelector('span[data-t]');if(sp)sp.textContent=t.files&&t.files.length?t.files[0].name:sp.getAttribute('data-t')||''}});
document.addEventListener('focusout',e=>{const t=e.target as HTMLElement;if(!t||!t.classList||!t.classList.contains('ff-i'))return;const w=t.closest('.ff-w');if(w)ffShow(w,ffMsg(w))});
const go=(id:string)=>{const s=P.sheets.find(x=>x.id===id);if(!s)return;fade=true;if(s.kind==='popup')pop=id;else{sc[sid]=scrollY;if(sid!==id)hist.push(sid);sid=id;pop='';scrollTo(0,0)}render()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&pop){const q=P.sheets.find(x=>x.id===pop);if(!q||!q.pp||!q.pp.nc){pop='';render()}}});
const goBlk=(bid:string)=>{const s=P.sheets.find(x=>x.blocks.some(b=>b.id===bid));if(!s)return;if(s.kind==='popup'){go(s.id);return}if(sid!==s.id||pop)go(s.id);
setTimeout(()=>{let y=0;for(const b of s.blocks){if(b.dv&&b.dv.indexOf(dev)<0)continue;if(!vis(b))continue;if(b.id===bid)break;y+=geo(b).h}
const fi=document.querySelector('.fi') as HTMLElement|null;if(!fi)return;const q=fi.getBoundingClientRect();const k=fi.offsetHeight?q.height/fi.offsetHeight:1;scrollTo({top:Math.max(0,scrollY+q.top+y*k-56),behavior:'smooth'})},60)};
const ext=(u:string)=>{if(parent!==window){toast('Адрес откроется в готовом сайте: '+u.replace(/^mailto:|^tel:/,''));return}if(/^(tel|mailto):/.test(u))location.href=u;else open(u,'_blank','noopener')};
const back=()=>{if(pop){pop='';render();return}const p=hist.pop();if(p){sc[sid]=scrollY;sid=p;fade=true;render();scrollTo(0,sc[p]||0);tick()}else if(parent!==window)parent.postMessage('igp-close','*')};
document.addEventListener('click',e=>{if(mode==='report')return;const t=e.target as HTMLElement;
const pk=t.closest('.cmk');if(pk){toast(pk.getAttribute('data-t')||'',6000);return}
if(cpa(t))return;
const bt0=t.closest('.el.btn'),pb0=t.closest('.pb');const fbId=pb0?pb0.getAttribute('data-fbid'):null;const fb=bt0&&!bt0.hasAttribute('data-tg')?bt0.closest('[data-fb]'):fbId?document.querySelector('[data-fb="'+fbId+'"]'):null;
if(fb){const m=ffCheck(fb);if(m){toast(m);return}const th=fb.getAttribute('data-th')||'';if(th){toast(th,3200);const o=bt0||pb0;if(o&&!o.closest('[data-go],[data-blk],[data-x]')&&!o.hasAttribute('data-go')&&!o.hasAttribute('data-blk')&&!o.hasAttribute('data-x')&&!o.hasAttribute('data-action'))return}}
const qa=t.closest('[data-qa]');if(qa&&qa.tagName!=='INPUT'){qact(qa.getAttribute('data-qb')||'',qa.getAttribute('data-qa')||'');return}if(qa)return;
const action=t.closest('[data-action]');if(action){const target=document.querySelector('[data-el="'+CSS.escape(action.getAttribute('data-target')||'')+'"]') as HTMLElement|null;if(target){const k=action.getAttribute('data-action');if(k==='show')target.style.display='';else if(k==='hide')target.style.display='none';else target.style.display=target.style.display==='none'?'':'none'}return}
const cbx=t.closest('.el.cb');if(cbx){const x=cbx.textContent||'',on=x.charAt(0)==='☐';cbx.textContent=(on?'☑':'☐')+x.slice(1);cbx.setAttribute('aria-checked',String(on));return}const tb=t.closest('[data-tg]');if(tb){const q=(tb.getAttribute('data-tg')||'').split(':');tabs[q[0]]=+q[1];if(q[0].indexOf('ch_')===0){document.querySelectorAll('[data-tg]').forEach(n=>{const z=(n.getAttribute('data-tg')||'').split(':');if(z[0]===q[0]){n.classList.toggle('tgon',n===tb);n.setAttribute('aria-checked',String(n===tb))}});return}fade=true;render();return}
const bk=t.closest('[data-blk]');if(bk){goBlk(bk.getAttribute('data-blk')||'');return}
const xx=t.closest('[data-x]');if(xx){ext(xx.getAttribute('data-x')||'');return}
const g=t.closest('[data-go]');if(g){go(g.getAttribute('data-go')||'');return}
const ck=t.closest('.rtx.ck .rl');if(ck){ck.classList.toggle('on');return}
const bn=t.closest('.el.btn,.pb');if(bn&&!bn.hasAttribute('data-tg')){toast('Кнопка без перехода: ссылку задают в редакторе');return}
const d=t.closest('[data-dev]');if(d){dev=d.getAttribute('data-dev')||dev;render();return}
const a=t.closest('[data-act]');if(!a)return;const act=a.getAttribute('data-act');
if(act==='close'){if((t===a&&!a.hasAttribute('data-nc'))||t.classList.contains('x')){pop='';render()}}
else if(act==='back')back()
else if(act==='hint'){hint=!hint;render()}
else if(act==='cm'){cmOn=!cmOn;render()}else if(act==='nt'){nm=!nm;render();if(nm)toast('Нажми на место страницы и напиши, что поправить',4000)}else if(act==='ntdl')ntDl()});
addEventListener('keydown',e=>{const ck=e.target as HTMLElement;if((e.key===' '||e.key==='Enter')&&ck&&ck.classList&&(ck.classList.contains('chip')||ck.classList.contains('cb'))){e.preventDefault();ck.click();return}if(mode!=='report'&&e.altKey&&e.key==='ArrowLeft'){back();return}if(e.key==='Escape'&&nm&&parent===window){const f=document.getElementById('nf');if(f)f.remove();else{nm=false;render()}return}if(e.key!=='Escape'||mode==='report')return;if(pop){pop='';render()}else if(parent!==window)parent.postMessage('igp-close','*')});
addEventListener('resize',()=>{if(innerWidth!==lastW){lastW=innerWidth;render()}else tick()});addEventListener('scroll',tick,{passive:true});
render()}
export const BASE_CSS=`*{box-sizing:border-box}body{margin:0;font:14px/1.4 Inter,system-ui,sans-serif;background:#E8EAEE;color:#0F172A;-webkit-print-color-adjust:exact;print-color-adjust:exact}
header{position:sticky;top:0;z-index:12;display:flex;align-items:center;gap:10px;padding:0 14px;height:48px;background:#fff;border-bottom:1px solid rgba(15,23,42,.08);overflow-x:auto}
header b{white-space:nowrap}header span{color:#64748B;white-space:nowrap}header .sp{flex:1}header nav{display:flex;gap:4px}
header button{height:30px;padding:0 12px;border:1px solid rgba(15,23,42,.1);border-radius:999px;background:#fff;font:inherit;cursor:pointer;white-space:nowrap;flex:none}
header button.on{background:#EAF0FF;border-color:#2F6BFF;color:#2F6BFF}header button:disabled{opacity:.4;cursor:default}
main{padding:24px 0}@media(max-width:700px){main{padding:0}}
.fw{margin:0 auto;background:#fff;position:relative;overflow:hidden;box-shadow:0 12px 40px rgba(15,23,42,.08)}.fi{position:relative;transform-origin:0 0}
.el{position:absolute;display:flex;align-items:center;white-space:pre-wrap;overflow:hidden;box-sizing:border-box;font:500 16px/1.3 Inter,system-ui,sans-serif;color:#0F172A}
.el.rect{border:1.5px solid #1E293B;background:rgba(255,255,255,.6);padding:10px;align-items:flex-start}
.el.btn{border-radius:10px;background:#0F172A;color:#fff;justify-content:center;font-weight:600}
.el.input{border:1.5px solid #94A3B8;border-radius:8px;padding:0 12px;color:#64748B;background:#fff}
.el.img{background:linear-gradient(to top right,transparent calc(50% - 1px),#94A3B8 50%,transparent calc(50% + 1px)),linear-gradient(to bottom right,transparent calc(50% - 1px),#94A3B8 50%,transparent calc(50% + 1px)),#F1F5F9;border:1.5px solid #CBD5E1;justify-content:center;color:#64748B}
.el.line i{position:absolute;left:0;right:0;top:50%;border-top:2px solid #0F172A}
.qspin{position:absolute;box-sizing:border-box;border-style:solid;border-color:rgba(148,163,184,.3);border-radius:50%;animation:qs .8s linear infinite}@keyframes qs{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.qspin{animation-duration:2.4s}}
.el.qk{cursor:pointer}.el.qk:hover{outline:2px solid #2F6BFF;outline-offset:1px}.qin{font:500 18px/1.3 Inter,system-ui,sans-serif;color:#0F172A;outline:none;width:100%}.qin:focus{border-color:#2F6BFF!important}
.el.go,.el.tg{cursor:pointer;overflow:visible}.el.btn.tg{background:#fff;color:#0F172A;border:1.5px solid #94A3B8;transition:background .18s,color .18s}.el.btn.tgon{background:#0F172A;color:#fff;border-color:#0F172A}.el.tg:hover{outline:2px solid #2F6BFF;outline-offset:2px}.fd .fw{animation:fd .24s ease}@keyframes fd{from{opacity:.2;transform:translateY(10px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.fd .fw{animation:none}}header button{transition:background .15s,transform .12s}header button:active:not(:disabled){transform:scale(.95)}header button:hover:not(:disabled){background:#F1F5F9}.el.go:hover{outline:2px solid #2F6BFF;outline-offset:2px}
.el.btn:not(.tg){cursor:pointer;transition:transform .16s ease,box-shadow .16s ease,filter .16s ease;-webkit-tap-highlight-color:transparent}
.el.btn:not(.tg):hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(15,23,42,.22);filter:brightness(1.12)}
.el[style*="--hf:"]:hover{background:var(--hf)!important}.el[style*="--hc:"]:hover{color:var(--hc)!important}.el[style*="--hs:"]:hover{border-color:var(--hs)!important}.el.rect[style*="--h"],.el.text[style*="--h"]{transition:background .15s,color .15s,border-color .15s}@media(prefers-reduced-motion:reduce){.el.rect[style*="--h"],.el.text[style*="--h"]{transition:none}}
.el.btn:not(.tg):active{transform:translateY(0) scale(.97);box-shadow:0 1px 4px rgba(15,23,42,.2);filter:brightness(.95)}
.el.btn.big::after{content:'';position:absolute;top:0;left:-70%;width:40%;height:100%;background:linear-gradient(105deg,transparent,rgba(255,255,255,.38),transparent);transform:skewX(-20deg);animation:sh 3.4s ease-in-out infinite;pointer-events:none}
.el.btn.big:hover::after{animation-duration:1.2s}@keyframes sh{0%,55%{left:-70%}100%{left:140%}}
.pin{position:fixed;left:0;right:0;bottom:0;z-index:6;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(to top,#fff 60%,rgba(255,255,255,0));transform:translateY(110%);transition:transform .24s ease;pointer-events:none}
.pin.on{transform:none}.pin.on .pb{pointer-events:auto}
.pb{position:relative;overflow:hidden;display:block;width:100%;height:52px;border:0;border-radius:12px;background:#0F172A;color:#fff;font:600 17px/1.2 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 22px rgba(15,23,42,.28);transition:transform .16s ease,filter .16s ease}
.pb:active{transform:scale(.97);filter:brightness(.95)}
.pb::after{content:'';position:absolute;top:0;left:-70%;width:40%;height:100%;background:linear-gradient(105deg,transparent,rgba(255,255,255,.38),transparent);transform:skewX(-20deg);animation:sh 3.4s ease-in-out infinite}
#tt{position:fixed;left:50%;bottom:84px;transform:translate(-50%,12px);max-width:calc(100% - 32px);padding:10px 16px;border-radius:999px;background:#0F172A;color:#fff;font:500 13px/1.3 Inter,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:20;text-align:center}
#tt.on{opacity:1;transform:translate(-50%,0)}
.ov{animation:ovf .2s ease}.pp{animation:ppi .24s ease}@keyframes ovf{from{opacity:0}to{opacity:1}}@keyframes ppi{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.el.btn.big::after,.pb::after{animation:none;display:none}.ov,.pp{animation:none!important}.pin{transition:none}}
body[data-mode=report] .pin,body[data-mode=report] .el.btn::after{display:none}
.hint .el.tg:not(.chip){outline:2px dashed #2F6BFF;outline-offset:3px;animation:pl 1.6s infinite}.hint .el.go{outline:2px dashed #2F6BFF;outline-offset:3px;animation:pl 1.6s infinite}@keyframes pl{50%{outline-color:rgba(47,107,255,.25)}}
@keyframes pa-fade{from{opacity:0}to{opacity:1}}@keyframes pa-zoom{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}@keyframes pa-up{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}@keyframes pa-down{from{opacity:0;transform:translateY(-28px)}to{opacity:1;transform:none}}@keyframes pa-left{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}@keyframes pa-right{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}
.el[data-qa]:not(input){cursor:pointer;transition:transform .15s,box-shadow .15s,border-color .15s,background .15s}.el[data-qa]:not(input):hover{transform:translateY(-1px);box-shadow:0 6px 16px rgba(15,23,42,.14);border-color:#2F6BFF}.el[data-qa]:not(input):active{transform:scale(.98)}
.el.btn.chip{cursor:pointer;transition:background .18s,color .18s,border-color .18s,box-shadow .18s,transform .12s;user-select:none}.el.btn.chip:hover{border-color:#2F6BFF;background:#EEF4FF;outline:none;transform:translateY(-1px)}.el.btn.chip:active{transform:scale(.97)}
.el.btn.chip.tgon{background:#2F6BFF;border-color:#2F6BFF;color:#fff;box-shadow:0 4px 14px rgba(47,107,255,.35)}.el.btn.chip.tgon:hover{background:#2459d6;transform:none}.el.btn.chip.tgon::before{content:'✓';margin-right:6px;font-weight:700}
.ov{position:fixed;inset:0;background:rgba(15,23,42,.45);display:grid;place-items:center;z-index:10;padding:16px;overflow:auto}
.pp{position:relative;background:#fff;border-radius:16px;overflow:hidden}.pp .fw{box-shadow:none}
.pp .x{position:absolute;right:10px;top:10px;width:32px;height:32px;border-radius:50%;border:0;background:#0F172A;color:#fff;font-size:18px;cursor:pointer;z-index:2}
.rps{position:relative;display:grid;overflow:hidden;box-sizing:border-box;border:1px solid #CBD5E1;border-radius:8px;background:#F1F5F9;-webkit-print-color-adjust:exact;print-color-adjust:exact}.rpb{position:absolute;inset:-12px;background:linear-gradient(#CBD5E1,#CBD5E1) 8% 9%/34% 5%,linear-gradient(#E2E8F0,#E2E8F0) 8% 20%/62% 3%,linear-gradient(#E2E8F0,#E2E8F0) 8% 27%/54% 3%,linear-gradient(#DBE3EE,#DBE3EE) 8% 42%/26% 22%,linear-gradient(#DBE3EE,#DBE3EE) 37% 42%/26% 22%,linear-gradient(#DBE3EE,#DBE3EE) 66% 42%/26% 22%,linear-gradient(#E2E8F0,#E2E8F0) 8% 74%/84% 3%,linear-gradient(#E2E8F0,#E2E8F0) 8% 82%/60% 3%;background-repeat:no-repeat}.el.cb{cursor:pointer;user-select:none}.el.cb:hover{color:#2F6BFF}.el.cb:focus-visible{outline:2px solid #2F6BFF;outline-offset:2px}.el.input:hover{border-color:#2F6BFF}.rpo{position:absolute;inset:0}.rpw{z-index:1;animation:none!important}.rpx{position:absolute;right:8px;top:8px;width:22px;height:22px;border-radius:50%;background:#0F172A;color:#fff;font:700 14px/22px Inter,sans-serif;text-align:center;font-style:normal;z-index:2}.rpn{margin:-8px 0 16px;font:12px Inter,sans-serif;color:#475569}.rpn b{display:block;margin-bottom:4px}.el.chip:focus-visible,.pp:focus-visible{outline:2px solid #2F6BFF;outline-offset:2px}body[data-mode=report]{background:#fff;padding:0 4px}.cover{padding:36px 0 12px}.cover h1{margin:0 0 6px;font:700 30px Inter,system-ui,sans-serif}.cover p{margin:0;color:#64748B}
section h2{font:700 18px Inter,sans-serif;margin:28px 0 12px;break-after:avoid}figure{margin:0 0 20px;break-inside:avoid}figcaption{font:600 12px Inter,sans-serif;color:#64748B;margin-bottom:6px}
body[data-mode=report] .fw{margin:0;box-shadow:none;border:1px solid #CBD5E1}.nt{white-space:pre-wrap;font-size:12px;color:#334155;margin:8px 0 0}
@page{size:A4 landscape;margin:12mm}`+RICH_CSS+`.rtl{cursor:pointer}.hint .rtl{outline:2px dashed #2F6BFF;outline-offset:2px}`+CMP_CSS+`.fb{position:absolute;left:0;top:0;width:0;height:0}.cmk{position:absolute;z-index:5;width:22px;height:22px;margin:-24px 0 0 -11px;border-radius:11px 11px 11px 0;background:#2F6BFF;color:#fff;font:700 11px/22px Inter,system-ui,sans-serif;text-align:center;border:2px solid #fff;box-sizing:content-box;cursor:pointer;font-style:normal}.cmk.dn{background:#94A3B8}.cl{margin:6px 0 0;padding:0;list-style:none;font-size:12px;color:#334155}.cl li{margin:2px 0}.cl .dn,.ln.dn{text-decoration:line-through;color:#94A3B8}.cmk.nt{background:#F59E0B}.nmode main{cursor:crosshair}#nf{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(360px,calc(100vw - 24px));background:#fff;border:1px solid #CBD5E1;border-radius:12px;box-shadow:0 12px 40px rgba(15,23,42,.25);padding:12px;z-index:50;display:flex;flex-direction:column;gap:8px;font:14px/1.4 Inter,system-ui,sans-serif;color:#0F172A}#nf textarea,#nf input{font:inherit;border:1px solid #CBD5E1;border-radius:8px;padding:8px;resize:vertical}#nf div{display:flex;gap:8px}#nf button{font:inherit;padding:8px 12px;border-radius:8px;border:1px solid #CBD5E1;background:#fff;cursor:pointer}#nf button[data-nf=ok]{background:#2F6BFF;border-color:#2F6BFF;color:#fff}`;
export function buildHtml(p:Project,mode:'proto'|'report',o:{dev?:Dev;notes?:boolean}={}){
const nums=cmNums(p.sheets.flatMap(x=>x.blocks));const hasFf=(b:{els:Record<Dev,El[]>})=>(['desktop','tablet','mobile'] as const).some(d=>b.els[d].some(e=>e.t==='input'&&!!e.ff));const ty=getUi().ty;const sheetIds=new Set(p.sheets.map(x=>x.id));const blkIds=new Set(p.sheets.flatMap(x=>x.blocks.map(b=>b.id)));
const attr=(h:string):string=>{const l=parseLink(h);if(!l||!l.v.trim())return'';const v=l.v.trim();if(l.k==='sheet')return sheetIds.has(v)?' data-go="'+escH(v)+'"':'';if(l.k==='block')return blkIds.has(v)?' data-blk="'+escH(v)+'"':'';return' data-x="'+escH(hrefOf(l))+'"'};
const ex=(a:El[])=>a.map(e0=>{const e=e0.text?{...e0,text:typo(e0.text,ty)}:e0;const l=parseLink(e0.ln);const go=l?(l.k==='sheet'&&sheetIds.has(l.v)?l.v:undefined):e0.go;const lk=l&&l.k!=='sheet'?attr(e0.ln as string):'';
return{...resolve(e,p.style),go,...(lk?{lk}:{}),a:e0.t==='line'?lineAttr(e0):isRich(e0)?richHtml(e0,{tf:q=>typo(q,ty),link:attr}):artHtml(e,mode==='proto'),k:styleCss(e0,p.style)+(mode==='proto'&&(e0.t==='btn'||e0.t==='rect'||e0.t==='text')&&e0.hv?(e0.hv.fill?'--hf:'+e0.hv.fill+';':'')+(e0.hv.c?'--hc:'+e0.hv.c+';':'')+(e0.hv.stroke?'--hs:'+e0.hv.stroke+';':''):'')+(mode==='proto'&&e0.t==='input'&&e0.ff?.k==='hidden'?'display:none;':'')}});
const mapOv=(ov:QuizCfg['ov'])=>{if(!ov)return undefined;const o:Record<string,Record<string,unknown>>={};for(const [k,v] of Object.entries(ov)){o[k]={};for(const d of ['desktop','tablet','mobile'] as const){const l=v[d];if(l)o[k][d]=ex(l)}}return o};
const data={name:p.name,sheets:p.sheets.map(s=>({id:s.id,name:s.name,kind:s.kind,blocks:s.blocks.map(b=>({id:b.id,dv:b.dv,sv:b.sv?{g:b.sv.g,i:b.sv.i,tab:b.sv.tab}:undefined,title:b.title,quiz:b.quiz?{...b.quiz,ov:mapOv(b.quiz.ov)}:undefined,text:mode==='report'&&o.notes?b.text:'',h:b.h,...(!b.quiz&&hasFf(b)?{fb:1}:{}),...(b.fm?.thanks?.trim()?{th:b.fm.thanks.trim()}:{}),...(b.cmt?.length?{cm:b.cmt.map(c=>({n:nums.get(c.id)??0,dev:c.dev,x:c.x,y:c.y,...(c.done?{done:1}:{}),ln:c.msgs.map(m=>(m.by||'Автор')+', '+cmWhen(m.at)+': '+m.text)}))}:{}),els:b.quiz?{desktop:[],tablet:[],mobile:[]}:{desktop:ex(b.els.desktop),tablet:ex(b.els.tablet),mobile:ex(b.els.mobile)}}))}))};
const json=JSON.stringify(data).replace(/</g,'\\u003c');
const esc=p.name.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'} as Record<string,string>)[c]);
return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc} · прототип</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@500;700&family=Montserrat:wght@500;700&family=Playfair+Display:wght@500;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet"><style>${BASE_CSS}</style></head><body data-mode="${mode}" data-start="${o.dev??''}" data-notes="${o.notes?'1':''}"><div id="app"></div><script id="d" type="application/json">${json}</script><script>const QF=(${quizFrame.toString()});(${runtime.toString()})()</script></body></html>`}
export function printHtml(html:string){const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:1100px;height:800px;border:0;opacity:0;pointer-events:none';document.body.appendChild(f);
const d=f.contentDocument!;d.open();d.write(html);d.close();
setTimeout(()=>{f.contentWindow!.focus();f.contentWindow!.print();setTimeout(()=>f.remove(),3000)},800)}

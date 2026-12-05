/** Сводка для заказчика (1.93): статусы блоков, комментарии, схема сайта, сравнение с версией. Один HTML-файл без скриптов. */
import type {Project,Block} from '../store';
import {buildMap} from './sitemap';
import {cmCount,cmWhen} from './comments';
const esc=(s:unknown)=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'} as Record<string,string>)[c]);
export type BStat='ok'|'ask'|'opt'|'new'|'chg';
const SN:Record<BStat,string>={ok:'Готов к согласованию',ask:'Есть вопросы',opt:'Опционально',new:'Новый',chg:'Изменён'};
const sig=(b:Block)=>JSON.stringify([b.title,b.text,b.bg,b.pd,b.h,b.els,b.quiz]);
export interface Diff{added:string[];removed:string[];changed:string[]}
/** сравнение текущего проекта со снимком: по id блоков */
export function diffProject(cur:Project,old:Project):Diff{
const om=new Map<string,Block>();for(const s of old.sheets)for(const b of s.blocks)om.set(b.id,b);
const cm=new Set<string>();const d:Diff={added:[],removed:[],changed:[]};
for(const s of cur.sheets)for(const b of s.blocks){cm.add(b.id);const o=om.get(b.id);const n=s.name+' / '+b.title;if(!o)d.added.push(n);else if(sig(o)!==sig(b))d.changed.push(n)}
for(const [id,b] of om)if(!cm.has(id))d.removed.push(b.title);
return d}
export function blockStat(b:Block,d?:Diff,path?:string):BStat{
if(path&&d?.added.includes(path))return'new';
if((b.cmt??[]).some(c=>!c.done))return'ask';
if(path&&d?.changed.includes(path))return'chg';
return b.req==='opt'?'opt':'ok'}
export function clientHtml(p:Project,o:{ver:string;old?:{name:string;p:Project}}):string{
const d=o.old?diffProject(p,o.old.p):undefined;const map=buildMap(p);const nm:Record<string,string>={};for(const s of p.sheets)nm[s.id]=s.name;
const all=p.sheets.flatMap(s=>s.blocks);const cc=cmCount(all);const cnt:Record<BStat,number>={ok:0,ask:0,opt:0,new:0,chg:0};
const sh=p.sheets.map(s=>{const rows=s.blocks.map((b,i)=>{const st=blockStat(b,d,s.name+' / '+b.title);cnt[st]++;const open=(b.cmt??[]).filter(c=>!c.done).length;return'<tr><td>'+(i+1)+'</td><td>'+esc(b.title)+'</td><td><i class="s '+st+'">'+SN[st]+'</i></td><td>'+(open?open+' откр.':'—')+'</td></tr>'}).join('');
return'<h3>'+(s.kind==='popup'?'Попап: ':'')+esc(s.name)+'</h3><table><tr><th>№</th><th>Блок</th><th>Статус</th><th>Вопросы</th></tr>'+(rows||'<tr><td colspan=4>Блоков нет</td></tr>')+'</table>'}).join('');
const cms=p.sheets.flatMap(s=>s.blocks.flatMap(b=>(b.cmt??[]).filter(c=>!c.done).map(c=>({s:s.name,b:b.title,c}))));
const cmH=cms.length?cms.map(x=>'<div class="cm"><b>'+esc(x.s)+' / '+esc(x.b)+'</b>'+x.c.msgs.map(m=>'<p><em>'+esc(m.by||'Автор')+', '+esc(cmWhen(m.at))+':</em> '+esc(m.text)+'</p>').join('')+'</div>').join(''):'<p class="mu">Открытых комментариев нет.</p>';
const mapH='<div class="mp">'+map.nodes.map(n=>'<div class="nd'+(n.popup?' pp':'')+(n.reach?'':' or')+'"><b>'+esc(n.name)+'</b><span>блоков: '+n.blocks+(n.popup?' · попап':'')+'</span></div>').join('')+'</div>'+(map.edges.length?'<ul>'+map.edges.map(e=>'<li>'+esc(nm[e.from])+' → '+esc(nm[e.to])+'</li>').join('')+'</ul>':'');
const dH=d?'<h2>Что изменилось с версии «'+esc(o.old?.name)+'»</h2>'+(['added','changed','removed'] as const).map(k=>{const t={added:'Добавлено',changed:'Изменено',removed:'Удалено'}[k];return d[k].length?'<h4>'+t+' ('+d[k].length+')</h4><ul>'+d[k].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}).join('')||'<p class="mu">Отличий нет.</p>':'';
const sum=(Object.keys(cnt) as BStat[]).filter(k=>cnt[k]).map(k=>'<div class="k"><b>'+cnt[k]+'</b><span>'+SN[k]+'</span></div>').join('');
const css='*{box-sizing:border-box}body{margin:0;font:15px/1.5 Inter,"Segoe UI",Arial,sans-serif;color:#111;background:#f5f5f5}main{max-width:860px;margin:0 auto;padding:40px 20px 80px}h1{font-size:34px;margin:0 0 4px}h2{font-size:22px;margin:40px 0 12px;padding-top:20px;border-top:2px solid #111}h3{font-size:16px;margin:22px 0 8px}h4{margin:14px 0 4px}.mu{color:#666}.ks{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0}.k{background:#fff;border:1.5px solid #111;border-radius:10px;padding:12px 16px;min-width:120px}.k b{display:block;font-size:28px;line-height:1}.k span{font-size:12px;color:#555}table{width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden}th,td{text-align:left;padding:8px 12px;border-bottom:1px solid #e5e5e5;font-size:14px}th{background:#111;color:#fff;font-size:12px}.s{font-style:normal;font-size:12px;border:1px solid #111;border-radius:999px;padding:1px 10px;white-space:nowrap}.s.ok{background:#111;color:#fff}.s.ask{background:#fff;border-style:dashed}.s.opt{color:#666;border-color:#bbb}.s.new,.s.chg{background:#e9e9e9}.cm{background:#fff;border-left:4px solid #111;padding:8px 14px;margin:8px 0;border-radius:6px}.cm p{margin:4px 0}.mp{display:flex;flex-wrap:wrap;gap:10px}.nd{background:#fff;border:1.5px solid #111;border-radius:10px;padding:10px 14px}.nd.pp{border-style:dashed}.nd.or{opacity:.55}.nd span{display:block;font-size:12px;color:#666}@media print{body{background:#fff}h2{break-after:avoid}table,.cm{break-inside:avoid}}';
return'<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(p.name)+' · сводка</title><style>'+css+'</style></head><body><main><h1>'+esc(p.name)+'</h1><p class="mu">Сводка для согласования · версия '+esc(o.ver)+' · '+new Date().toLocaleDateString('ru-RU')+'</p><div class="ks">'+sum+'<div class="k"><b>'+cc.open+'</b><span>открытых комментариев</span></div></div>'+dH+'<h2>Статусы блоков</h2>'+sh+'<h2>Открытые вопросы</h2>'+cmH+'<h2>Схема сайта</h2>'+mapH+'</main></body></html>'}

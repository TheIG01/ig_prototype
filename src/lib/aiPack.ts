/** ZIP-пакет для ИИ: промпт, спецификация, токены, бриф картинок, критерии приёмки (zip без сжатия) */
import type {Project} from '../store';
import {aiPrompt} from './aiPrompt';import type {AiSvc} from './aiPrompt';
import {briefMd,specJson} from './export';
import {audit} from './audit';
import {statesMd} from './states';
export function zip(files:[string,string][]):Uint8Array{const enc=new TextEncoder();const crc=(a:Uint8Array)=>{let c=~0;for(const x of a){c^=x;for(let i=0;i<8;i++)c=c>>>1^(c&1?0xEDB88320:0)}return~c>>>0};
const le=(...v:[number,number][])=>v.flatMap(([n,s])=>Array.from({length:s},(_,i)=>n>>>8*i&255));const out:number[]=[],dir:number[]=[];const push=(t:number[],a:ArrayLike<number>)=>{for(let i=0;i<a.length;i++)t.push(a[i])};
for(const [name,text] of files){const n=enc.encode(name),d=enc.encode(text),c=crc(d),off=out.length;const h=le([20,2],[0x800,2],[0,2],[0,2],[33,2],[c,4],[d.length,4],[d.length,4],[n.length,2],[0,2]);
push(out,le([0x04034b50,4]));push(out,h);push(out,n);push(out,d);
push(dir,le([0x02014b50,4],[20,2]));push(dir,h);push(dir,le([0,2],[0,2],[0,2],[0,4],[off,4]));push(dir,n)}
const at=out.length;push(out,dir);push(out,le([0x06054b50,4],[0,4],[files.length,2],[files.length,2],[dir.length,4],[at,4],[0,2]));return new Uint8Array(out)}
export function aiPack(p:Project,typeName:string,svc:AiSvc):Uint8Array{
const blocks=p.sheets.flatMap(s=>s.blocks.map(b=>({s,b})));
const tokens=':root{\n'+(p.style?.palette??[]).map((c,i)=>'  --c'+(i+1)+': '+c+';').join('\n')+'\n}\n';
const assets=blocks.flatMap(({s,b})=>b.els.desktop.filter(e=>!e.hid&&(e.t==='img'||e.t==='mock')).map(e=>'- '+s.name+' / '+b.title+': '+Math.round(e.w)+'×'+Math.round(e.h)+(e.text?', «'+e.text.replace(/\n/g,' ')+'»':'')));
const accept='# Приёмка\n\n'+blocks.map(({s,b})=>'- [ ] '+s.name+' / '+b.title+': тексты дословно, порядок элементов сохранён, проверено на 1440, 768 и 390').join('\n')+'\n\n## Конверсия\n\n'+(audit(p).map(a=>'- '+a.sheet+': '+a.text).join('\n')||'Замечаний нет')+'\n';
return zip([['PROMPT.md',aiPrompt(p,typeName,svc)],['SPEC.md',briefMd(p,typeName)],['spec.json',specJson(p,typeName)],['tokens.css',tokens],['assets-brief.md','# Картинки\n\n'+(assets.join('\n')||'Заглушек нет')+'\n'],['STATES.md',statesMd(p)],['ACCEPTANCE.md',accept]])}

/** Разбор feedback.json из интерактивного отчёта */
import type {Dev} from '../store';
export interface FbItem{bid:string;dev:Dev;text:string;done:boolean}
export function parseFeedback(txt:string):{pid:string;by:string;items:FbItem[]}{
const o=JSON.parse(txt);if(o?.kind!=='ig-feedback'||!o.items)throw new Error('bad');
const items:FbItem[]=[];for(const [bid,v] of Object.entries(o.items as Record<string,{status?:string;comment?:string;variant?:number;device?:string}>)){
const c=String(v.comment??'').trim();if(!v.status&&!c)continue;
const head=(v.status==='ok'?'Утверждено':v.status==='fix'?'Нужны правки':'Комментарий')+(v.variant?' (вариант '+'ABCDE'[v.variant]+')':'');
items.push({bid,dev:v.device==='mobile'||v.device==='tablet'?v.device:'desktop',text:c?head+': '+c:head,done:v.status==='ok'&&!c})}
return{pid:String(o.project),by:String(o.by||'Заказчик').slice(0,40),items}}

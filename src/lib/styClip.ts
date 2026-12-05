import {useStore} from '../store';import type {El,Dev} from '../store';import {toast} from './toast';
/** какие свойства переносит «Копировать / вставить стиль» (Ctrl+Alt+C / V) */
export const STY=['fs','b','al','acc','fill','stroke','sw','r','rc','op','c','lh','ls','va','role','dash','shadow','blur','hv'] as const;
let clip:Partial<El>|null=null;
const cp=<T,>(v:T):T=>v===undefined?v:JSON.parse(JSON.stringify(v)) as T;
export function copySty(e:El|undefined){if(!e)return;const o:Record<string,unknown>={};for(const k of STY)if(e[k]!==undefined)o[k]=cp(e[k]);clip=o as Partial<El>;toast('Стиль скопирован')}
export function pasteSty(dev:Dev,ids:string[]){if(!clip){toast('Сначала скопируй стиль: выдели элемент и нажми «Копировать стиль» (Ctrl+Alt+C)');return}const c=clip;const s=useStore.getState();for(const i of ids){const o:Record<string,unknown>={};for(const k of STY)o[k]=cp(c[k]);s.updEl(dev,i,o as Partial<El>)}toast('Стиль применён')}

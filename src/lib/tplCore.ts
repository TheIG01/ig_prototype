// Маленький файл без шаблонов: нужен store и migrate, чтобы не тянуть весь tpl*.ts.
import {uid} from './uid';
import type {Dev} from './dev';
import type {El,Block} from '../store';
import type {Built} from './tpl';
export const emptyBuild=():Built=>({h:{desktop:400,tablet:400,mobile:480},els:{desktop:[],tablet:[],mobile:[]}});
/** новые id у элементов; привязки стрелок (ab) переносятся на новые id */
export const fresh=(e:Record<Dev,El[]>):Record<Dev,El[]>=>{const out={} as Record<Dev,El[]>;for(const d of ['desktop','tablet','mobile'] as Dev[]){const mp=new Map<string,string>();const a=e[d].map(x=>{const id=uid();mp.set(x.id,id);return{...x,id}});
for(const x of a)if(x.ab){const n:{a?:string;b?:string}={};if(x.ab.a&&mp.has(x.ab.a))n.a=mp.get(x.ab.a);if(x.ab.b&&mp.has(x.ab.b))n.b=mp.get(x.ab.b);if(n.a||n.b)x.ab=n;else delete x.ab}out[d]=a}return out};
/** всё, что блок хранит кроме элементов и высот: авто-лейаут, фон, отступы, задача, направляющие, форма. Шаблон хранит то же, поэтому правки блока не теряются */
export interface BlockExtras{lay?:Block['lay'];bg?:string;pd?:[number,number];goal?:string;req?:'opt';guides?:Block['guides'];fo?:string[];fm?:Block['fm'];tm?:number}
export const EXTRA_KEYS=['lay','bg','pd','goal','req','guides','fo','fm','tm'] as const;
export const blockExtras=(c:BlockExtras):BlockExtras=>{const o:Record<string,unknown>={};for(const k of EXTRA_KEYS){const v=(c as Record<string,unknown>)[k];if(v!==undefined&&v!==null&&v!=='')o[k]=JSON.parse(JSON.stringify(v))}return o as BlockExtras};

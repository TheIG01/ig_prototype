import {keyFrom,seal,unseal,b64,unb64} from './crypto';
let key:CryptoKey|null=null;
// --- тяжёлые картинки (data:image больше ~30 КБ) лежат в IndexedDB, в зашифрованной записи остаются ссылки igpimg:… (S17) ---
const IMG_MIN=30000,IMG_PFX='igpimg:';
const mirror=new Map<string,string>(),refOf=new Map<string,string>();
const fnv=(s:string,seed:number)=>{let x=seed;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return (x>>>0).toString(36)};
const imgTx=async(m:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest):Promise<any>=>{const db=await idb();return new Promise((res,rej)=>{const r=f(db.transaction('img',m).objectStore('img'));r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})};
/** заменяет крупные картинки ссылками и кладёт их в IndexedDB; если IndexedDB недоступен, данные остаются как есть */
async function ext<T>(data:T):Promise<T>{const fresh:[string,string][]=[];
const t=JSON.stringify(data,(_k,v)=>{if(typeof v!=='string'||v.length<IMG_MIN||v.indexOf('data:image/')!==0)return v;let r=refOf.get(v);if(!r){r=IMG_PFX+fnv(v,2166136261)+fnv(v,5381)+v.length.toString(36);refOf.set(v,r);mirror.set(r,v);fresh.push([r,v])}return r});
if(fresh.length){try{await Promise.all(fresh.map(([r,v])=>imgTx('readwrite',st=>st.put(v,r))))}catch{for(const [r,v] of fresh){refOf.delete(v);mirror.delete(r)}return data}}
return JSON.parse(t)}
/** возвращает картинки на место (обратная операция к ext) */
async function hyd<T>(d:T):Promise<T>{const t=JSON.stringify(d);const refs=new Set<string>(t.match(/igpimg:[0-9a-z]+/g)||[]);if(!refs.size)return d;const m=new Map<string,string>();
await Promise.all([...refs].map(async r=>{let v:string|undefined=mirror.get(r);if(!v){try{v=await imgTx('readonly',st=>st.get(r))}catch{v=undefined}}if(v){m.set(r,v);mirror.set(r,v);refOf.set(v,r)}}));
return JSON.parse(t,(_k,v)=>typeof v==='string'&&v.indexOf(IMG_PFX)===0&&m.has(v)?m.get(v):v)}
/** картинки из файла копии (поле im) возвращаются в IndexedDB после ввода ПИН */
async function restoreIm(k:CryptoKey){const t=localStorage.getItem('igp.im');if(!t)return;try{const o=await unseal(k,t) as Record<string,string>;await Promise.all(Object.entries(o).map(([r,v])=>imgTx('readwrite',st=>st.put(v,r))));localStorage.removeItem('igp.im')}catch{/* не вышло: попробуем при следующем входе */}}

export const hasVault=()=>!!localStorage.getItem('igp.data');
export async function createVault(pin:string,data:unknown){const salt=crypto.getRandomValues(new Uint8Array(16));localStorage.setItem('igp.salt',b64(salt));key=await keyFrom(pin,salt);await save(data)}
export async function unlockVault(pin:string){const k=await keyFrom(pin,unb64(localStorage.getItem('igp.salt')!));try{const d=await unseal(k,localStorage.getItem('igp.data')!);key=k;await restoreIm(k);return await hyd(d)}catch{return null}}
export async function save(data:unknown){if(key)localStorage.setItem('igp.data',await seal(key,await ext(data)))}
export const lock=()=>{key=null};
/** небольшие секреты (ключ синхронизации): отдельная запись, зашифрована ключом ПИН; в резервные копии не попадает */
export async function saveSecret(name:string,v:unknown){if(key)localStorage.setItem('igp.'+name,await seal(key,v))}
export async function loadSecret<T>(name:string):Promise<T|null>{if(!key)return null;try{const t=localStorage.getItem('igp.'+name);return t?await unseal(key,t) as T:null}catch{return null}}
export const dropSecret=(name:string)=>localStorage.removeItem('igp.'+name);
/** снимки версий: отдельная запись, зашифрована тем же ключом */
export async function loadSnapsRaw():Promise<unknown>{if(!key)return null;try{const t=localStorage.getItem('igp.snaps');return t?await hyd(await unseal(key,t)):null}catch{return null}}
export async function saveSnapsRaw(data:unknown){if(!key)throw new Error('locked');localStorage.setItem('igp.snaps',await seal(key,await ext(data)))}
/** копия из памяти (свежая, даже если запись в браузер не удалась); без ключа берёт то, что лежит в хранилище */
export async function exportCurrent(data:unknown){if(!key||!data)return exportBackup();return JSON.stringify({app:'ig_prototype',v:1,salt:localStorage.getItem('igp.salt'),data:await seal(key,data)})}
/** перечитать данные из хранилища (после захвата управления: другая вкладка могла записать новее) */
export async function reread(){if(!key)return null;try{const t=localStorage.getItem('igp.data');return t?await hyd(await unseal(key,t)):null}catch{return null}}
/** true, если запись упала из-за нехватки места */
export const isQuota=(e:unknown)=>{const x=e as {name?:string;code?:number}|null;return !!x&&(x.name==='QuotaExceededError'||x.name==='NS_ERROR_DOM_QUOTA_REACHED'||x.code===22||x.code===1014)};
/** копия из хранилища; картинки из IndexedDB добавляются зашифрованным полем im (если ПИН введён в этой вкладке) */
export async function exportBackup(){let im:string|undefined;if(key&&mirror.size){try{im=await seal(key,Object.fromEntries(mirror))}catch{/* без картинок */}}return JSON.stringify({app:'ig_prototype',v:1,salt:localStorage.getItem('igp.salt'),data:localStorage.getItem('igp.data'),...(im?{im}:{})})}
export function importBackup(t:string){const j=JSON.parse(t);if(j.app!=='ig_prototype')throw new Error('bad');localStorage.setItem('igp.salt',j.salt);localStorage.setItem('igp.data',j.data);if(typeof j.im==='string')localStorage.setItem('igp.im',j.im);else localStorage.removeItem('igp.im')}
// --- device memory: non-extractable AES key kept in IndexedDB (no PIN on this device) ---
const idb=()=>new Promise<IDBDatabase>((res,rej)=>{const r=indexedDB.open('igp',2);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('k'))d.createObjectStore('k');if(!d.objectStoreNames.contains('img'))d.createObjectStore('img')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const kv=async(m:IDBTransactionMode,f:(s:IDBObjectStore)=>IDBRequest):Promise<any>=>{const db=await idb();return new Promise((res,rej)=>{const r=f(db.transaction('k',m).objectStore('k'));r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})};
export const rememberDevice=async()=>{if(key)await kv('readwrite',s=>s.put(key,'dev'))};
export const forgetDevice=()=>kv('readwrite',s=>s.delete('dev')).catch(()=>{});
export async function autoUnlock(){try{const k=await kv('readonly',s=>s.get('dev'));if(!k||!hasVault())return null;const d=await unseal(k,localStorage.getItem('igp.data')!);key=k;await restoreIm(k);return await hyd(d)}catch{return null}}
export async function wipe(){await forgetDevice();localStorage.removeItem('igp.data');localStorage.removeItem('igp.salt');localStorage.removeItem('igp.rem');localStorage.removeItem('igp.snaps');localStorage.removeItem('igp.sync');localStorage.removeItem('igp.im');mirror.clear();refOf.clear();await imgTx('readwrite',st=>st.clear()).catch(()=>{});key=null}

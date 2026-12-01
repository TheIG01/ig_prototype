/** Тема (авто/светлая/тёмная) и сброс раскладки. Хранится в localStorage (igp.theme) */
export type Theme='auto'|'light'|'dark';
const K='igp.theme';
export const getTheme=():Theme=>'light';
/** тёмная тема удалена: всегда светлая, старый выбор из памяти сбрасывается */
export const applyTheme=(_t?:Theme)=>{document.documentElement.removeAttribute('data-theme');try{localStorage.removeItem(K)}catch{/* память недоступна */}};
export const setTheme=(t:Theme)=>applyTheme(t);
export const resetLayout=()=>{try{['igp.sw','igp.pw','igp.fold'].forEach(k=>localStorage.removeItem(k))}catch{/* память недоступна */}location.reload()};
const mine=(k:string)=>k.startsWith('ig.')||k.startsWith('igp.');
/** все личные настройки (библиотеки блоков и элементов, корзина, раскладка, вид) одним файлом */
export function saveSettingsFile(){const o:Record<string,string>={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&mine(k))o[k]=localStorage.getItem(k)??''}}catch{/* память недоступна */}
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({kind:'ig-settings',v:1,data:o},null,1)],{type:'application/json'}));a.download='ig_settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
export async function loadSettingsFile(f:File):Promise<boolean>{try{const o=JSON.parse(await f.text()) as {kind?:string;data?:Record<string,unknown>};if(o.kind!=='ig-settings'||!o.data)return false;for(const [k,v] of Object.entries(o.data))if(mine(k)&&typeof v==='string')localStorage.setItem(k,v);return true}catch{return false}}
export function ThemeRow(){
const pick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files?.[0];if(!f)return;if(await loadSettingsFile(f))location.reload();else alert('Это не файл настроек')};i.click()};
return<>
<div className="set-row"><div><b>Мои настройки</b><p>Библиотеки блоков и элементов, корзина, раскладка одним файлом: перенеси на другой компьютер или сохрани на всякий случай</p></div><div className="btnrow"><button className="btn" onClick={saveSettingsFile}>Скачать</button><button className="btn" onClick={pick}>Загрузить</button></div></div>
<div className="set-row"><div><b>Раскладка</b><p>Ширина панелей и свёрнутые секции вернутся к исходным</p></div><button className="btn" onClick={resetLayout}>Сбросить раскладку</button></div>
</>}

/** Тема (авто/светлая/тёмная) и сброс раскладки. Хранится в localStorage (igp.theme) */
export type Theme='auto'|'light'|'dark';
const K='igp.theme';
export const getTheme=():Theme=>'light';
/** тёмная тема удалена: всегда светлая, старый выбор из памяти сбрасывается */
export const applyTheme=(_t?:Theme)=>{document.documentElement.removeAttribute('data-theme');try{localStorage.removeItem(K)}catch{/* память недоступна */}};
export const setTheme=(t:Theme)=>applyTheme(t);
export const resetLayout=()=>{try{['igp.sw','igp.pw','igp.fold'].forEach(k=>localStorage.removeItem(k))}catch{/* память недоступна */}location.reload()};
export function ThemeRow(){
return<>
<div className="set-row"><div><b>Раскладка</b><p>Ширина панелей и свёрнутые секции вернутся к исходным</p></div><button className="btn" onClick={resetLayout}>Сбросить раскладку</button></div>
</>}

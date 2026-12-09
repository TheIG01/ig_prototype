import {create} from 'zustand';
/* перетаскивание карточки из библиотеки блоков на холст: k='u' шаблон пользователя (id), k='b' встроенный блок (id=название) */
export type LibDg={k:'u'|'b';id:string};
export const useLibDrag=create<{on:LibDg|null;done:number;set:(v:LibDg|null)=>void;drop:()=>void}>(set=>({on:null,done:0,set:v=>set({on:v}),drop:()=>set(s=>({on:null,done:s.done+1}))}));

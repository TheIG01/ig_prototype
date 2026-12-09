import {create} from 'zustand';
/** выбор цели действия кликом по холсту: cb получает id элемента (или g:группа при Alt) */
interface P{cb:((id:string)=>void)|null;start:(cb:(id:string)=>void)=>void;stop:()=>void}
export const usePick=create<P>(set=>({cb:null,start:cb=>{document.body.classList.add('pick-tgt');set({cb})},stop:()=>{document.body.classList.remove('pick-tgt');set({cb:null})}}));
addEventListener('keydown',e=>{if(e.key==='Escape'&&usePick.getState().cb)usePick.getState().stop()},true);

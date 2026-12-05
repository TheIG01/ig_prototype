// Какое окно «Обновить во всех экземплярах» открыто (id шаблона) — простое общее состояние без store.
import {useSyncExternalStore} from 'react';
let cur:string|null=null;const subs=new Set<()=>void>();
const emit=()=>subs.forEach(f=>f());
export const openTplUpd=(id:string)=>{cur=id;emit()};
export const closeTplUpd=()=>{cur=null;emit()};
export const useTplUpd=():string|null=>useSyncExternalStore(cb=>{subs.add(cb);return()=>{subs.delete(cb)}},()=>cur,()=>cur);

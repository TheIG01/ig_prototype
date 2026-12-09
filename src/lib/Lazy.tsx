import {useEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
/** Рисует детей только когда место попало в видимую область (с запасом 300 px); после этого оставляет. Для длинных списков превью (библиотеки). */
export function Lazy({w,h,cls,children}:{w:number;h:number;cls?:string;children:ReactNode}){
const r=useRef<HTMLDivElement>(null);const [on,setOn]=useState(typeof IntersectionObserver==='undefined');
useEffect(()=>{if(on)return;const el=r.current;if(!el)return;const io=new IntersectionObserver(a=>{if(a.some(x=>x.isIntersecting)){setOn(true);io.disconnect()}},{rootMargin:'300px'});io.observe(el);return()=>io.disconnect()},[on]);
return on?<>{children}</>:<div ref={r} className={cls} style={{width:w,height:h}} aria-hidden="true"/>}

import {useEffect,useState} from 'react';
import {useStore} from '../../store';
const hm=(t:number)=>new Date(t).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
/** Индикатор «Сохранено · время» (внизу слева) */
export function SavedChip(){
const st=useStore(s=>s.status);const err=useStore(s=>s.saveErr);const has=useStore(s=>!!s.data);
const [at,setAt]=useState(()=>Date.now());
useEffect(()=>{if(st==='saved')setAt(Date.now())},[st]);
if(!has||err)return null;
return<div className={'savechip'+(st==='saving'?' busy':'')} role="status" aria-live="polite"><i/>{st==='saving'?'Сохраняю…':'Сохранено · '+hm(at)}</div>}
const FOC='a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
const top=()=>{const m=document.querySelectorAll<HTMLElement>('.modal');return m.length?m[m.length-1]:null};
/** Диалоги: Esc закрывает, Tab не уходит за окно, фокус внутрь и возврат; aria у иконок и окон */
export function initA11y(){
let back:HTMLElement|null=null;let had=false;
document.addEventListener('keydown',e=>{const m=top();if(!m)return;
if(e.key==='Escape'){e.stopPropagation();m.dispatchEvent(new MouseEvent('mousedown',{bubbles:true}));return}
if(e.key==='Tab'){const f=[...m.querySelectorAll<HTMLElement>(FOC)].filter(x=>x.offsetParent!==null);if(!f.length)return;
const a=document.activeElement as HTMLElement;if(!m.contains(a)){e.preventDefault();f[0].focus();return}
if(e.shiftKey&&a===f[0]){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}}},true);
const fix=()=>{
document.querySelectorAll<HTMLElement>('.modal:not([data-a11y])').forEach(m=>{m.dataset.a11y='1';const s=m.firstElementChild as HTMLElement|null;
if(s&&!s.getAttribute('role')){s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');const h=s.querySelector('h1,h2,h3,h4');if(h?.textContent)s.setAttribute('aria-label',h.textContent.trim())}});
document.querySelectorAll<HTMLElement>('button:not([aria-label]),[role=button]:not([aria-label])').forEach(b=>{if(b.textContent?.trim())return;const t=b.getAttribute('title')||b.getAttribute('data-tip');if(t)b.setAttribute('aria-label',t)});
const m=top();if(m&&!had){had=true;back=document.activeElement as HTMLElement;if(!m.contains(back)){const f=m.querySelector<HTMLElement>('input,textarea,'+FOC);f?.focus()}}
else if(!m&&had){had=false;if(back&&document.contains(back))back.focus();back=null}};
let q=0;new MutationObserver(()=>{cancelAnimationFrame(q);q=requestAnimationFrame(fix)}).observe(document.body,{childList:true,subtree:true});fix()}

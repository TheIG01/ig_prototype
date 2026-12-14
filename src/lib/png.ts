import type {Project} from '../store';import type {Dev} from './dev';import {buildHtml} from './share';import {vView} from './variants';
/** PNG страницы (все блоки подряд) в масштабе sc: рендер готового HTML в скрытом iframe → SVG foreignObject → canvas. Шрифты Google не встраиваются (системный запасной). */
export async function pagePng(p:Project,sheetId:string,dev:Dev,sc=1,blockId?:string,vi?:number):Promise<Blob>{
const sub={...p,sheets:p.sheets.filter(s=>s.id===sheetId).map(s=>blockId?{...s,blocks:s.blocks.filter(b=>b.id===blockId).map(b=>vi===undefined?b:vView(b,vi))}:s)};
const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-99999px;top:0;width:'+(dev==='desktop'?1440:dev==='tablet'?768:390)+'px;height:900px;border:0';document.body.appendChild(f);
try{await new Promise<void>(r=>{f.onload=()=>r();f.srcdoc=buildHtml(sub,'proto',{dev,still:true})});await new Promise(r=>setTimeout(r,500));
const d=f.contentDocument!,fi=d.querySelector('.fi') as HTMLElement|null;if(!fi)throw new Error('Страница пустая');
const w=parseFloat(fi.style.width),h=parseFloat(fi.style.height);const n=fi.cloneNode(true) as HTMLElement;n.style.transform='none';n.style.position='relative';
n.querySelectorAll('.cmk,.bd').forEach(x=>x.remove());
const css=(d.querySelector('style')?.textContent||'');
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w*sc+'" height="'+h*sc+'" viewBox="0 0 '+w+' '+h+'"><foreignObject width="'+w+'" height="'+h+'"><div xmlns="http://www.w3.org/1999/xhtml"><style>'+css.replace(/@import[^;]*;/g,'')+'</style>'+new XMLSerializer().serializeToString(n)+'</div></foreignObject></svg>';
const img=new Image();await new Promise<void>((ok,no)=>{img.onload=()=>ok();img.onerror=()=>no(new Error('Не удалось отрисовать'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
const c=document.createElement('canvas');c.width=Math.round(w*sc);c.height=Math.round(h*sc);const x=c.getContext('2d')!;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0);
return await new Promise<Blob>((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('PNG не создан')),'image/png'))}finally{f.remove()}}

/** Склеивает несколько PNG друг под другом в один файл (по центру, белый фон) */
export async function stitchPng(bl:Blob[]):Promise<Blob>{
const im=await Promise.all(bl.map(b=>new Promise<HTMLImageElement>((ok,no)=>{const u=URL.createObjectURL(b);const i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>no(new Error('Не удалось склеить'));i.src=u})));
const gap=24,W=Math.max(...im.map(i=>i.width)),H=im.reduce((a,i)=>a+i.height,0)+gap*(im.length-1);
if(W*H>1.2e8)throw new Error('Файл слишком большой: уменьши число страниц');
const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d')!;x.fillStyle='#e5e7eb';x.fillRect(0,0,W,H);let y=0;for(const i of im){x.drawImage(i,Math.round((W-i.width)/2),y);y+=i.height+gap}
return await new Promise<Blob>((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('PNG не создан')),'image/png'))}

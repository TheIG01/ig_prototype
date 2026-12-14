import type {Data,El,Block} from '../store';
const KN:Record<string,string>={x:'положение',y:'положение',w:'размер',h:'размер',text:'текст',fill:'заливка',stroke:'обводка',sw:'обводка',r:'скругление',rc:'скругление',op:'прозрачность',c:'цвет текста',fs:'размер шрифта',b:'жирность',al:'выравнивание',g:'группа',g2:'группа',hid:'видимость',lk:'замок',nm:'имя слоя',rot:'поворот',shadow:'тень',blur:'размытие',acts:'действия',ff:'поле формы',cp:'компонент',go:'ссылка',ln:'ссылка'};
const DEVS=['desktop','tablet','mobile'] as const;
const R=(o:object,k:string)=>JSON.stringify((o as Record<string,unknown>)[k]);
const ks=(a:El,b:El)=>{const o:string[]=[];for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(k!=='id'&&R(a,k)!==R(b,k)){const n=KN[k]??k;if(!o.includes(n))o.push(n)}return o};
/** Короткое описание изменения между двумя снимками проекта. Сравнение по ссылкам (immer), поэтому быстро */
export function diffLabel(a:Data,b:Data):string{
if(a===b)return 'Без изменений';
const pa=new Map(a.projects.map(p=>[p.id,p]));
if(a.projects.length!==b.projects.length)return b.projects.length>a.projects.length?'Новый проект':'Удалён проект';
if(a.blockTpls!==b.blockTpls)return 'Библиотека блоков';if(a.siteTypes!==b.siteTypes)return 'Типы сайтов';
for(const p of b.projects){const q=pa.get(p.id);if(!q||q===p)continue;
if(q.sheets.length!==p.sheets.length)return p.sheets.length>q.sheets.length?'Добавлена страница':'Удалена страница';
for(let i=0;i<p.sheets.length;i++){const s=p.sheets[i],r=q.sheets[i];if(s===r)continue;
if(s.blocks.length!==r.blocks.length)return s.blocks.length>r.blocks.length?'Добавлен блок':'Удалён блок';
for(let j=0;j<s.blocks.length;j++){const bb:Block=s.blocks[j],ba:Block=r.blocks[j];if(bb===ba)continue;
if(bb.id!==ba.id)return 'Порядок блоков';
let add=0,del=0;const ch:string[][]=[];
for(const d of DEVS){const x=ba.els[d],y=bb.els[d];if(x===y)continue;const mx=new Map(x.map(e=>[e.id,e]));
for(const e of y){const o=mx.get(e.id);if(!o)add++;else if(o!==e){const k=ks(o,e);if(k.length)ch.push(k)}}
const my=new Set(y.map(e=>e.id));for(const e of x)if(!my.has(e.id))del++;
if(!add&&!del&&!ch.length&&x.map(e=>e.id).join()!==y.map(e=>e.id).join())return 'Порядок слоёв'}
if(add&&!del)return 'Добавлено элементов: '+add;if(del&&!add)return 'Удалено элементов: '+del;if(add&&del)return 'Замена элементов';
if(ch.length===1)return 'Элемент: '+ch[0].slice(0,2).join(', ');
if(ch.length>1){const k0=ch[0].join(', ');return ch.every(c=>c.join(', ')===k0)?k0[0].toUpperCase()+k0.slice(1)+': '+ch.length+' эл.':'Изменено элементов: '+ch.length}
const bk=['title','text','h','bg','pd','goal','quiz','fm','an','stk','rv','dv'].filter(k=>R(ba,k)!==R(bb,k));
return bk.length?'Блок «'+(bb.title||'без названия').slice(0,24)+'»':'Правка блока'}
return 'Страница «'+(s.name||'').slice(0,24)+'»'}
return 'Проект «'+(p.name||'').slice(0,24)+'»'}
return 'Правка'}

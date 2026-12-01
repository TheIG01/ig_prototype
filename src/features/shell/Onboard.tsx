import {useState} from 'react';
import {X} from 'lucide-react';

const KEY='igp.onb';
const STEPS:[string,string][]=[
['1. Создай проект','Слева нажми «Новый проект», выбери тип сайта и название.'],
['2. Добавь блоки','Блок это секция страницы. Жми A или «+» между блоками, выбирай из библиотеки.'],
['3. Рисуй и делись','Enter открывает блок для редактирования. Ctrl+K покажет все команды, «?» горячие клавиши.']];
const seen=()=>{try{return localStorage.getItem(KEY)==='1'}catch{return true}};

/** Короткий онбординг: показывается один раз, закрывается Esc или кнопкой */
export default function Onboard(){
const [open,setOpen]=useState(()=>!seen());const [i,setI]=useState(0);
if(!open)return null;
const done=()=>{try{localStorage.setItem(KEY,'1')}catch{/* память недоступна */}setOpen(false)};
const last=i===STEPS.length-1;
return<div className="onb" role="dialog" aria-label="Быстрый старт" onKeyDown={e=>{if(e.key==='Escape')done()}}>
<button type="button" className="btn ic onb-x" aria-label="Закрыть" onClick={done}><X size={16}/></button>
<b>{STEPS[i][0]}</b><p>{STEPS[i][1]}</p>
<div className="onb-f"><span className="onb-d">{STEPS.map((_,k)=><i key={k} className={k===i?'on':''}/>)}</span>
<button type="button" className="btn ghost" onClick={done}>Пропустить</button>
<button type="button" className="btn pri" autoFocus onClick={()=>last?done():setI(i+1)}>{last?'Начать':'Дальше'}</button></div></div>}

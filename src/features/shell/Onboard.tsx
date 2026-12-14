import {useState} from 'react';
import {X} from 'lucide-react';

const KEY='igp.onb';
const STEPS:[string,string][]=[
['1. Создай проект','Слева нажми «Новый проект», выбери тип сайта и название. Данные хранятся только в этом браузере.'],
['2. Добавь блоки','Блок — это секция страницы. Жми A или «+» между блоками и выбирай из библиотеки.'],
['3. Правь элементы','Enter открывает блок. Справа — настройки элемента: положение, стиль, действия («Когда → Сделать»).'],
['4. Формы, попапы, квиз','Формы и попапы берутся из библиотеки элементов. Квиз считает цену и ветвит вопросы во вкладке «Расчёт цены».'],
['5. Покажи заказчику','«Просмотр» — как на реальном сайте. «Экспорт» даёт интерактивный HTML, «Отчёт» — PDF по разделам.'],
['6. Всё под рукой','Ctrl+K — поиск по всем командам, «?» — горячие клавиши, Ctrl+Alt+Z — история. Не забывай делать резервную копию.']];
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

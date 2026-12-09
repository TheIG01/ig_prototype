/** Единая система «Действия»: Когда (триггер) → Сделать → над чем. Хранится в El.acts; старое El.act читается как «по клику». */
export type ActOn='click'|'hover'|'load'|'timer'|'scroll'|'exit'|'submit';
export type ActDo='show'|'hide'|'toggle'|'popup'|'close'|'page'|'anchor'|'link'|'set'|'step'|'stepb';
export interface Act{on:ActOn;do:ActDo;ms?:number;t?:string;v?:string;fx?:'none'|'fade'|'slide'|'scale';dur?:number;bf?:string;bm?:{v:string;t:string}[]}
export const ON_L:[ActOn,string][]=[['click','Нажатие'],['hover','Наведение'],['load','Загрузка страницы'],['timer','Через время'],['scroll','Прокрутка до элемента'],['exit','Выход с сайта (ПК)'],['submit','Отправка формы (поля верны)']];
export const DO_L:[ActDo,string][]=[['show','Показать'],['hide','Скрыть'],['toggle','Показать / скрыть'],['popup','Открыть попап'],['close','Закрыть попап'],['page','Перейти на страницу'],['anchor','Прокрутить к блоку'],['link','Открыть ссылку'],['set','Подставить значение в поле'],['step','Шаг формы: далее (с проверкой полей)'],['stepb','Шаг формы: назад']];
export const FX_L:[NonNullable<Act['fx']>,string][]=[['fade','Проявление'],['slide','Сдвиг'],['scale','Увеличение'],['none','Без анимации']];
/** какой тип цели нужен действию */
export const tKind=(d:ActDo):'el'|'sheet'|'blk'|'url'|'fld'|'stp'|''=>d==='step'||d==='stepb'?'stp':d==='show'||d==='hide'||d==='toggle'?'el':d==='popup'||d==='page'?'sheet':d==='anchor'?'blk':d==='link'?'url':d==='set'?'fld':'';
export const actsOf=(e:{acts?:Act[];act?:{k:'show'|'hide'|'toggle';target:string}}):Act[]=>e.acts?.length?e.acts:e.act?[{on:'click',do:e.act.k,t:e.act.target}]:[];

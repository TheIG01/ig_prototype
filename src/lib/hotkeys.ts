/** Единый реестр справки по горячим клавишам: [раздел, [[клавиши, действие]]]. Источник для модалки, печати и подсказок. */
export const HELP:[string,[string,string][]][]=[
['Инструменты',[['V','Выбор'],['T','Текст'],['R','Прямоугольник'],['B','Кнопка'],['F','Фрейм (Ctrl+Alt+G: во фрейм)'],['U','Поле ввода'],['I','Изображение'],['L','Линия'],['O','Круг']]],
['Комментарии',[['C','Режим комментариев: клик по холсту ставит пин'],['Esc','Закрыть ветку и режим']]],
['Библиотека элементов',[['Alt+2 или Shift+I','Открыть'],['Ctrl+Alt+K','Сохранить выделенное'],['Ctrl+Alt+B','Отсоединить от библиотеки']]],
['Правка',[['Ctrl+Z','Отменить'],['Ctrl+Shift+Z','Повторить'],['Ctrl+C / X / V','Копировать, вырезать, вставить'],['Ctrl+D','Дублировать'],['Ctrl+Alt+C / V','Копировать и вставить стиль'],['Shift+H / V','Отразить выбранное слева направо / сверху вниз'],['Ctrl+Shift+стрелки','Перенести выбранное на другую сторону блока'],['Alt+Shift+H / V','Равные промежутки (от трёх элементов)'],['Alt+A / D / W / S / H / V','Выровнять влево, вправо, вверх, вниз, по центру'],['Shift+X','Поменять заливку и обводку'],['Alt+/','Убрать заливку'],['Shift+/','Убрать обводку'],['1 … 9, 0','Прозрачность 10% … 90%, 0 это 100%'],['Shift при масштабе','Сохранять пропорции'],['Alt при масштабе','Менять размер от центра'],['Alt + перетаскивание','Скопировать элемент'],['Ctrl+Alt+Shift+H / V','Равные промежутки (от трёх элементов)'],['Delete','Удалить'],['Двойной клик / Enter','Править текст прямо на элементе'],['Esc / Ctrl+Enter','Закончить правку текста'],['Tab','Следующий элемент'],['Esc','Снять выделение'],['Shift+клик','Добавить в выделение или убрать'],['Рамка по пустому месту','Выделить несколько'],['Ctrl+A','Выделить всё в блоке'],['Ctrl+G / Ctrl+Shift+G','Сгруппировать / разгруппировать'],['Ctrl+клик','Элемент внутри группы'],['Alt+перетаскивание','Копия элемента'],['Shift+A','Авто-лейаут: включить или убрать'],['Ctrl+перетаскивание','Переставить элемент внутри авто-лейаута'],['Удерживать Alt','Расстояния до соседних элементов и краёв блока'],['Alt+A / D / W / S','Выровнять влево / вправо / вверх / вниз'],['Alt+H / V','Выровнять по центру'],['Ctrl+Alt+H / V','Равные промежутки'],['Shift+угол','Менять размер с пропорциями'],['Ctrl+R','Переименовать слой'],['Enter / Shift+Enter','В группу / на уровень выше'],['Ctrl+Alt+A','Выделить такие же'],['Ctrl+Shift+A','Выделить всё, кроме выбранного']]],
['Блоки',[['A','Добавить блок: с нуля или из библиотеки'],['Enter','Войти в блок (редактировать)'],['Ctrl+Enter','Сохранить и выйти из блока'],['Alt+↑ / ↓','Блок выше / ниже'],['Ctrl+D','Дублировать блок или элемент'],['Esc','Шаг вверх: элемент → блок → ничего']]],
['Текст (двойной клик по тексту)',[['Ctrl+B / I / U','Жирный, курсив, подчёркнутый'],['Ctrl+Shift+X','Зачёркнутый'],['Ctrl+K','Ссылка на выделенное слово'],['Enter','Новая строка'],['Ctrl+Enter или Esc','Закончить правку']]],
['Положение',[['Ctrl+B','Жирный текст (элемент целиком)'],['Стрелки','Сдвиг на 1 px'],['Shift+стрелки','Сдвиг на 10 px (шаг меняется в Настройках)'],['Shift при перетаскивании','Двигать строго по одной оси'],['Alt при перетаскивании','Без привязки'],['Ctrl+]','Слой выше'],['Ctrl+[','Слой ниже'],['] / [','Сразу на передний / задний план'],['Ctrl+Shift+]','На передний план (для нескольких сохраняет порядок)'],['Ctrl+Shift+[','На задний план']]],
['Вид и команды',[['P','Просмотр для заказчика'],['Пробел + перетаскивание','Панорама'],['Ctrl + колесо','Масштаб'],['+ / −','Масштаб'],['Shift+0','100%'],['Shift+1','Вписать'],['Shift+2','Приблизить выделенное'],['Shift+R','Линейки'],["Ctrl+'",'Точечная сетка'],['Ctrl+;','Направляющие'],["Ctrl+Shift+'",'Колонки'],['Alt+Shift+1 / 2 / 3','Desktop, Tablet, Mobile'],['Alt+1 или Alt+L','Панель «Слои»'],['Alt+8','Свойства элемента'],['Shift+H / Shift+V','Отразить элемент или группу'],['Ctrl+\\','Панель проектов'],['Ctrl+Shift+\\','Правая панель: скрыть или показать'],['Ctrl+.','Режим фокуса: только холст'],['Ctrl+K','Команды'],['?','Горячие клавиши']]],
['История и справка',[['Ctrl+Alt+Z','История изменений: вернуться к шагу'],['Ctrl+/ или ?','Горячие клавиши']]]];
/** клавиши по началу названия действия (для подсказок) */
export const keyFor=(l:string)=>{for(const[,r]of HELP)for(const[k,x]of r)if(x.startsWith(l))return k;return''};
/** S18: реестр действий-хоткеев. Один источник и для обработчиков (hk), и для подсказок (tip). mod = Ctrl или Cmd. Совпадение точное по Ctrl/Shift/Alt. */
export type Hk={c:string|string[];mod?:1;shift?:1;alt?:1;show:string};
export const HK:Record<string,Hk>={
rulers:{c:'KeyR',shift:1,show:'Shift+R'},zoom100:{c:'Digit0',shift:1,show:'Shift+0'},zoomFit:{c:'Digit1',shift:1,show:'Shift+1'},zoomSel:{c:'Digit2',shift:1,show:'Shift+2'},
zoomIn:{c:['Equal','NumpadAdd'],show:'+'},zoomOut:{c:['Minus','NumpadSubtract'],show:'−'},
group:{c:'KeyG',mod:1,show:'Ctrl+G'},ungroup:{c:'KeyG',mod:1,shift:1,show:'Ctrl+Shift+G'},wrapFrame:{c:'KeyG',mod:1,alt:1,show:'Ctrl+Alt+G'},
dup:{c:'KeyD',mod:1,show:'Ctrl+D'},styCopy:{c:'KeyC',mod:1,alt:1,show:'Ctrl+Alt+C'},styPaste:{c:'KeyV',mod:1,alt:1,show:'Ctrl+Alt+V'},
selMatch:{c:'KeyA',mod:1,alt:1,show:'Ctrl+Alt+A'},selInv:{c:'KeyA',mod:1,shift:1,show:'Ctrl+Shift+A'},selAll:{c:'KeyA',mod:1,show:'Ctrl+A'},rename:{c:'KeyR',mod:1,show:'Ctrl+R'},
saveLib:{c:'KeyK',mod:1,alt:1,show:'Ctrl+Alt+K'},detach:{c:'KeyB',mod:1,alt:1,show:'Ctrl+Alt+B'},
autoLay:{c:'KeyA',shift:1,show:'Shift+A'},flipH:{c:'KeyH',shift:1,show:'Shift+H'},flipV:{c:'KeyV',shift:1,show:'Shift+V'},
hide:{c:'KeyH',mod:1,shift:1,show:'Ctrl+Shift+H'},lock:{c:'KeyL',mod:1,shift:1,show:'Ctrl+Shift+L'},
distH:{c:'KeyH',alt:1,shift:1,show:'Alt+Shift+H'},distV:{c:'KeyV',alt:1,shift:1,show:'Alt+Shift+V'},
alL:{c:'KeyA',alt:1,show:'Alt+A'},alR:{c:'KeyD',alt:1,show:'Alt+D'},alC:{c:'KeyH',alt:1,show:'Alt+H'},alT:{c:'KeyW',alt:1,show:'Alt+W'},alB:{c:'KeyS',alt:1,show:'Alt+S'},alM:{c:'KeyV',alt:1,show:'Alt+V'},
front:{c:['BracketRight'],mod:1,shift:1,show:'Ctrl+Shift+]'},back:{c:['BracketLeft'],mod:1,shift:1,show:'Ctrl+Shift+['},fwd:{c:'BracketRight',mod:1,show:'Ctrl+]'},bwd:{c:'BracketLeft',mod:1,show:'Ctrl+['},
scaleTxt:{c:'KeyK',show:'K'},addBlock:{c:'KeyA',show:'A'},insert:{c:'KeyE',show:'E'},circle:{c:'KeyO',show:'O'},frame:{c:'KeyF',show:'F'},
openLib:{c:'Digit2',alt:1,show:'Alt+2'},openLib2:{c:'KeyI',shift:1,show:'Shift+I'},
undo:{c:'KeyZ',mod:1,show:'Ctrl+Z'},redo:{c:'KeyZ',mod:1,shift:1,show:'Ctrl+Shift+Z'},hist:{c:'KeyZ',mod:1,alt:1,show:'Ctrl+Alt+Z'},
cmd:{c:'KeyK',mod:1,show:'Ctrl+K'},preview:{c:'KeyP',show:'P'},keys:{c:'Slash',mod:1,show:'Ctrl+/'},save:{c:'KeyS',mod:1,show:'Ctrl+S'},rpanel:{c:'Backslash',mod:1,shift:1,show:'Ctrl+Shift+\\'},lpanel:{c:'Backslash',mod:1,show:'Ctrl+\\'},focus:{c:'Period',mod:1,show:'Ctrl+.'},redoY:{c:'KeyY',mod:1,show:'Ctrl+Y'},layers:{c:'KeyL',alt:1,show:'Alt+L'},layers1:{c:'Digit1',alt:1,show:'Alt+1'},props:{c:'Digit8',alt:1,show:'Alt+8'},
};
/** событие подходит под действие id */
export const hk=(e:KeyboardEvent,id:string):boolean=>{const h=HK[id];if(!h)return false;const cs=Array.isArray(h.c)?h.c:[h.c];
return cs.includes(e.code)&&(e.ctrlKey||e.metaKey)===!!h.mod&&e.shiftKey===!!h.shift&&e.altKey===!!h.alt};
/** подпись для title: «Сгруппировать (Ctrl+G)» */
export const tip=(id:string,label:string)=>HK[id]?label+' ('+HK[id].show+')':label;

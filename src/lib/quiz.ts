// Квиз: настройки (QuizCfg), проверка по правилам автора и сборщик макета quizFrame.
// quizFrame чистая функция без внешних зависимостей: редактор, миниатюры и экспортированный HTML вызывают один и тот же код,
// поэтому в просмотре квиз работает по тем же настройкам, что и в редакторе. Внутри quizFrame нельзя ссылаться ни на что вне функции (она вставляется в страницу как текст).
import type {El} from '../store';
import type {Dev} from './dev';

/** вариант ответа: t текст, img подпись к фото, res решение «Название | цена», ic эмодзи, sub пояснение, bd метка («Хит», «−10%») */
export interface QOpt{t:string;img?:string;res?:string;ic?:string;sub?:string;bd?:string;pr?:number;mu?:number;go?:string;pt?:number}
/** Свои блоки на шаге. slot: top над заголовком, after под заголовком, before над вариантами, below под вариантами, bottom над кнопкой, side боковая колонка (на ПК; на других экранах идёт под вариантами) */
export type QSlot='top'|'after'|'before'|'below'|'bottom'|'side';
export type QExKind='chips'|'gifts'|'note'|'badge'|'steps'|'timer'|'proof'|'image'|'space'|'calc';
export type QExSt='soft'|'line'|'dark'|'accent'|'plain';
export interface QEx{id:string;k:QExKind;slot:QSlot;title:string;items:string[];st:QExSt;al:'l'|'c';cols:number;ic:string;h:number;mins:number;dev:Dev[]}
export const EX_SLOTS:[QSlot,string][]=[['top','Вверху, над заголовком'],['after','Под заголовком'],['before','Над вариантами'],['below','Под вариантами'],['bottom','Внизу, над кнопкой'],['side','Сбоку (на ПК)']];
export const EX_KINDS:[QExKind,string,string][]=[['chips','Выгоды плашками','Ряд коротких плашек: «Бесплатный замер», «Гарантия 3 года»'],['gifts','Подарки карточками','Карточки с иконкой: «Название | пояснение»'],['note','Текстовый блок','Заголовок и текст в рамке или без'],['badge','Стикер','Одна заметная плашка'],['steps','Шаги по пунктам','Нумерованный список: что будет дальше'],['timer','Таймер скидки','Обратный отсчёт с текстом'],['proof','Соцдоказательство','Звёзды и строка: «4,9 · 1 200 отзывов»'],['image','Фото','Заглушка под фото или картинку'],['space','Отступ','Пустое место заданной высоты'],['calc','Итог расчёта','Крупная цифра стоимости по ответам: {sum}']];
const rid=()=>Math.random().toString(36).slice(2,8);
/** новый блок с готовым наполнением под тип */
export const exNew=(k:QExKind,slot?:QSlot):QEx=>{const b:QEx={id:rid(),k,slot:'below',title:'',items:[],st:'soft',al:'l',cols:0,ic:'',h:0,mins:15,dev:[]};
if(k==='chips'){b.slot='top';b.al='c';b.items=['Бесплатный замер','Гарантия 3 года','Монтаж за 1 день'];b.ic='✓'}
if(k==='gifts'){b.slot='bottom';b.title='Подарки за прохождение:';b.items=['Расчёт стоимости | персональная смета','Скидка на монтаж | закрепим за номером','Консультация мастера | бесплатно'];b.ic='🎁';b.st='line'}
if(k==='note'){b.title='Важно';b.items=['Короткий текст, который помогает дойти до конца']}
if(k==='badge'){b.slot='after';b.al='c';b.title='🔥 Акция до конца недели';b.st='dark'}
if(k==='steps'){b.title='Что будет дальше:';b.items=['Подберём варианты','Посчитаем стоимость','Позвоним и уточним детали']}
if(k==='timer'){b.slot='after';b.al='c';b.title='Скидка закреплена ещё {t}';b.st='accent'}
if(k==='proof'){b.slot='below';b.al='c';b.title='4,9 из 5 · уже 1 200 довольных клиентов';b.st='plain'}
if(k==='image'){b.title='Фото';b.h=0}
if(k==='space'){b.h=24}
if(k==='calc'){b.slot='after';b.al='c';b.st='accent';b.title='Ориентировочная стоимость';b.items=['{sum}','Точную смету подтвердит мастер после замера']}
if(slot)b.slot=slot;return b};
export interface QLook{acc:string;ink:string;soft:string;line:string;mute:string;r:number;br:number;bd:number;sel:'outline'|'fill';ta:'c'|'l';badge:boolean;badgeText:string}
/** правило перехода: если выбраны ответы (c: шаг по id и номер варианта), И/ИЛИ, то перейти на шаг go (id шага или @end: к финалу) */
export interface QRule{c:{s:string;o:number}[];op:'and'|'or';go:string}
/** калькулятор: итог = (base + сумма цен ответов) × произведение множителей; f своя формула (base, add, mu, a1..a8 цены по шагам, m1..m8 множители), disc скидка %, spread разброс ±% для «от–до», round шаг округления */
export interface QCalc{on:boolean;base:number;unit:string;spread:number;round:number;disc:number;live:boolean;liveText:string;f:string}
export const baseCalc=():QCalc=>({on:false,base:0,unit:'₽',spread:0,round:100,disc:0,live:true,liveText:'Ориентировочно: {sum}',f:''});
export interface QStep{go?:string;rl?:QRule[];id?:string;q:string;sub?:string;tag?:string;nx?:string;img?:'none'|'sm'|'md'|'lg';auto?:0|1;max?:number;msg:string;lay:'cards'|'list'|'pills'|'big';cols:2|3|4;multi?:boolean;skip?:boolean;left:number;opts:QOpt[];ex?:QEx[];kind?:'num'|'text'|'slider';other?:string;sp?:number;ph?:string;unit?:string;lo?:number;hi?:number;pu?:number}
/** экран-результат: показывается на «Спасибо», если набранные баллы (QOpt.pt) попали в диапазон from–to; url — страница/сайт, rd — авто-переход через N секунд (0 — только кнопка) */
export interface QRes{id:string;from:number;to:number;title:string;text:string;cta:string;url:string;rd:number}
export interface QuizCfg{
v:1;gen:string;title:string;sub:string;sticker:string;
progress:'bar'|'tabs'|'none';giftsTop:boolean;giftsSide:boolean;giftsTitle:string;gifts:string[];
cons:{on:boolean;name:string;role:string;phone:string;online:boolean};
counter:boolean;card:boolean;chips:boolean;noun:[string,string,string];total:number;counterStart:string;counterAfter:string;cardTitle:string;cardDef:string;
bonus:{kind:'percent'|'discount'|'gift'|'steps';per:number;unit:string;text:string;done:string};
txt:{next:string;back:string;skip:string};auto:boolean;back:boolean;
look:QLook;side:{l:boolean;w:number};
steps:QStep[];exq:QEx[];promo?:{on:boolean;mins:number;text:string;end:string;st:QExSt};
bridge:{on:boolean;q:string;msg:string;opts:string[];ex:QEx[]};
phone:{title:string;sub:string;hint:string;ph:string;cta:string;consent:string;remind:string;msg:string;matchTitle:string;timer:boolean;mins:number;timerText:string;stock:string;proof:string;msgr:boolean;ex:QEx[]};
load:{on:boolean;title:string;sub:string;lines:string[];ans:boolean;ms:number;bar:boolean;counter:boolean;counterText:string;found:boolean;doneTitle:string;auto:boolean;cta:string;ex:QEx[]};
thanks:{title:string;text:string;steps:string[];msg:string;cta:string;copy:string;ex:QEx[]};
/** свои элементы, нарисованные на холсте: по экранам (ключ screenKey) и устройствам */
ov?:Record<string,Partial<Record<Dev,El[]>>>;
calc?:QCalc;results?:QRes[];
view:number}
/** состояние прохождения: pos позиция в потоке (вопросы, прокладка, телефон, загрузка, спасибо), ans выбранные варианты по шагам, li шаг «подбора» */
export interface QState{pos:number;ans:number[][];phone?:string;consent?:boolean;err?:string;li?:number;demo?:boolean;hist?:number[];val?:string[];oth?:string[]}
export interface QOut{h:number;els:El[];kinds:string[];ln:number}

export const UNKNOWN=/не знаю|консульт|затрудня|не определ|пока присматр/i;
export const BONUS_TXT:Record<QuizCfg['bonus']['kind'],string>={percent:'Расчёт пройден на {p}%',discount:'Скидка за ответы: {d}',gift:'До секретного подарка: {ra}',steps:'Шаг {n} из {all}'};
export const BONUS_NAME:Record<QuizCfg['bonus']['kind'],string>={percent:'Процент прохождения',discount:'Скидка растёт с каждым ответом',gift:'Сколько ответов до подарка',steps:'Номер шага'};
export const TOKENS:[string,string][]=[['{q}','число вопросов'],['{qw}','«4 вопроса»'],['{n}','номер шага'],['{all}','всего шагов'],['{p}','процент'],['{k}','дано ответов'],['{r}','осталось ответов'],['{ra}','«3 ответа»'],['{d}','скидка сейчас'],['{dmax}','скидка в конце'],['{left}','решений осталось'],['{noun}','слово «решений»'],['{via}','куда отправить'],['{ans}','ответы одной строкой — для заявки'],['{t}','время таймера (в тексте таймера)'],['{c}','счётчик на экране подбора'],['{cn}','слово к счётчику подбора']];

const mkStep=(q:string,opts:string[],o:Partial<QStep>={}):QStep=>({id:rid(),q,msg:'',lay:'cards',cols:3,left:10,opts:opts.map(t=>({t})),...o});
export const baseLook=():QLook=>({acc:'#0F172A',ink:'#0F172A',soft:'#F1F5F9',line:'#CBD5E1',mute:'#64748B',r:14,br:10,bd:1.5,sel:'outline',ta:'c',badge:true,badgeText:'Вопрос {n} из {q}'});
export const baseCfg=():QuizCfg=>({v:1,gen:'g4',title:'Ответь на {qw} и получи подбор решений со скидкой до {dmax}',sub:'Подберём варианты под твои ответы за 1 минуту',sticker:'подарок за прохождение теста',
progress:'bar',giftsTop:false,giftsSide:true,giftsTitle:'В конце получишь:',gifts:['Персональную подборку решений','Расчёт стоимости и сроков','Подарок за прохождение теста'],
cons:{on:true,name:'Иван',role:'Старший мастер компании',phone:'+7 (999) 999-99-99',online:true},
counter:true,card:true,chips:true,noun:['решение','решения','решений'],total:38,counterStart:'Подбираем из {left} {noun}',counterAfter:'Осталось {left} {noun}',cardTitle:'Предварительно подходит:',cardDef:'Подбор по твоим ответам | уточним на следующем шаге',
bonus:{kind:'percent',per:500,unit:'₽',text:BONUS_TXT.percent,done:'Подарок открыт'},
txt:{next:'Далее',back:'Назад',skip:'Пропустить вопрос'},auto:false,back:true,look:baseLook(),side:{l:false,w:360},
steps:[mkStep('Первый простой вопрос',['Вариант 1','Вариант 2','Вариант 3','Не знаю / нужна консультация'],{msg:'Отвечай как есть, остальное уточнит менеджер',left:21}),mkStep('Второй простой вопрос',['Вариант 1','Вариант 2','Вариант 3','Не знаю / нужна консультация'],{left:14}),mkStep('Третий простой вопрос',['Вариант 1','Вариант 2','Не знаю / нужна консультация'],{left:9}),mkStep('Когда планируешь начать?',['В ближайший месяц','Через 1–3 месяца','Пока присматриваюсь','Нужна консультация'],{lay:'list',cols:2,left:4})],exq:[],
bridge:{on:true,q:'Куда отправить расчёт?',msg:'Выбери, как удобнее получить результат',opts:['WhatsApp','SMS','Бесплатная консультация по телефону: хочу узнать подробнее об акциях'],ex:[]},
phone:{title:'Система подобрала {left} {noun} под твои ответы',sub:'Оставь номер: сразу откроем персональный расчёт и закрепим подарок',hint:'Введи номер телефона',ph:'+7',cta:'Получить результат + бонусы',consent:'Согласен с политикой конфиденциальности',remind:'Скидка {d} и подарок закрепятся за этим номером',msg:'Остался последний шаг, подарок уже ждёт',matchTitle:'Уже подобрано для тебя:',timer:true,mins:15,timerText:'Подарок закреплён за номером ещё {t}',stock:'Сегодня осталось 3 места на бесплатный расчёт',proof:'За сегодня расчёт получили 17 человек',msgr:true,ex:[]},
load:{on:true,title:'Подбираем решение под твои ответы',sub:'Сверяем ответы с каталогом, это займёт несколько секунд',lines:['Считаем стоимость и сроки…','Закрепляем скидку и подарок…'],ans:true,ms:900,bar:true,counter:true,counterText:'Осталось подходящих вариантов: {c}',found:true,doneTitle:'Подобрано: {left} {noun}',auto:true,cta:'Показать результат',ex:[]},
thanks:{title:'Результат отправлен, подарок закреплён за тобой',text:'Менеджер свяжется в течение 15 минут и пришлёт персональный расчёт',steps:['Менеджер позвонит и уточнит детали','Пришлём расчёт стоимости и сроков','Зафиксируем скидку и подарок'],msg:'Спасибо за ответы, всё уже в работе',cta:'Пройти квиз заново',copy:'',ex:[]},view:0});

const cleanEx=(raw:unknown):QEx[]=>{if(!Array.isArray(raw))return[];const KS=EX_KINDS.map(x=>x[0]),SL=EX_SLOTS.map(x=>x[0]);const SS=['soft','line','dark','accent','plain'];
return raw.slice(0,12).filter((x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object').map(x=>{const k=KS.includes(x.k as QExKind)?x.k as QExKind:'note';const b=exNew(k);
return{id:typeof x.id==='string'&&x.id?x.id.slice(0,12):b.id,k,slot:SL.includes(x.slot as QSlot)?x.slot as QSlot:b.slot,title:typeof x.title==='string'?x.title.slice(0,160):b.title,items:Array.isArray(x.items)?x.items.filter((v:unknown):v is string=>typeof v==='string').slice(0,8):[],st:SS.includes(x.st as string)?x.st as QExSt:'soft',al:x.al==='c'?'c':'l',cols:Math.max(0,Math.min(4,Math.round(+(x.cols as number)||0))),ic:typeof x.ic==='string'?x.ic.slice(0,4):'',h:Math.max(0,Math.min(400,Math.round(+(x.h as number)||0))),mins:Math.max(1,Math.min(9999,Math.round(+(x.mins as number)||15))),dev:Array.isArray(x.dev)?x.dev.filter((d:unknown):d is Dev=>d==='desktop'||d==='tablet'||d==='mobile'):[]}})};
const cleanOv=(raw:unknown):QuizCfg['ov']=>{if(!raw||typeof raw!=='object')return undefined;const out:NonNullable<QuizCfg['ov']>={};for(const [k,v] of Object.entries(raw as Record<string,unknown>)){if(!v||typeof v!=='object')continue;const o:Partial<Record<Dev,El[]>>={};for(const d of ['desktop','tablet','mobile'] as Dev[]){const a=(v as Record<string,unknown>)[d];if(Array.isArray(a)){const l=a.filter((e:unknown):e is El=>!!e&&typeof e==='object'&&typeof (e as El).t==='string'&&['x','y','w','h'].every(q=>typeof (e as unknown as Record<string,unknown>)[q]==='number')).slice(0,60);if(l.length)o[d]=l}}if(Object.keys(o).length)out[k]=o}return Object.keys(out).length?out:undefined};

/** приводит любые настройки к рабочему виду: ничего не ломается при ручной правке или импорте */
export const resNew=():QRes=>({id:rid(),from:0,to:10,title:'Твой результат: {score} баллов',text:'',cta:'Перейти',url:'',rd:0});
function cleanRes(raw:unknown):QRes[]{if(!Array.isArray(raw))return[];return raw.slice(0,8).map((x:unknown)=>{const r=(x&&typeof x==='object'?x:{}) as Record<string,unknown>;const d=resNew();const n=(v:unknown,f:number)=>isFinite(+(v as number))&&v!==''&&v!==null&&v!==undefined?Math.max(-1e6,Math.min(1e6,+(v as number))):f;const f=n(r.from,0),t=n(r.to,10);return{id:typeof r.id==='string'&&r.id?r.id.slice(0,12):d.id,from:Math.min(f,t),to:Math.max(f,t),title:typeof r.title==='string'?r.title.slice(0,120):d.title,text:typeof r.text==='string'?r.text.slice(0,300):'',cta:typeof r.cta==='string'?r.cta.slice(0,40):d.cta,url:typeof r.url==='string'&&/^(https?:\/\/|\/|#|mailto:|tel:)/i.test(r.url.trim())?r.url.trim().slice(0,300):'',rd:Math.max(0,Math.min(60,Math.round(n(r.rd,0))))}})}
/** баллы за ответы (сумма QOpt.pt выбранных вариантов); в демо без ответов берётся первый вариант */
export const QH_SRC="const score=(c,s)=>{let sum=0;c.steps.forEach((st,i)=>{const a=s.ans[i];const sl=a&&a.length?a:(s.demo?[0]:[]);if(!st.kind)for(const j of sl){const o=st.opts[j];if(o&&o.pt)sum+=o.pt}});return sum};const summary=(c,s,sep)=>{sep=sep||'; ';const o=[];c.steps.forEach((st,i)=>{let a;if(st.kind)a=(s.val?.[i]||'').trim()+(s.val?.[i]&&st.unit?' '+st.unit:'');else a=(s.ans[i]||[]).map(j=>j===st.opts.length&&st.other?(st.other+(s.oth?.[i]?': '+s.oth[i]:'')):st.opts[j]?.t||'').filter(Boolean).join(', ');if(a)o.push((st.tag||st.q)+': '+a)});return o.join(sep)};const result=(c,s)=>{const rs=c.results;if(!rs||!rs.length)return undefined;const v=score(c,s);return rs.find(r=>v>=r.from&&v<=r.to)};";
export const QH:{score:(c:QuizCfg,s:QState)=>number;summary:(c:QuizCfg,s:QState,sep?:string)=>string;result:(c:QuizCfg,s:QState)=>QRes|undefined}=new Function(QH_SRC+'return{score,summary,result}')();(globalThis as unknown as {QH:unknown}).QH=QH;
export function quizScore(c:QuizCfg,s:QState):number{return QH.score(c,s)}
/** итог прохождения одной строкой — для заявки: «Вопрос: ответ; …» (num/text/ползунок — введённое значение, «Другое» — текст) */
export function quizSummary(c:QuizCfg,s:QState,sep='; '):string{return QH.summary(c,s,sep)}
export function quizResult(c:QuizCfg,s:QState):QRes|undefined{return QH.result(c,s)}
export function normalizeQuiz(raw:unknown):QuizCfg{
const b=baseCfg();const o=(raw&&typeof raw==='object'?raw:{}) as Record<string,unknown>;
const mg=<T extends object>(d:T,s:unknown):T=>{const r={...d} as Record<string,unknown>;if(s&&typeof s==='object')for(const k of Object.keys(d)){const v=(s as Record<string,unknown>)[k];if(v!==undefined&&typeof v===typeof (d as Record<string,unknown>)[k]&&!Array.isArray(v)===!Array.isArray((d as Record<string,unknown>)[k]))r[k]=v}return r as T};
const c:QuizCfg={...mg(b,o),cons:mg(b.cons,o.cons),bonus:mg(b.bonus,o.bonus),txt:mg(b.txt,o.txt),bridge:mg(b.bridge,o.bridge),phone:mg(b.phone,o.phone),load:mg(b.load,o.load),thanks:mg(b.thanks,o.thanks),look:mg(b.look,o.look),side:mg(b.side,o.side),steps:b.steps,noun:b.noun,exq:[]};
const lk=c.look;const hx=(v:string,d:string)=>/^#[0-9a-f]{6}$/i.test(v)?v:d;const bl=baseLook();lk.acc=hx(lk.acc,bl.acc);lk.ink=hx(lk.ink,bl.ink);lk.soft=hx(lk.soft,bl.soft);lk.line=hx(lk.line,bl.line);lk.mute=hx(lk.mute,bl.mute);
lk.r=Math.max(0,Math.min(32,Math.round(+lk.r)));lk.br=Math.max(0,Math.min(32,Math.round(+lk.br)));lk.bd=Math.max(0,Math.min(4,+lk.bd||0));lk.sel=lk.sel==='fill'?'fill':'outline';lk.ta=lk.ta==='l'?'l':'c';lk.badgeText=String(lk.badgeText).slice(0,60);
c.side.w=Math.max(260,Math.min(480,Math.round(+c.side.w||360)));
const st=Array.isArray(o.steps)?o.steps:b.steps;
c.steps=st.slice(0,8).map((x:unknown)=>{const m=mg(mkStep('',[]),x);const xr=(x&&typeof x==='object'?x:{}) as Record<string,unknown>;const os=xr.opts;
m.opts=(Array.isArray(os)?os:[]).slice(0,8).map((q:unknown)=>mg({t:'',img:'',res:'',ic:'',sub:'',bd:'',pr:0,mu:0,go:'',pt:0},q) as QOpt).map(q=>{const r:QOpt={t:q.t};if(q.pr)r.pr=Math.max(-1e9,Math.min(1e9,+q.pr));if(q.mu&&q.mu>0&&q.mu!==1)r.mu=Math.min(1000,+q.mu);if(q.pt&&isFinite(+q.pt))r.pt=Math.max(-1e6,Math.min(1e6,+q.pt));if(q.go)r.go=String(q.go).slice(0,12);if(q.img)r.img=q.img;if(q.res)r.res=q.res;if(q.ic)r.ic=q.ic.slice(0,4);if(q.sub)r.sub=q.sub.slice(0,80);if(q.bd)r.bd=q.bd.slice(0,14);return r});
while(m.opts.length<2)m.opts.push({t:'Вариант '+(m.opts.length+1)});m.cols=m.cols===2||m.cols===4?m.cols:3;m.lay=m.lay==='list'||m.lay==='pills'||m.lay==='big'?m.lay:'cards';m.left=Math.max(0,Math.round(+m.left||0));
m.id=typeof xr.id==='string'&&xr.id?xr.id.slice(0,12):rid();
const ss=mg({sub:'',tag:'',nx:''},x);if(ss.sub)m.sub=ss.sub.slice(0,160);else delete m.sub;if(ss.tag)m.tag=ss.tag.slice(0,60);else delete m.tag;if(ss.nx)m.nx=ss.nx.slice(0,40);else delete m.nx;
if(xr.img==='none'||xr.img==='sm'||xr.img==='lg')m.img=xr.img;else delete m.img;if(xr.auto===0||xr.auto===1)m.auto=xr.auto;else delete m.auto;if(xr.kind==='slider'&&+(xr.sp as number)>0)m.sp=Math.min(1e6,+(xr.sp as number));else delete m.sp;const mx=Math.round(+(xr.max as number)||0);if(mx>=2&&mx<=8)m.max=mx;else delete m.max;if(xr.kind==='num'||xr.kind==='text'||xr.kind==='slider')m.kind=xr.kind;else delete m.kind;if(!m.kind&&typeof xr.other==='string'&&xr.other.trim())m.other=xr.other.trim().slice(0,40);else delete m.other;const sx=mg({ph:'',unit:''},x);if(m.kind&&sx.ph)m.ph=String(sx.ph).slice(0,60);else delete m.ph;if((m.kind==='num'||m.kind==='slider')&&sx.unit)m.unit=String(sx.unit).slice(0,12);else delete m.unit;for(const k of ['lo','hi','pu'] as const){const v=+(xr[k] as number);if((m.kind==='num'||m.kind==='slider')&&xr[k]!==undefined&&xr[k]!==''&&isFinite(v)&&(k!=='pu'||v!==0))m[k]=Math.max(-1e9,Math.min(1e9,v));else delete m[k]};
const ex=cleanEx(xr.ex);if(ex.length)m.ex=ex;else delete m.ex;
if(typeof xr.go==='string'&&xr.go)m.go=xr.go.slice(0,12);else delete m.go;
const rls:QRule[]=(Array.isArray(xr.rl)?xr.rl:[]).slice(0,6).map((z:unknown)=>{const zr=(z&&typeof z==='object'?z:{}) as Record<string,unknown>;const cs=(Array.isArray(zr.c)?zr.c:[]).slice(0,4).map((y:unknown)=>{const yr=(y&&typeof y==='object'?y:{}) as Record<string,unknown>;return{s:String(yr.s||'').slice(0,12),o:Math.max(0,Math.round(+(yr.o as number)||0))}}).filter((y:{s:string})=>!!y.s);return{c:cs,op:zr.op==='or'?'or' as const:'and' as const,go:String(zr.go||'').slice(0,12)}}).filter((z:QRule)=>z.c.length>0&&!!z.go);
if(rls.length)m.rl=rls;else delete m.rl;return m});
if(!c.steps.length)c.steps=b.steps.slice(0,1);
const seen=new Set<string>();for(const s2 of c.steps){if(!s2.id||seen.has(s2.id))s2.id=rid();seen.add(s2.id)}
const nn=Array.isArray(o.noun)&&o.noun.length===3&&o.noun.every(v=>typeof v==='string')?o.noun as string[]:b.noun;c.noun=[nn[0],nn[1],nn[2]];
c.gifts=(Array.isArray(o.gifts)?o.gifts.filter((v):v is string=>typeof v==='string'):b.gifts).slice(0,6);
c.bridge.opts=(Array.isArray(c.bridge.opts)?c.bridge.opts.filter(v=>typeof v==='string'):b.bridge.opts).slice(0,5);while(c.bridge.opts.length<2)c.bridge.opts.push('Вариант '+(c.bridge.opts.length+1));
c.load.lines=(Array.isArray(c.load.lines)?c.load.lines.filter(v=>typeof v==='string'):[]).slice(0,4);if(!c.load.lines.length&&!c.load.ans)c.load.lines=b.load.lines.slice(0,1);
c.load.ms=Math.max(300,Math.min(4000,Math.round(+c.load.ms||900)));
c.thanks.steps=(Array.isArray(c.thanks.steps)?c.thanks.steps.filter(v=>typeof v==='string'):b.thanks.steps).slice(0,4);
c.results=cleanRes(o.results);c.exq=cleanEx(o.exq);{const p=(o.promo&&typeof o.promo==='object'?o.promo:{}) as Record<string,unknown>;const tx=(v:unknown,d:string)=>typeof v==='string'?v.slice(0,160):d;c.promo={on:!!p.on,mins:Math.max(1,Math.min(9999,Math.round(+(p.mins as number)||15))),text:tx(p.text,'Акция заканчивается через {t}'),end:tx(p.end,'Акция закончилась'),st:(['soft','accent','dark','line','plain'] as string[]).includes(p.st as string)?p.st as QExSt:'accent'}}c.thanks.copy=c.thanks.copy.slice(0,60);const sub=(k:'bridge'|'phone'|'load'|'thanks')=>{const r=(o[k]&&typeof o[k]==='object'?o[k]:{}) as Record<string,unknown>;c[k].ex=cleanEx(r.ex)};sub('bridge');sub('phone');sub('load');sub('thanks');
c.progress=c.progress==='tabs'||c.progress==='none'?c.progress:'bar';
if(!(c.bonus.kind in BONUS_TXT))c.bonus.kind='percent';
c.bonus.per=Math.max(0,Math.min(100000,Math.round(+c.bonus.per||0)));c.total=Math.max(1,Math.min(9999,Math.round(+c.total||1)));c.phone.mins=Math.max(1,Math.min(9999,Math.round(+c.phone.mins||15)));
const ov=cleanOv(o.ov);if(ov)c.ov=ov;else delete c.ov;
if(o.calc&&typeof o.calc==='object'){const k=mg(baseCalc(),o.calc);k.base=Math.max(0,Math.min(1e9,+k.base||0));k.unit=String(k.unit).slice(0,6);k.spread=Math.max(0,Math.min(50,+k.spread||0));k.round=[1,10,50,100,500,1000,10000].includes(k.round)?k.round:1;k.disc=Math.max(0,Math.min(90,+k.disc||0));k.liveText=String(k.liveText).slice(0,80);k.f=String(k.f).slice(0,200);c.calc=k}else delete c.calc;
c.view=Math.max(0,Math.min(c.steps.length+(c.bridge.on?1:0)+1+(c.load.on?1:0),Math.round(+c.view||0)));
return c}

/** ключ экрана для своих элементов: вопросы по id шага, остальные по названию */
export function screenKey(c:QuizCfg,pos:number):string{const nq=c.steps.length;if(pos<nq)return'q:'+(c.steps[pos].id||pos);const k:string[]=[];if(c.bridge.on)k.push('bridge');k.push('phone');if(c.load.on)k.push('load');k.push('thanks');return k[Math.max(0,Math.min(k.length-1,pos-nq))]}
/** названия экранов по порядку */
export function quizFlow(c:QuizCfg):string[]{return[...c.steps.map((_,i)=>'Вопрос '+(i+1)),...(c.bridge.on?['Куда отправить']:[]),'Телефон',...(c.load.on?['Подбор']:[]),'Спасибо']}

export interface Chk{ok:boolean;t:string;fix?:string}
/** проверка по правилам квизов автора; h высоты блока по устройствам (для правила одного экрана) */
export function quizCheck(c:QuizCfg,h?:Partial<Record<Dev,number>>):Chk[]{
const n=c.steps.length;const noUnk=c.steps.map((s,i)=>s.opts.some(o=>UNKNOWN.test(o.t))?0:i+1).filter(Boolean);
const long=c.steps.map((s,i)=>s.q.length>60||s.opts.length>6?i+1:0).filter(Boolean);
const num=[...(c.title+' '+c.sub).matchAll(/(\d+)\s+(?:простых\s+)?вопрос/gi)].map(m=>+m[1]);
const out:Chk[]=[
{ok:n>=4&&n<=6,t:`Вопросов: ${n}. Правило: 4–6`,fix:n<4?'Добавь вопрос':'Убери лишний вопрос'},
{ok:!noUnk.length,t:noUnk.length?`Нет варианта «Не знаю / нужна консультация» в вопросах: ${noUnk.join(', ')}`:'В каждом вопросе есть вариант «Не знаю / нужна консультация»'},
{ok:c.bridge.on,t:c.bridge.on?'Перед телефоном есть вопрос «Куда отправить результат»':'Нет вопроса «Куда отправить результат» перед телефоном',fix:'Включи вопрос-прокладку на вкладке «Телефон и финал»'},
{ok:!long.length,t:long.length?`Слишком сложно в вопросах: ${long.join(', ')} (длинный вопрос или больше 6 вариантов)`:'Вопросы простые: короткие, до 6 вариантов'},
{ok:!num.length||num.every(v=>v===n),t:num.some(v=>v!==n)?`Цифра в заголовке не совпадает с числом вопросов (${n}). Поставь {qw}`:'Цифра в заголовке совпадает с числом вопросов'},
{ok:/закреп/i.test(c.phone.remind),t:/закреп/i.test(c.phone.remind)?'Напоминание: подарок и скидка закреплены за номером':'Напиши, что скидка или подарок закрепятся за этим номером'},
{ok:!/[_(]/.test(c.phone.ph),t:/[_(]/.test(c.phone.ph)?'В поле телефона маска: люди не дописывают цифру. Убери':'В поле телефона нет маски'},
{ok:c.gifts.length>=3||c.exq.some(e=>e.k==='gifts')||c.steps.some(s=>s.ex?.some(e=>e.k==='gifts')),t:c.gifts.length>=3?`Подарков в конце: ${c.gifts.length}`:`Подарков ${c.gifts.length}. Покажи в начале хотя бы 3`},
{ok:c.load.on,t:c.load.on?'После последнего вопроса идёт экран «подбираем решение»':'Нет экрана «подбираем решение»: человек не видит, что ответы пошли в дело',fix:'Включи «Подбор» на вкладке «Подбор»'},
{ok:true,t:'Ручной ввод только в телефоне, одно поле'}];
{const idx=(id:string)=>id==='@end'?n:c.steps.findIndex(x=>x.id===id);const ed:number[][]=c.steps.map(()=>[]);let br=false,badRef=0;
c.steps.forEach((st,i)=>{const ts:string[]=[];if(st.go)ts.push(st.go);st.opts.forEach(o=>{if(o.go)ts.push(o.go)});(st.rl||[]).forEach(r=>{ts.push(r.go);r.c.forEach(d=>{if(idx(d.s)<0)badRef++})});if(ts.length)br=true;for(const t of ts){const j=idx(t);if(j<0)badRef++;else if(j!==i)ed[i].push(j)}if(!st.go&&i+1<=n)ed[i].push(i+1)});
if(br){const seen=new Set<number>([0]),q=[0];while(q.length){const a=q.shift() as number;for(const b of (ed[a]||[]))if(!seen.has(b)){seen.add(b);q.push(b)}}
const dead=c.steps.map((_,i)=>i).filter(i=>!seen.has(i)).map(i=>i+1);
let loop=false;const col=new Map<number,number>();const dfs=(a:number)=>{col.set(a,1);for(const b of (ed[a]||[]))if(b<n){const k=col.get(b)||0;if(k===1)loop=true;else if(!k)dfs(b)}col.set(a,2)};dfs(0);
out.push({ok:!badRef,t:badRef?`Переходы ведут на удалённые вопросы: ${badRef}`:'Все переходы ведут на существующие вопросы',fix:'Исправь на вкладке «Вопросы», раздел «Куда дальше»'},{ok:!dead.length,t:dead.length?`Недостижимые вопросы (на них не ведёт ни один переход): ${dead.join(', ')}`:'Все вопросы достижимы по переходам'},{ok:!loop,t:loop?'В переходах есть цикл: человек может ходить по кругу':'Циклов в переходах нет'})}}
if(c.calc?.on){const f=c.calc.f.trim();const ids=(f.toLowerCase().match(/[a-z]\w*/g)||[]).filter(v=>!/^(base|add|mu|[am][1-8])$/.test(v));const sy=/[^\d\s.,a-z+\-*/()]/i.test(f)||(f.match(/\(/g)||[]).length!==(f.match(/\)/g)||[]).length;
const pr=c.calc.base>0||c.steps.some(s=>s.opts.some(o=>!!o.pr||!!o.mu));
out.push({ok:pr,t:pr?'Калькулятор: цены заданы':'Калькулятор включён, но нет ни базы, ни цен у ответов',fix:'Задай цены на вкладке «Расчёт цены» и у вариантов ответа'});if(f)out.push({ok:!ids.length&&!sy,t:ids.length?`В формуле неизвестные переменные: ${ids.join(', ')}`:sy?'В формуле лишние символы или не парные скобки':'Формула разобрана без ошибок'})}
if(h?.mobile!==undefined)out.push({ok:h.mobile<=844,t:h.mobile<=844?`Мобилка: блок ${h.mobile} px, помещается в экран`:`Мобилка: блок ${h.mobile} px, выше экрана 844. Убери вариант, подзаголовок или лишний блок`});
return out}

/** Сборщик макета. Возвращает элементы (как в редакторе) для позиции s.pos и общую высоту блока: она одинакова на всех шагах, кнопка стоит на одном месте. */
export function quizFrame(c:QuizCfg,s:QState,dev:Dev):QOut{
const D=dev==='desktop',T=dev==='tablet',M=dev==='mobile';
const nq=c.steps.length,hb=c.bridge.on;
const kinds:string[]=[];for(let i=0;i<nq;i++)kinds.push('q');if(hb)kinds.push('bridge');kinds.push('phone');if(c.load.on)kinds.push('load');kinds.push('thanks');
const units=nq+(hb?1:0)+1;
const ln=(t:string,fs:number,w:number,b?:boolean)=>{const cw=fs*(b?.66:.6),W=Math.max(8,w);return t.split('\n').reduce((a,l)=>{let k=1,cur=0;for(const wd of l.split(' ')){const len=wd.length*cw;if(cur&&cur+cw+len>W){k++;cur=len}else cur+=(cur?cw:0)+len}return a+k},0)};
const th=(t:string,fs:number,w:number,b?:boolean)=>Math.ceil(ln(t,fs,w,b)*fs*1.3/4)*4;
const pl=(n:number,f:string[])=>{const a=Math.abs(n)%100,b=a%10;return a>10&&a<20?f[2]:b===1?f[0]:b>1&&b<5?f[1]:f[2]};
const money=(n:number,u:string)=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00A0')+(u==='%'?'%':'\u00A0'+u);
const clip=(t:string,n:number)=>t.length>n?t.slice(0,Math.max(1,n-1))+'…':t;
const sp=(t:string):string[]=>{const i=t.indexOf('|');return i<0?[t.trim(),'']:[t.slice(0,i).trim(),t.slice(i+1).trim()]};
const X0=D?120:T?48:0,CW=D?1200:T?672:390,PX=D?32:T?24:16,PT=D?56:T?40:16,PB=D?56:T?40:0;
const IX=X0+PX,IW=CW-2*PX;
const hasSide=D&&(c.cons.on||c.counter||c.card||c.giftsSide);
const R=hasSide?c.side.w:0,G=hasSide?40:0,LW=IW-R-G,RX=c.side.l?IX:IX+LW+G,LX=c.side.l&&hasSide?IX+R+G:IX;
const LK=c.look,GR=LK.line,LT=LK.soft,DK=LK.ink,MU=LK.mute,AC=LK.acc,RD=LK.r,BR=LK.br,BD=LK.bd,SELF=LK.sel==='fill',TA=LK.ta;
let cmp=false;
const build=(pos:number,Hfix?:number)=>{
const kind=kinds[pos];const qi=pos<nq?pos:-1;
let E:El[]=[];let nid=0;
const add=(t:El['t'],x:number,y:number,w:number,h:number,text='',more:Partial<El>={}):number=>{E.push({id:'q'+(++nid),t,x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h),text,...more,qz:1});return y+h};
const k=Math.min(pos,units-1);const pct=kind==='thanks'?100:kind==='load'?99:Math.round((k+1)/units*100);
const disc=c.bonus.per*k,r=units-1-k;
const leftNow=pos===0?c.total:c.steps[Math.min(pos,nq)-1].left;
const sel=(i:number):number[]=>{const a=s.ans[i];if(a&&a.length)return a;if((!s.hist&&i<Math.min(pos,nq+(hb?1:0)))||(s.demo&&i===pos))return[0];return[]};
/* калькулятор: считается только по реальным ответам (в демо первый вариант); весь код внутри quizFrame, он вставляется в страницу как текст */
const ca=c.calc;const cv:Record<string,string|number>={};
if(ca&&ca.on){const cu=ca.unit||'₽';const upto=Math.min(kind==='q'?pos+1:nq,nq);const va:Record<string,number>={base:ca.base};let ad=0,mu=1;
for(let i=0;i<nq;i++){let sa=0,sm=1;if(i<upto){const a=s.ans[i];const cs=c.steps[i];if((cs.kind==='num'||cs.kind==='slider')&&a&&a.length){const v=parseFloat(((s.val&&s.val[i])||(cs.kind==='slider'?String(cs.lo??0):'')).replace(',','.'));if(isFinite(v))sa+=v*(cs.pu||0)} for(const j of (cs.kind?[]:(a&&a.length?a:(s.demo&&i<=pos?[0]:[])))){const o=c.steps[i].opts[j];if(o){sa+=o.pr||0;sm*=o.mu||1}}}ad+=sa;mu*=sm;va['a'+(i+1)]=sa;va['m'+(i+1)]=sm}
va.add=ad;va.mu=mu;let tot=(ca.base+ad)*mu;
if(ca.f.trim()){const tk=ca.f.toLowerCase().replace(/,/g,'.').match(/\d+\.?\d*|[a-z]\w*|[-+*/()]/g)||[];let p=0;
const ex=():number=>{let v=tm();while(tk[p]==='+'||tk[p]==='-'){const o=tk[p++];const r=tm();v=o==='+'?v+r:v-r}return v};
const tm=():number=>{let v=fc();while(tk[p]==='*'||tk[p]==='/'){const o=tk[p++];const r=fc();v=o==='*'?v*r:(r?v/r:0)}return v};
const fc=():number=>{const t=tk[p++];if(t===undefined)return 0;if(t==='-')return -fc();if(t==='+')return fc();if(t==='('){const v=ex();if(tk[p]===')')p++;return v}if(/^\d/.test(t))return parseFloat(t);return va[t]||0};
tot=ex()}
if(!isFinite(tot))tot=0;const old=Math.max(0,tot);tot=old*(1-ca.disc/100);const rq=ca.round||1;const rd=(n:number)=>Math.round(n/rq)*rq;
const lo=rd(tot*(1-ca.spread/100)),hi=rd(tot*(1+ca.spread/100)),one=rd(tot);
cv.sum=ca.spread>0&&hi!==lo?'от '+money(lo,cu)+' до '+money(hi,cu):money(one,cu);cv.from=money(lo,cu);cv.to=money(hi,cu);cv.old=money(rd(old),cu);cv.save=money(Math.max(0,rd(old)-one),cu);cv.base=money(ca.base,cu)}
const via=hb?(c.bridge.opts[sel(nq)[0]]??c.bridge.opts[0]).split(':')[0].trim():'';
const rep=(t:string,x:Record<string,string|number>={}):string=>t.replace(/\{(\w+)\}/g,(m,key:string)=>{const all:Record<string,string|number>={q:nq,qw:nq+' '+pl(nq,['вопрос','вопроса','вопросов']),n:Math.min(pos+1,units),all:units,p:pct,k,r,ra:r+' '+pl(r,['ответ','ответа','ответов']),d:money(disc,c.bonus.unit),dmax:money(c.bonus.per*(units-1),c.bonus.unit),left:leftNow,noun:pl(leftNow,c.noun),via,ans:(globalThis as unknown as {QH:typeof QH}).QH.summary(c,s),...cv,...x};const v=all[key];return v===undefined?m:String(v)});
/* подобранные решения: свежие по ответам, без повторов */
const found:string[][]=[];for(let i=Math.min(pos,nq)-1;i>=0;i--)for(const j of sel(i)){const o=c.steps[i].opts[j];if(o&&o.res&&!found.some(f=>f[0]===sp(o.res!)[0]))found.push(sp(o.res))}
if(!found.length)found.push(sp(c.cardDef));
/* свои блоки этого экрана: общие для всех вопросов и только для этого шага */
const exList:QEx[]=[...(c.promo?.on&&kind!=='thanks'?[{id:'promo',k:'timer' as QExKind,slot:'top' as QSlot,title:c.promo.text,items:[] as string[],st:c.promo.st,al:'c' as const,cols:0,ic:'',h:0,mins:c.promo.mins,dev:[] as Dev[]}]:[]),...(kind==='q'?c.exq:[]),...(kind==='q'?(c.steps[qi].ex||[]):kind==='bridge'?c.bridge.ex:kind==='phone'?c.phone.ex:kind==='load'?c.load.ex:c.thanks.ex)];
const sideOK=hasSide&&kind!=='load';
const stl=(st:string):{fill:string;stroke:string;sw:number;c:string}=>st==='dark'?{fill:AC,stroke:'none',sw:0,c:'#FFFFFF'}:st==='accent'?{fill:LT,stroke:AC,sw:1.5,c:AC}:st==='line'?{fill:'#FFFFFF',stroke:GR,sw:1.5,c:DK}:st==='plain'?{fill:'none',stroke:'none',sw:0,c:DK}:{fill:LT,stroke:GR,sw:1,c:DK};
const exOne=(ex:QEx,x:number,y:number,w:number):number=>{
const fs=M?14:15,st=stl(ex.st),al=ex.al==='c'?'c' as const:undefined,k2=ex.k;
const ttl=ex.title?rep(ex.title):'';const its=ex.items.filter(Boolean).map(v=>rep(v));
const head=(yy:number):number=>ttl?add('text',x,yy,w,th(ttl,16,w,true),ttl,{fs:16,b:true,al})+8:yy;
if(k2==='space')return y+(ex.h||16);
if(k2==='image'){const yy=head(y);return add('img',x,yy,w,ex.h||(M?120:D?180:150),ex.title?'':'Фото',{r:RD})}
if(k2==='calc'){const yy=head(y);const bt=its[0]||rep('{sum}'),sm=its.slice(1);const bh=M?64:76,sh=sm.map(t=>th(t,13,w-32));const hh=bh+(sh.length?sh.reduce((a,v)=>a+v+4,4):0);add('rect',x,yy,w,hh,'',{r:RD,fill:st.fill,stroke:st.stroke,sw:st.sw});add('text',x+16,yy+(bh-(M?32:40))/2,w-32,M?32:40,bt,{fs:M?24:30,b:true,al:'c',c:st.c});let ty=yy+bh;sm.forEach((t,i)=>{add('text',x+16,ty,w-32,sh[i],t,{fs:13,al:'c',c:st.c===DK?MU:st.c});ty+=sh[i]+4});return yy+hh}
if(k2==='badge'){const t=ttl||'Акция';const h=M?32:36,bw=Math.min(w,Math.max(120,Math.ceil(t.length*14*.62)+32)),bx=ex.al==='c'?x+(w-bw)/2:x;add('rect',bx,y,bw,h,'',{r:h/2,fill:st.fill,stroke:st.stroke,sw:st.sw});add('text',bx+10,y,bw-20,h,t,{fs:14,b:true,al:'c',c:st.c});return y+h}
if(k2==='timer'){const t=rep(ex.title||'{t}',{t:String(ex.mins).padStart(2,'0')+':00'});const h=M?40:44,bw=Math.min(w,Math.max(200,Math.ceil(t.length*15*.62)+40)),bx=ex.al==='c'?x+(w-bw)/2:x;add('rect',bx,y,bw,h,'',{r:h/2,fill:st.fill,stroke:st.stroke,sw:st.sw});add('text',bx+14,y,bw-28,h,t,{fs:15,b:true,al:'c',c:st.c,qa:'timer:'+ex.mins+(ex.id==='promo'?':p':'')});return y+h}
if(k2==='proof'){const t=(ex.ic===''?'★★★★★ ':ex.ic?ex.ic+' ':'★★★★★ ')+(ttl||'4,9 из 5');return add('text',x,y,w,th(t,fs,w,true),t,{fs,b:true,al,c:st.c})}
if(k2==='note'){const box=ex.st!=='plain',p=box?14:0,tw2=w-2*p,body=its.join('\n');const ht=ttl?th(ttl,fs+1,tw2,true):0,hbd=body?th(body,fs,tw2):0;const hh=p*2+ht+(ttl&&body?4:0)+hbd;
if(box)add('rect',x,y,w,hh,'',{r:RD,fill:st.fill,stroke:st.stroke,sw:st.sw});let yy=y+p;if(ttl)yy=add('text',x+p,yy,tw2,ht,ttl,{fs:fs+1,b:true,c:st.c,al})+(body?4:0);if(body)add('text',x+p,yy,tw2,hbd,body,{fs,c:box&&ex.st!=='soft'&&ex.st!=='line'?st.c:DK,al});return y+hh}
if(k2==='chips'){const h=M?30:34,g=8;const rows:[string,number][][]=[];let cur:[string,number][]=[],cw=0;
for(const t0 of its){const t=(ex.ic?ex.ic+' ':'')+t0;const bw=Math.min(w,Math.ceil(t.length*fs*.6)+26);if(cur.length&&cw+g+bw>w){rows.push(cur);cur=[];cw=0}cw+=(cur.length?g:0)+bw;cur.push([t,bw])}
if(cur.length)rows.push(cur);if(!rows.length)return y;let yy=head(y);
for(const rw of rows){const tot=rw.reduce((a,q)=>a+q[1],0)+g*(rw.length-1);let xx=ex.al==='c'?x+(w-tot)/2:x;for(const [t,bw] of rw){add('rect',xx,yy,bw,h,'',{r:h/2,fill:st.fill,stroke:st.stroke,sw:st.sw});add('text',xx+8,yy,bw-16,h,t,{fs,b:true,al:'c',c:st.c});xx+=bw+g}yy+=h+g}return yy-g}
if(k2==='steps'){let yy=head(y);if(!its.length)return y;its.forEach((t,i)=>{const a=th(t,fs,w-44),rh=Math.max(36,a+12);add('btn',x,yy+(rh-28)/2,28,28,String(i+1),{fs:13,r:14,fill:AC,stroke:'none',sw:0,c:'#FFFFFF'});add('text',x+40,yy+(rh-a)/2,w-40,a,t,{fs});yy+=rh+4});return yy-4}
/* подарки карточками: «Название | пояснение» */
if(!its.length)return y;const gs=stl(ex.st==='plain'?'soft':ex.st);let yy=head(y);const n=its.length,nc=Math.max(1,Math.min(n,ex.cols||(M?1:Math.min(3,n)))),g=M?8:12,cw=(w-(nc-1)*g)/nc,ic=M?32:40,tw2=cw-ic-36;
const cells=its.map(t=>sp(t));const hs=cells.map(([a,b])=>({a:th(a,fs,tw2,true),b:b?th(b,13,tw2):0}));
for(let rr=0;rr<Math.ceil(n/nc);rr++){const row=cells.slice(rr*nc,rr*nc+nc);const rh=Math.max(ex.h||0,...row.map((_,j)=>Math.max(ic+24,hs[rr*nc+j].a+hs[rr*nc+j].b+24)));
row.forEach(([a,b],j)=>{const kk=rr*nc+j,xx=x+j*(cw+g),bh2=hs[kk].a+hs[kk].b;add('rect',xx,yy,cw,rh,'',{r:RD,fill:gs.fill,stroke:gs.stroke,sw:gs.sw});add('btn',xx+12,yy+(rh-ic)/2,ic,ic,ex.ic||'🎁',{fs:M?16:18,r:ic/2,fill:'#FFFFFF',stroke:GR,sw:1,c:DK});add('text',xx+ic+24,yy+(rh-bh2)/2,tw2,hs[kk].a,a,{fs,b:true,c:gs.c});if(b)add('text',xx+ic+24,yy+(rh-bh2)/2+hs[kk].a,tw2,hs[kk].b,b,{fs:13,c:gs.c===DK?MU:gs.c})});yy+=rh+g}
return yy-g};
/** блоки одного места: lead true даёт отступ перед каждым, false после каждого (для верха страницы и мест перед основным содержимым) */
const exs=(slot:QSlot,x:number,y:number,w:number,lead:boolean):number=>{for(const ex of exList){const sl=ex.slot==='side'&&!sideOK?'below':ex.slot;if(sl!==slot)continue;if(ex.dev.length&&ex.dev.indexOf(dev)<0)continue;
const gp=M?10:14;if(lead)y+=gp;const e=exOne(ex,x,y,w);if(e===y)continue;y=e;if(!lead)y+=gp}return y};
let y=PT;
/* свои блоки над заголовком */
y=exs('top',IX,y,IW,false);
/* заголовок, подзаголовок, стикер, подарки сверху */
const tfs=D?36:T?30:24,tw=TA==='l'?IW:D?1000:T?CW:CW-32,tx=TA==='l'?IX:X0+(CW-tw)/2,tal=TA==='l'?undefined:'c' as const;
const ttl=rep(c.title);y=add('text',tx,y,tw,th(ttl,tfs,tw,true),ttl,{fs:tfs,b:true,al:tal,role:'h2'})+(M?10:14);
if(c.sub&&!(M&&(kind!=='q'||cmp))){const sfs=D?18:T?16:15;const t=rep(c.sub);y=add('text',tx,y,tw,th(t,sfs,tw),t,{fs:sfs,al:tal,c:MU})+(M?10:14)}
if(c.sticker&&!(M&&cmp)){const t='🎁 '+rep(c.sticker);const sw=Math.min(tw,Math.max(200,Math.ceil(t.length*14*.62)+40));const sx=TA==='l'?IX:X0+(CW-sw)/2;add('rect',sx,y,sw,M?32:36,'',{r:18,fill:LT,stroke:GR,sw:1});add('text',sx+12,y+4,sw-24,M?24:28,t,{fs:14,b:true,al:'c'});y+=(M?32:36)+(M?10:14)}
if(c.giftsTop&&c.gifts.length&&!(M&&cmp)){if(M){const t='🎁 В конце теста: '+c.gifts.length+' '+pl(c.gifts.length,['подарок','подарка','подарков']);add('rect',IX,y,IW,40,'',{r:12,fill:LT,stroke:GR,sw:1});add('text',IX+12,y+6,IW-24,28,t,{fs:14,b:true,al:'c'});y+=40+10}
else{const g=c.gifts.slice(0,3),n=g.length,gw=(CW-(n-1)*16)/n,gt=gw-72;const gh=Math.max(64,...g.map(t=>th(t,16,gt,true)+24));g.forEach((t,i)=>{const gx=X0+i*(gw+16);add('rect',gx,y,gw,gh,'',{r:RD,fill:LT,stroke:GR,sw:1});add('btn',gx+16,y+(gh-36)/2,36,36,'🎁',{fs:16,r:18,fill:'#FFFFFF',stroke:GR,sw:1,c:DK});add('text',gx+64,y+(gh-th(t,16,gt,true))/2,gt,th(t,16,gt,true),t,{fs:16,b:true})});y+=gh+16}}
/* свои блоки под заголовком */
y=exs('after',IX,y,IW,false);
const cardY=y;const cardEl=D||T?(add('rect',X0,cardY,CW,0,'',{r:20,fill:'#FFFFFF',stroke:GR,sw:BD}),E[E.length-1]):null;
let cy=cardY+(M?0:PX);const top0=cy;
/* прогресс: полоса с подписью или вкладки */
const barW=IW-(D&&hasSide?R+G:0),barX=LX;
const bonusT=c.bonus.kind==='gift'&&r===0?c.bonus.done:rep(c.bonus.text||({percent:'Расчёт пройден на {p}%',discount:'Скидка за ответы: {d}',gift:'До секретного подарка: {ra}',steps:'Шаг {n} из {all}'})[c.bonus.kind]);
if(c.progress==='tabs'&&!M){const n=nq,g=8,pw=Math.min(150,(barW-(n-1)*g)/n);for(let i=0;i<n;i++){const done=pos>i,cur=pos===i,tx2=barX+i*(pw+g);const st:Partial<El>=cur?{fill:AC,stroke:'none',c:'#FFFFFF'}:done?{fill:LT,stroke:AC,sw:1.5,c:DK}:{fill:LT,stroke:GR,sw:1.5,c:MU};
add('rect',tx2,cy,pw,40,'',{r:20,fill:st.fill,stroke:st.stroke,sw:st.sw??0,qa:'tab:'+i});add('text',tx2+8,cy+6,pw-16,28,'Вопрос '+(i+1),{fs:14,b:true,al:'c',c:st.c,qa:'tab:'+i})}cy+=40+(D?28:20)}
else if(c.progress!=='none'){const fs=D?16:T?15:14;cy=add('text',barX,cy,barW,th(bonusT,fs,barW,true),bonusT,{fs,b:true})+6;add('rect',barX,cy,barW,12,'',{r:6,fill:LT,stroke:GR,sw:1});add('rect',barX,cy,Math.max(24,Math.round(barW*pct/100)),12,'',{r:6,fill:AC,stroke:'none',sw:0});cy+=12+(D?28:M?22:20)}
const bodyY=cy;
/* помощники блоков боковой колонки */
const gifts=(x:number,yy:number,w:number,open:boolean):number=>{yy=add('text',x,yy,w,24,c.giftsTitle,{fs:16,b:true})+8;for(const g of c.gifts){const gt=th(g,15,w-44),gh=Math.max(36,gt);add('btn',x,yy+(gh-32)/2,32,32,open?'✓':'🔒',{fs:14,r:8,fill:LT,stroke:GR,sw:1,c:DK});add('text',x+44,yy+(gh-gt)/2,w-44,gt,g,{fs:15});yy+=gh+8}return yy-8};
const cons=(x:number,yy:number,w:number,msg:string):number=>{const av=72;add('img',x,yy,av,av,'Фото',{r:36});add('text',x+av+16,yy+2,w-av-16,24,c.cons.name,{fs:18,b:true});if(c.cons.phone)add('text',x+av+16,yy+28,w-av-16,22,c.cons.phone,{fs:15,b:true});const rt=(c.cons.online?'● ':'')+c.cons.role;const rh=th(rt,14,w-av-16);add('text',x+av+16,yy+52,w-av-16,rh,rt,{fs:14,c:MU});yy+=Math.max(av,52+rh);
if(!msg)return yy;yy+=12;const mh=th(msg,15,w-32)+24;add('rect',x,yy,w,mh,'',{r:RD,fill:LT,stroke:GR,sw:1});add('text',x+16,yy+12,w-32,mh-24,msg,{fs:15});return yy+mh};
const consC=(x:number,yy:number,w:number,msg:string):number=>{const av=T?56:48,bx=x+av+12,bw=w-av-12,fs=T?15:14;add('img',x,yy,av,av,'',{r:av/2});const mh=Math.max(av,th(msg,fs,bw-24)+20);add('rect',bx,yy,bw,mh,'',{r:RD,fill:LT,stroke:GR,sw:1});add('text',bx+12,yy+(mh-th(msg,fs,bw-24))/2,bw-24,th(msg,fs,bw-24),msg,{fs});return yy+mh};
const chips=(x:number,yy:number,w:number):number=>{let cx=x,cr=yy,any=false;for(let i=0;i<Math.min(pos,nq);i++){const o=c.steps[i].opts[sel(i)[0]];if(!o)continue;const t=clip(o.t,16)+' ✓';const cw2=Math.min(w,Math.ceil(t.length*14*.6)+28);if(cx+cw2>x+w){cx=x;cr+=40}add('rect',cx,cr,cw2,32,'',{r:16,fill:LT,stroke:GR,sw:1});add('text',cx+10,cr+4,cw2-20,24,t,{fs:14,b:true,al:'c'});cx+=cw2+8;any=true}return any?cr+32:yy};
const counterCard=(x:number,yy:number,w:number):number=>{const p=20;add('rect',x,yy,w,0,'',{r:16,fill:'#FFFFFF',stroke:GR,sw:1});const rc=E[E.length-1];let cy2=yy+p;
if(c.counter){const t=rep(pos===0?c.counterStart:c.counterAfter);cy2=add('text',x+p,cy2,w-2*p,th(t,24,w-2*p,true),t,{fs:24,b:true,al:'c'})+8}
if(c.card){cy2=add('text',x+p,cy2,w-2*p,20,c.cardTitle,{fs:14,al:'c',c:MU})+8;cy2=add('img',x+p,cy2,w-2*p,120,'Фото решения',{r:12})+8;const more=leftNow-1;if(c.counter&&more>0){const t='…и ещё '+more+' '+pl(more,['вариант','варианта','вариантов']);cy2=add('text',x+p,cy2,w-2*p,20,t,{fs:14,c:MU,al:'c'})+8}
const [nm,sb]=found[0];cy2=add('text',x+p,cy2,w-2*p,th(nm,16,w-2*p,true),nm,{fs:16,b:true})+4;if(sb)cy2=add('text',x+p,cy2,w-2*p,th(sb,14,w-2*p),sb,{fs:14,c:MU})+8}
if(c.bonus.kind==='discount'&&c.bonus.per>0){add('rect',x+p,cy2,w-2*p,44,'',{r:12,fill:LT,stroke:'none',sw:0});add('text',x+p+12,cy2+8,w-2*p-24,28,rep('Скидка за ответы: {d}'),{fs:16,b:true,al:'c'});cy2+=44+10}
if(c.chips){const e=chips(x+p,cy2,w-2*p);if(e>cy2)cy2=e+10}
rc.h=Math.round(cy2-yy+p-10);return yy+rc.h};
const sideQ=(yy:number):number=>{let e=yy;if(c.cons.on)e=cons(RX,e,R,kind==='bridge'?c.bridge.msg:c.steps[Math.max(0,qi)]?.msg??'')+16;if(c.counter||c.card)e=counterCard(RX,e,R)+16;if(c.giftsSide)e=gifts(RX,e,R,false)+16;return e-16};
const matchesCard=(x:number,yy:number,w:number):number=>{const p=16;add('rect',x,yy,w,0,'',{r:16,fill:'#FFFFFF',stroke:GR,sw:1});const rc=E[E.length-1];let q2=yy+p;q2=add('text',x+p,q2,w-2*p,22,c.phone.matchTitle,{fs:14,b:true,c:MU})+8;
for(const [nm,sb] of found.slice(0,3)){const tw2=w-2*p-96,nh=th(nm,15,tw2,true),sh=sb?th(sb,14,tw2):0;const rh=Math.max(64,nh+sh+8);add('img',x+p,q2,80,rh>64?64:rh,'');add('text',x+p+92,q2+(rh-nh-sh)/2,tw2,nh,nm,{fs:15,b:true});if(sb)add('text',x+p+92,q2+(rh-nh-sh)/2+nh,tw2,sh,sb,{fs:14,c:MU});q2+=rh+8}
const m=leftNow-found.length;if(m>0){const t='…и ещё '+m+' '+pl(m,c.noun)+': пришлём в полном расчёте';q2=add('text',x+p,q2,w-2*p,th(t,14,w-2*p),t,{fs:14,c:MU})+8}
rc.h=Math.round(q2-yy-8+p);return yy+rc.h};
/* тело шага */
let leftBottom=bodyY,sideBottom=bodyY,foot=0,ldN=0;let footer:((fy:number)=>void)|null=null;
const fh=D?56:52;
const btnFx:Partial<El>={fill:AC,r:BR};
if(kind==='q'||kind==='bridge'){
const isB=kind==='bridge';const st=isB?null:c.steps[qi];
const opts:QOpt[]=isB?c.bridge.opts.map(t=>({t})):st!.other?[...st!.opts,{t:st!.other}]:st!.opts;
const lay:'cards'|'list'|'pills'|'big'=isB?'list':st!.lay==='pills'?'pills':(M&&opts.length>4)?'list':st!.lay;const multi=!isB&&!!st!.multi;
const qt=isB?c.bridge.q:st!.q,qfs=D?28:T?24:20;let yy=bodyY;
const showBt=isB||LK.badge;const bt=isB?'Почти готово':rep(st!.tag||LK.badgeText);
if(M){if(showBt){add('rect',IX,yy,isB?120:124,28,'',{r:14,fill:LT,stroke:GR,sw:1});add('text',IX+8,yy+2,(isB?120:124)-16,24,bt,{fs:14,b:true,al:'c'});yy+=28+8}yy=add('text',IX,yy,IW,th(qt,qfs,IW,true),qt,{fs:qfs,b:true,role:'h2'})+12}
else if(!showBt){yy=add('text',LX,yy,LW,th(qt,qfs,LW,true),qt,{fs:qfs,b:true,role:'h2'})+(D?20:16)}
else{const bw=D?160:140,tw2=LW-bw-16,hh=Math.max(36,th(qt,qfs,tw2,true));add('rect',LX,yy,bw,36,'',{r:18,fill:LT,stroke:GR,sw:1});add('text',LX+8,yy+4,bw-16,28,bt,{fs:14,b:true,al:'c'});add('text',LX+bw+16,yy+(hh-th(qt,qfs,tw2,true))/2,tw2,th(qt,qfs,tw2,true),qt,{fs:qfs,b:true,role:'h2'});yy+=hh+(D?20:16)}
if(st&&st.sub){const t=rep(st.sub);yy=add('text',LX,yy,LW,th(t,15,LW),t,{fs:15,c:MU})+(M?8:12)}
if(multi)yy=add('text',LX,yy,LW,20,st!.max?'Можно выбрать до '+st!.max:'Можно выбрать несколько вариантов',{fs:14,c:MU})+(M?8:12);
yy=exs('before',LX,yy,LW,false);
const chosen=sel(pos);const sty=(on:boolean):Partial<El>=>on?(SELF?{fill:AC,stroke:AC,sw:BD,r:RD}:{fill:LT,stroke:AC,sw:BD+1,r:RD}):{fill:'#FFFFFF',stroke:GR,sw:BD,r:RD};
const onC=(on:boolean)=>on&&SELF?'#FFFFFF':undefined,onS=(on:boolean)=>on&&SELF?'#E2E8F0':MU;
const mark=(on:boolean,x:number,y2:number,i:number)=>add('btn',x,y2,24,24,on?'✓':'',{fs:14,r:12,fill:on?(SELF?'#FFFFFF':AC):'#FFFFFF',stroke:on?'none':GR,sw:on?0:1.5,c:on&&SELF?AC:'#FFFFFF',qa:'o:'+i});
const txt=(o:QOpt)=>(o.ic?o.ic+'  ':'')+o.t;
const badge=(o:QOpt,rx:number,by:number)=>{if(!o.bd)return 0;const bw=Math.min(120,Math.ceil(o.bd.length*12*.62)+18);add('rect',rx-bw,by,bw,22,'',{r:11,fill:AC,stroke:'none',sw:0});add('text',rx-bw+4,by,bw-8,22,o.bd,{fs:12,b:true,al:'c',c:'#FFFFFF'});return bw};
if(st&&st.kind){const ih=M?56:64;const hh=st.kind==='num'||st.kind==='slider'?[st.lo!==undefined?'от '+st.lo:'',st.hi!==undefined?'до '+st.hi:'',st.unit||''].filter(Boolean).join(' '):'';if(hh)yy=add('text',LX,yy,LW,22,hh,{fs:15,c:MU})+6;const vv=(s.val&&s.val[pos])||'';if(st.kind==='slider'){const cv=vv||String(st.lo??0);yy=add('text',LX,yy,LW,34,cv+(st.unit?' '+st.unit:''),{fs:26,b:true,al:'c',qa:'vlab'})+4;yy=add('input',LX,yy,LW,32,String(st.lo??0),{fs:18,qa:'val',r:12})+(M?14:18)}else yy=add('input',LX,yy,LW,ih,st.ph||(st.kind==='num'?'Введи число':'Впиши ответ'),{fs:18,qa:'val',r:12})+(M?10:14);void vv} else if(lay==='cards'||lay==='big'){const nc=D?st!.cols:T?Math.min(st!.cols,3):2,g=M?12:16,cw=(LW-(nc-1)*g)/nc;const im=st?.img;const ih=im==='none'?0:im==='sm'?(D?90:T?80:44):im==='lg'||lay==='big'?(D?200:T?170:96):(D?140:T?120:64);const lt=cw-60,fs=M?14:15;
const lab=Math.max(28,...opts.map(o=>th(txt(o),fs,lt)+(o.sub?th(o.sub,13,lt)+2:0)));const tp=ih?8+ih+8:14,chh=tp+lab+(ih?8:14);
opts.forEach((o,i)=>{const cx=LX+(i%nc)*(cw+g),cyy=yy+Math.floor(i/nc)*(chh+g),on=chosen.includes(i);add('rect',cx,cyy,cw,chh,'',{...sty(on),qa:'o:'+i});if(ih)add('img',cx+8,cyy+8,cw-16,ih,o.img||'Фото',{r:Math.max(0,RD-4),qa:'o:'+i});if(o.bd)badge(o,cx+cw-14,cyy+(ih?16:8));
const a=th(txt(o),fs,lt),b=o.sub?th(o.sub,13,lt)+2:0,ty=cyy+tp+(lab-a-b)/2;mark(on,cx+10,cyy+tp+(lab-24)/2,i);add('text',cx+44,ty,cw-54,a,txt(o),{fs,c:onC(on),qa:'o:'+i});if(o.sub)add('text',cx+44,ty+a+2,cw-54,b-2,o.sub,{fs:13,c:onS(on),qa:'o:'+i})});
yy+=Math.ceil(opts.length/nc)*(chh+g)-g}
else if(lay==='pills'){const pfs=M?15:16,ph=M?42:46;let px=LX,py=yy;
opts.forEach((o,i)=>{const on=chosen.includes(i);const t=(on?'✓ ':'')+txt(o)+(o.bd?' · '+o.bd:'');const bw=Math.min(LW,Math.ceil(t.length*pfs*.62)+36);if(px>LX&&px+bw>LX+LW){px=LX;py+=ph+10}
add('rect',px,py,bw,ph,'',{...sty(on),r:ph/2,qa:'o:'+i});add('text',px+14,py,bw-28,ph,t,{fs:pfs,b:on,al:'c',c:onC(on),qa:'o:'+i});px+=bw+10});yy=py+ph}
else{const nc=isB||M?1:2,g=M?8:12,cw=(LW-(nc-1)*g)/nc,rh=D?64:T?60:52,rfs=D?18:T?17:16,lt=cw-64;
const bwOf=(o:QOpt)=>o.bd?Math.min(120,Math.ceil(o.bd.length*12*.62)+18)+10:0;
const rowH=(i:number)=>{const o=opts[i],a=th(txt(o),rfs,lt-bwOf(o)),b=o.sub?th(o.sub,14,lt-bwOf(o))+2:0;return Math.max(rh,a+b+16)};const rows=Math.ceil(opts.length/nc);const hs:number[]=[];for(let q3=0;q3<rows;q3++)hs.push(Math.max(...opts.slice(q3*nc,q3*nc+nc).map((_,j)=>rowH(q3*nc+j))));
let ry=yy;for(let q3=0;q3<rows;q3++){for(let j=0;j<nc&&q3*nc+j<opts.length;j++){const i=q3*nc+j,cx=LX+j*(cw+g),on=chosen.includes(i),o=opts[i],bw=bwOf(o),a=th(txt(o),rfs,lt-bw),b=o.sub?th(o.sub,14,lt-bw)+2:0;add('rect',cx,ry,cw,hs[q3],'',{...sty(on),qa:'o:'+i});mark(on,cx+14,ry+(hs[q3]-24)/2,i);const ty=ry+(hs[q3]-a-b)/2;add('text',cx+50,ty,lt-bw,a,txt(o),{fs:rfs,c:onC(on),qa:'o:'+i});if(o.sub)add('text',cx+50,ty+a+2,lt-bw,b-2,o.sub,{fs:14,c:onS(on),qa:'o:'+i});if(o.bd)badge(o,cx+cw-14,ry+(hs[q3]-22)/2)}ry+=hs[q3]+g}yy=ry-g}
if(st&&st.other&&chosen.includes(opts.length-1))yy=add('input',LX,yy+12,LW,M?52:56,'Впиши свой вариант',{fs:17,qa:'oth',r:12})+(M?10:14);
yy=exs('below',LX,yy,LW,true);
leftBottom=yy;
/* боковая колонка (ПК) или компактные блоки (планшет, мобилка) */
if(hasSide){sideBottom=sideQ(top0);sideBottom=exs('side',RX,sideBottom,R,true)}
else{let e=leftBottom;const msg=isB?c.bridge.msg:st!.msg;
if(c.cons.on&&msg){e=consC(IX,e+(M?12:16),IW,msg)}
if(c.counter||c.card){const t=rep(pos===0?c.counterStart:c.counterAfter)+(c.bonus.kind==='discount'&&c.bonus.per>0&&pos>0?' · скидка '+money(disc,c.bonus.unit):'');e+=M?12:16;add('rect',IX,e,IW,44,'',{r:12,fill:LT,stroke:GR,sw:1});add('text',IX+12,e+8,IW-24,28,t,{fs:14,b:true,al:'c'});e+=44}
leftBottom=e}
if(ca&&ca.on&&ca.live&&!isB){const lt=clip(rep(ca.liveText),M?40:90);leftBottom+=M?12:16;add('rect',LX,leftBottom,LW,44,'',{r:12,fill:LT,stroke:AC,sw:1.5});add('text',LX+12,leftBottom+8,LW-24,28,lt,{fs:M?14:16,b:true,al:'c',c:AC});leftBottom+=44}
leftBottom=exs('bottom',LX,leftBottom,LW,true);
foot=fh;
footer=(fy:number)=>{const bw=D?220:T?200:IW-84;
if(c.back&&qi!==0&&!(pos===0)){add('text',LX,fy+(fh-40)/2,M?72:120,40,'← '+c.txt.back,{fs:16,c:MU,qa:'back'})}
const sk=!isB&&st!.skip;const mid=s.err==='val'?(st&&(st.kind==='num'||st.kind==='slider')?'Введи число'+(st.lo!==undefined&&st.hi!==undefined?' от '+st.lo+' до '+st.hi:''):'Впиши ответ, чтобы продолжить'):s.err==='sel'?'Выбери вариант, чтобы продолжить':s.err==='max'&&st?'Можно выбрать не больше '+(st.max||0):sk?c.txt.skip:'';const err=s.err==='val'||s.err==='sel'||(s.err==='max'&&!!st);
if(mid&&!M)add('text',LX+(LW-240)/2,fy+(fh-40)/2,240,40,mid,{fs:14,b:err,al:'c',c:err?DK:MU,qa:err?undefined:'skip'});
else if(mid&&M)add('text',IX+84,fy-26,IW-84,22,mid,{fs:14,b:err,al:'c',c:err?DK:MU,qa:err?undefined:'skip'});
add('btn',LX+(M?84:LW-bw),fy,M?IW-84:bw,fh,((!isB&&st!.nx)||c.txt.next)+' →',{fs:D?18:16,b:true,qa:'next',...btnFx})}}
else if(kind==='phone'){
const fw=hasSide?LW:Math.min(IW,D?640:T?560:IW),fx=hasSide||M?LX:IX+(IW-fw)/2;let yy=bodyY;
yy=exs('before',fx,yy,fw,false);
const t1=rep(c.phone.title),t2=rep(c.phone.sub);const f1=D?32:T?28:22;
yy=add('text',fx,yy,fw,th(t1,f1,fw,true),t1,{fs:f1,b:true,role:'h2'})+10;
if(t2)yy=add('text',fx,yy,fw,th(t2,D?17:16,fw),t2,{fs:D?17:16,c:MU})+(M?14:20);
const hint=rep(c.phone.hint);yy=add('text',fx,yy,fw,22,hint,{fs:15,b:true})+8;
const ih=M?56:64;yy=add('input',fx,yy,fw,ih,c.phone.ph,{fs:18,qa:'phone',r:12})+(M?10:12);
const rm=s.err==='phone'?'Введи номер полностью: минимум 10 цифр':s.err==='consent'?'Поставь галочку согласия':rep(c.phone.remind);if(rm)yy=add('text',fx,yy,fw,th(rm,14,fw),rm,{fs:14,b:true})+(M?10:14);
const cta=rep(c.phone.cta);
if(!M){yy=add('btn',fx,yy,fw,ih,cta,{fs:18,b:true,qa:'submit',...btnFx})+12}
const cs='Согласен с политикой конфиденциальности';const ct=(s.consent===false?'☐ ':'☑ ')+(c.phone.consent||cs);yy=add('text',fx,yy,fw,24,ct,{fs:14,qa:'consent'})+(M?8:12);
if(c.phone.timer){const t=rep(c.phone.timerText,{t:String(c.phone.mins).padStart(2,'0')+':00'});yy=add('text',fx,yy,fw,th(t,14,fw,true),t,{fs:14,b:true,qa:'timer:'+c.phone.mins})+(M?6:8)}
if(c.phone.stock)yy=add('text',fx,yy,fw,th(c.phone.stock,14,fw),c.phone.stock,{fs:14,c:MU})+(M?6:8);
if(c.phone.proof)yy=add('text',fx,yy,fw,th(c.phone.proof,14,fw),c.phone.proof,{fs:14,c:MU})+8;
leftBottom=yy-8;
leftBottom=exs('below',fx,leftBottom,fw,true);
if(hasSide){let e=top0;if(c.cons.on)e=cons(RX,e,R,c.phone.msg)+16;e=matchesCard(RX,e,R)+16;if(c.giftsSide)e=gifts(RX,e,R,false)+16;sideBottom=exs('side',RX,e-16,R,true)}
else if(!M&&c.cons.on&&c.phone.msg){leftBottom=consC(fx,leftBottom+16,fw,c.phone.msg)}
leftBottom=exs('bottom',fx,leftBottom,fw,true);
if(M){foot=fh;footer=(fy:number)=>{add('btn',IX,fy,IW,fh,cta,{fs:16,b:true,qa:'submit',...btnFx})}}
}
else if(kind==='load'){
/* «Подбор»: строки по ответам и по своим пунктам, шкала и счётчик. Состояние: s.li, сколько пунктов уже проверено */
const w=Math.min(IW,D?600:T?560:IW),x=IX+(IW-w)/2;
const rows:string[][]=[];if(c.load.ans)for(let i=0;i<nq;i++){const o=sel(i).map(j=>c.steps[i].opts[j]?.t).filter(Boolean).join(', ');if(o)rows.push([c.steps[i].q,o])}
for(const l of c.load.lines)rows.push([l,'']);rows.splice(7);const N=rows.length;ldN=N;
const li=Math.max(0,Math.min(N,s.li!==undefined?s.li:s.demo?Math.max(1,Math.ceil(N/2)):0));
const lastLeft=c.steps[nq-1].left,cnt=Math.round(c.total-(c.total-lastLeft)*(N?li/N:1));
const done=li>=N,showCards=done&&c.load.found;
const drawL=(final:boolean):number=>{let yy=bodyY+(D?24:M?8:16);
yy=exs('before',x,yy,w,false);
if(!final){add('rect',x+(w-56)/2,yy,56,56,'',{r:28,fill:'none',stroke:AC,sw:5,qa:'spin'});add('text',x+(w-56)/2,yy,56,56,'🔍',{fs:22,al:'c'})}else add('btn',x+(w-56)/2,yy,56,56,'✓',{fs:26,r:28,fill:AC,stroke:'none',sw:0,c:'#FFFFFF'});
yy+=56+14;const t=rep(final?c.load.doneTitle:c.load.title,{c:cnt});yy=add('text',x,yy,w,th(t,D?30:24,w,true),t,{fs:D?30:24,b:true,al:'c',role:'h2'})+8;
if(!final&&c.load.sub){const t2=rep(c.load.sub);yy=add('text',x,yy,w,th(t2,15,w),t2,{fs:15,al:'c',c:MU})+(M?12:16)}else yy+=M?6:10;
if(final&&c.load.found){yy=matchesCard(x,yy,w)+(M?12:16)}
else{const rh=M?40:44,fs=M?14:15;
rows.forEach(([a,b],i)=>{const isDone=i<li,act=i===li&&!done;const col=isDone||act?DK:MU;add('rect',x,yy,w,rh,'',{r:Math.min(RD,rh/2),fill:'#FFFFFF',stroke:act?AC:GR,sw:act?BD+.5:1});
if(isDone)add('btn',x+10,yy+(rh-24)/2,24,24,'✓',{fs:13,r:12,fill:AC,stroke:'none',sw:0,c:'#FFFFFF'});else if(act)add('rect',x+10,yy+(rh-24)/2,24,24,'',{r:12,fill:'none',stroke:AC,sw:3,qa:'spin'});else add('rect',x+10,yy+(rh-24)/2,24,24,'',{r:12,fill:'none',stroke:GR,sw:1.5});
const tw2=w-56;if(b){const lw=Math.round(tw2*.52),aw=tw2-lw-8;add('text',x+46,yy,lw,rh,clip(a,Math.floor(lw/(fs*.6))),{fs,c:isDone||act?DK:MU});add('text',x+46+lw+8,yy,aw,rh,clip(b,Math.floor(aw/(fs*.64))),{fs,b:true,al:'r',c:col})}else add('text',x+46,yy,tw2,rh,clip(a,Math.floor(tw2/(fs*.6))),{fs,b:isDone||act,c:col});yy+=rh+(M?6:8)});yy-=M?6:8;yy+=M?14:18}
if(c.load.bar){const p=N?Math.round(li/N*100):100;add('rect',x,yy,w,12,'',{r:6,fill:LT,stroke:GR,sw:1});add('rect',x,yy,Math.max(12,Math.round(w*p/100)),12,'',{r:6,fill:AC,stroke:'none',sw:0});yy+=12+6;yy=add('text',x,yy,w,20,p+'%',{fs:14,b:true,al:'r',c:MU})+(M?6:10)}
if(c.load.counter&&c.load.counterText){const t3=rep(c.load.counterText,{c:cnt,cn:pl(cnt,c.noun)});const h=M?40:44;add('rect',x,yy,w,h,'',{r:RD,fill:LT,stroke:GR,sw:1});yy=add('text',x+12,yy,w-24,h,t3,{fs:15,b:true,al:'c'})+0}
return yy};
const hNow=drawL(done);
/* высота экрана — большая из двух состояний (идёт подбор и готово), чтобы блок не прыгал */
{const save=E;E=[];const hOther=drawL(!done);E=save;leftBottom=Math.max(hNow,hOther)}
leftBottom=exs('below',x,leftBottom,w,true);leftBottom=exs('bottom',x,leftBottom,w,true);
if(!c.load.auto){foot=fh;if(done){footer=(fy:number)=>{const bw=D?280:T?260:IW;add('btn',IX+(IW-bw)/2,fy,bw,fh,c.load.cta+' →',{fs:D?18:16,b:true,qa:'next',...btnFx})}}}
void showCards}
else{
const fw=hasSide?LW:Math.min(IW,D?720:IW),fx=hasSide||M?LX:IX+(IW-fw)/2;let yy=bodyY;
yy=exs('before',fx,yy,fw,false);
const rs0=(globalThis as unknown as {QH:typeof QH}).QH.result(c,s);const sc=String((globalThis as unknown as {QH:typeof QH}).QH.score(c,s));const t1=rep(rs0?rs0.title:c.thanks.title).replace(/\{score\}/g,sc),t2=rep(rs0&&rs0.text?rs0.text:c.thanks.text).replace(/\{score\}/g,sc),f1=D?34:T?28:22;
yy=add('text',fx,yy,fw,th(t1,f1,fw,true),t1,{fs:f1,b:true,role:'h2'})+10;
if(t2)yy=add('text',fx,yy,fw,th(t2,16,fw),t2,{fs:16,c:MU})+16;
yy=add('text',fx,yy,fw,24,'Что будет дальше:',{fs:18,b:true})+8;
c.thanks.steps.forEach((t,i)=>{const a=th(t,16,fw-72),rh=Math.max(M?52:60,a+16);add('rect',fx,yy,fw,rh,'',{r:RD,fill:'#FFFFFF',stroke:GR,sw:BD});add('btn',fx+14,yy+(rh-32)/2,32,32,String(i+1),{fs:15,r:16,fill:AC,stroke:'none',sw:0});add('text',fx+58,yy+(rh-a)/2,fw-72,a,t,{fs:16});yy+=rh+8});
yy+=4;if(rs0&&rs0.url)yy=add('btn',fx,yy,fw,52,rs0.cta||'Перейти',{fs:16,b:true,fill:AC,stroke:'none',sw:0,c:'#FFFFFF',r:BR,qa:'go'})+12;if(c.phone.msgr&&!M){const bw=(fw-12)/2;add('btn',fx,yy,bw,52,'WhatsApp',{fs:16,b:true,...btnFx});add('btn',fx+bw+12,yy,bw,52,'Telegram',{fs:16,b:true,...btnFx});yy+=52+12}
if(c.thanks.copy)yy=add('btn',fx,yy,fw,M?48:52,c.thanks.copy,{fs:16,b:true,fill:AC,stroke:'none',sw:0,c:'#FFFFFF',r:BR,qa:'copy'})+8;
if(!M)yy=add('btn',fx,yy,fw,52,c.thanks.cta,{fs:16,b:true,fill:'#FFFFFF',stroke:AC,sw:1.5,c:AC,r:BR,qa:'restart'})+8;else yy=add('text',fx,yy,fw,40,c.thanks.cta,{fs:14,b:true,al:'c',c:MU,qa:'restart'})+8;
leftBottom=yy-8;
leftBottom=exs('below',fx,leftBottom,fw,true);
if(hasSide){let e=top0;if(c.cons.on)e=cons(RX,e,R,c.thanks.msg)+16;if(c.giftsSide)e=gifts(RX,e,R,true)+16;sideBottom=exs('side',RX,e-16,R,true)}
leftBottom=exs('bottom',fx,leftBottom,fw,true);
if(M&&c.phone.msgr){foot=fh;const half=(IW-12)/2;footer=(fy:number)=>{add('btn',IX,fy,half,fh,'WhatsApp',{fs:16,b:true,...btnFx});add('btn',IX+half+12,fy,half,fh,'Telegram',{fs:16,b:true,...btnFx})}}}
/* свои элементы, нарисованные на холсте для этого экрана */
const key=qi>=0?'q:'+(c.steps[qi].id||qi):kind;const ovl=(c.ov&&c.ov[key]&&c.ov[key][dev])||[];let ovB=0;for(const e of ovl)ovB=Math.max(ovB,e.y+(e.t==='line'?0:e.h));
/* итог: высота блока, кнопка закреплена внизу */
const gap=D?32:M?36:20;const footTopNat=leftBottom+(foot?gap:0);
const natInner=Math.max(foot?footTopNat+foot:leftBottom,sideBottom);
const natH=Math.max(natInner+(M?PX:PX+PB),ovl.length?ovB+24:0);
const H=Hfix===undefined?natH:Math.max(Hfix,natH);
if(footer&&foot){const fy=Hfix===undefined?footTopNat:H-(M?PX:PX+PB)-foot;footer(fy)}
if(cardEl)cardEl.h=H-PB-cardY;
for(const e of ovl)E.push({...e});
return{h:Math.ceil(H/8)*8,els:E,ln:ldN}};
let H=0;for(let i=0;i<kinds.length;i++)H=Math.max(H,build(i).h);
if(M&&H>844){cmp=true;H=0;for(let i=0;i<kinds.length;i++)H=Math.max(H,build(i).h)}
const pos=Math.max(0,Math.min(kinds.length-1,Math.round(s.pos)||0));
const o=build(pos,H);
return{h:H,els:o.els,kinds,ln:o.ln}}

/** вставить макет текущего шага во все три размера блока (editor): новые id у сгенерированного, свои элементы остаются как есть, высоты по макету */
export function applyQuiz(c:QuizCfg):{h:Record<Dev,number>;els:Record<Dev,El[]>}{
const out={h:{} as Record<Dev,number>,els:{} as Record<Dev,El[]>};
for(const d of ['desktop','tablet','mobile'] as Dev[]){const r=quizFrame(c,{pos:c.view,ans:[],demo:true},d);out.h[d]=r.h;out.els[d]=r.els}
return out}

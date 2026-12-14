# MAP (по именам файлов; уточняй grep-ом, не читай всё)
Стек: Vite + React18 + TS + zustand(immer). Данные: `Data{projects[],siteTypes[],blockTpls[]}` в `src/store.ts` (типы El, Block, Sheet, Project, PopCfg, Lay, BlockTpl — в начале файла; экшены — интерфейс S). Сохранение: `lib/vault.ts`.
Точки входа: `src/main.tsx` (импорт CSS-слоёв!), `src/App.tsx`, `features/shell/Shell.tsx`.

## CSS (источник багов вёрстки — слои перекрывают друг друга)
src/styles.css, polish.css, polish2.css, final.css, ui.css, lib/forms.css, features/canvas/{elib,sty,scale,cm,layers,ui3}.css, features/blocks/{lib2,goals,tplinst}.css, features/shell/check.css

## Shell / левая панель / диалоги
features/shell: Shell, chrome(верхняя/левая панель), Guide(Гид), Settings, SiteMapDialog(Карта сайта), ReportDialog+lib/report.ts+clientSummary.ts(отчёт заказчику), ExportHub+lib/export.ts(экспорт HTML), CheckDialog+lib/precheck.ts, FindDialog+lib/findrep.ts, SnapDialog+lib/snaps.ts, AiDialog+lib/aiPrompt.ts/aiBrief.ts, PopupSettings, LayersTab, ui5/ui6, Onboard, SaveBar
## Холст и правая панель
features/canvas: Canvas, FloatBar, Rulers, Insert, ElPanel(+ElSettings, elStyle, FxSecs, BindSecs, FormSecs, SlotSec, ScaleSec, LinkEditor, TabsBuilder, MultiPanel, BlockPad=панель «Блок»), LayPanel+lib/layerUi.ts+layerKeys.ts(слои), ElLib(библиотека элементов)+lib/elLib.ts/elLibBuiltin.ts/elLibNew.ts, Comments, RichEdit, InlineEdit, NumField, VList
## Блоки / библиотека блоков
features/blocks: blocks.tsx(список/библиотека блоков), GroupPick, Goals, SyncPanel, TplUpdate, DelBlock; lib/tplLib.ts, tplManager.ts, tplCore.ts, autoGroup.ts, tpl*.ts (много файлов готовых шаблонов — НЕ читать)
## Формы / квиз / попапы / просмотр
lib/ff.ts+formDesc.ts+forms.css (формы), lib/quiz.ts+tplQuiz.ts+features/quiz/QuizEditor.tsx (квиз), lib/tplPopup.ts+PopCfg в store (попапы), features/preview/Preview.tsx (Просмотр как на сайте), El.act={k:'show'|'hide'|'toggle',target} уже есть, lib/cmp.ts (сравнения)
## Прочее
lib/sitemap.ts (граф карты сайта), lib/art.ts (стиль проекта/палитра/роли), lib/dev.ts (ПК/Планшет/Мобилка), lib/share.ts, lib/comments.ts, lib/snaps.ts, lib/autobak.ts, lib/quickKeys.ts (хоткеи), lib/measure.ts/snapCalc.ts (привязки)

## ui-kit (S1)
src/ui-kit/{index.tsx,ui-kit.css,README.md}, src/styles/tokens.css

## S2
lib/hotkeys.ts (справка), features/shell/HistBody.tsx (история)

## S4
lib/acts.ts (модель действий), features/canvas/ActSec.tsx (редактор), рантайм действий в lib/share.ts (runAct/bindAuto)

## S5
lib/quiz.ts: QCalc/QRule, calc в quizFrame; share.ts: qgo/hist; SiteMapDialog переписан

## S6
lib/repExtra.ts (доп. разделы отчёта), report.ts (extra/next/terms/old, формат wide), ReportDialog (вкладка «Разделы»), share.ts (panel #np заметок заказчика, pgSel, водяной знак), ExportHub (параметры HTML), SnapDialog (сравнение)

## S10
lib/quiz.ts: QRes/quizScore/quizResult/resNew, QStep.other; QuizEditor: вкладка «Результаты»; share.ts: popInit/pauto (триггеры попапов), runAct 'step'; PopupSettings: «Когда показывать сам»

## S11
share.ts: fsUpd (прогресс шагов), runAct0/runAct, submit-триггер в обработчике клика; acts.ts: Act.bf/bm, ActOn 'submit'; ff.ts: kinds multi/utm

## S12
lib/png.ts (PNG страницы), ExportHub: dlPng; share.ts: @media print, ffCheck пропускает скрытые поля

## S13
lib/png.ts: pagePng(blockId?)/stitchPng; ExportHub: режимы PNG; BlockPad: кнопка автогруппировки

## S14
lib/libDrag.ts (drag из библиотеки блоков), Canvas: .ldz drop-зоны, blocks.tsx: lgd(); quiz.ts: quizSummary/{ans}

## S15
quiz.ts: QH_SRC/QH (общие функции для страницы-экспорта), promo, thanks.copy; QuizEditor: вкладка «Карта логики», предпросмотр «Пройти квиз»; store: addBlock before, BlockTpl.cv/cvd; blocks.tsx: обложка шаблона

## S16
features/canvas/StSec.tsx (появление, состояния), lib/pickTgt.ts (выбор цели кликом), share.ts: rvInit/stkUpd/anchor/stVars, sitemap.ts: fx/fxs/empties + SiteMapDialog Fix, store: fixLink, Block.an/stk/rv/rd, El.sts/rv/rd

## S17
lib/Lazy.tsx (ленивые превью), vault.ts (ext/hyd: картинки в IndexedDB), styles/a11y.css, share.ts (GATE_*/FR_CSS: пароль, рамка), SnapDialog (визуальное до/после), report.ts xpre

## S18
ui-kit/controls.tsx (NumInput, Select, ColorField, Popover, Dropdown, Tooltip), lib/hotkeys.ts (HK/hk/tip), lib/histLabel.ts, LayersTab (вложенные группы, перенос в блок), store: g2, moveToBlock, histLabels

## Цикл 2
- src/lib/variants.ts — варианты блока (слепки, vView/vAll).
- src/features/canvas/VariantBar.tsx, variants.css — переключатель A–E.
- src/store.ts: hugMemo (кэш измерений), addVariant/switchVariant/delVariant/renameVariant.
- S2: features/canvas/VariantCompare.tsx (сравнение/экспорт вариантов), lib/variants.ts: vRaw/vList; Canvas: virt/vw/ElBox (виртуализация), store: адаптивный persist.
- S3: lib/tabsBlock.ts (табы-контейнер), features/canvas/TabsBar.tsx, lib/funnel.ts (роли блоков), lib/tplLeadgen.ts (шаблон лидогенерации).

## S4
lib/liveReport.ts, feedback.ts, audit.ts, aiPack.ts

## S5 цикла 2
lib/qr.ts, lib/states.ts, src/overrides.css (бывшие v2/smooth/fix/uifix)

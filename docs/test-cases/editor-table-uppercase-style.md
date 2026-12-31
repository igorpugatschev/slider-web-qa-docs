# Параметры регистра в настройках стиля (таблица и список)

```yaml
freshness_status: accepted
freshness_provenance: stage-merge 539d3a56f (build 01a16864), официальный прогон на stage, приёмка пользователя 2026-10-23
source: требование Bitrix; исходники slider-web-editor (GlobalSettingsView, UppercaseToggle, FontSettings, lib/Chart/tableUppercase); runtime olddev; приёмка пользователя
last_verified: 2026-10-23
acceptance_gate: задача принята пользователем 2026-10-23, автотесты доставлены в slider-autotests/main
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor / настройки стиля / параметр регистра / стили «Таблица» и «Список» / превью стиля
manual_gap: нативная таблица MsoTableParent после сохранения настроек; chart-таблицы и per-table override; комментарий разработчика «у новых таблиц настройки регистра вообще не применяются»; updateBlockTextsGlobally/updateChartTextsGlobally; влияние на экспорт PPTX/PDF (задача 27634)
requirement_history:
  - source_task: "28986"
    version: 1
    expected: параметр регистра стиля «Таблица» не применяется к стилю «Список» и наоборот — каждый стиль сохраняет собственное значение регистра
```

## Принятый контракт

В настройках стиля параметр регистра (uppercase) задаётся отдельно для стиля
«Таблица» и стиля «Список». Включение регистра для одного стиля не меняет
отображение другого:

- регистр стиля «Таблица» включён — текст в таблице отображается прописными,
  элементы списка сохраняют обычный регистр;
- регистр стиля «Список» выключен — переключатель списка не нажат, стиль
  таблицы от регистра списка не зависит.

Oracle: `src/components/GlobalSettings/GlobalSettingsView.jsx`
(`globalListFontStyle.textTransform = (fonts.list||fonts.main).isUppercase ? 'uppercase' : 'none'`
и `globalTableFontStyle.textTransform = (fonts.table||fonts.main).isUppercase ? 'uppercase' : undefined`;
до фикса в списке было `undefined`, и список наследовал uppercase от таблицы,
поскольку превью списка вложено в `<table style={globalTableFontStyle}>`),
`src/components/GlobalSettings/Settings/UppercaseToggle.tsx`
(`button[aria-label='Uppercase toggle']` с `aria-pressed`),
`src/components/GlobalSettings/Settings/FontSettings.jsx` (переключатель
создаётся через `renderUppercaseOption()` только для поддерживаемого типа
стиля), `src/components/Items/types/msoTableType/MsoTableParent.jsx`,
`src/lib/Chart/tableUppercase.ts` (`getTableIsUppercase`).

## Принятые проверки

Постоянная автоматизация в `slider-autotests/main`:
`tests/ui/test_editor_table_uppercase_style.py`, два теста:

- `tests/ui/test_editor_table_uppercase_style.py::test_table_uppercase_does_not_change_list_style[chromium]` —
  `EDITOR-TABLE-UPPERCASE-STYLE-001`;
- `tests/ui/test_editor_table_uppercase_style.py::test_list_uppercase_does_not_change_table_style[chromium]` —
  `EDITOR-TABLE-UPPERCASE-STYLE-002`.

| ID проверки | Исходные данные и действия | Ожидаемый и полученный результат |
| --- | --- | --- |
| EDITOR-TABLE-UPPERCASE-STYLE-001 | В настройках стиля включить параметр регистра для стиля «Таблица» и посмотреть превью таблицы и списка | В превью таблицы computed `text-transform: uppercase` (текст отображается прописными, «ДАННЫЕ 1»), у элементов списка `text-transform: none`; переключатель регистра стиля «Список» имеет `aria-pressed=false`. PASS |
| EDITOR-TABLE-UPPERCASE-STYLE-002 | Обратный контроль: включить параметр регистра для стиля «Список» | Стиль таблицы не меняется — регистр списка не влияет на отображение таблицы. PASS |

## Подтверждение и границы

Stage frontend: `539d3a56f1eb11d4aed39dccecff55f32f5847c6` (merge ветки задачи
в stage, «Merge branch 't_28986' into 'stage'»); backend: `01974fa8`. Сборка:
`01a16864-259c-738a-82fa-9685adfcd892` (код завершения 0, 320 с). Маркер
развёрнутого бандла `Last hash: 539d3a56f` совпал со stage head.

Официальный прогон на stage: `2 passed in 58.46s`. На ветке задачи тот же
набор давал `2 passed in 53.27s`. Коммит доставки автотестов в main:
`52410e5`.

Расхождений между требованием и наблюдаемым поведением не осталось.
Вне принятого объёма: нативная таблица MsoTableParent после сохранения
настроек; chart-таблицы и per-table override; комментарий разработчика
«у новых таблиц настройки регистра вообще не применяются»;
`updateBlockTextsGlobally`/`updateChartTextsGlobally`; влияние на экспорт
PPTX/PDF (задача 27634); полный регресс Редактора на stage.

## Повторный запуск и данные

Запуск: `TEST_ENV=stage`, `pytest tests/ui/test_editor_table_uppercase_style.py`
в task-worktree через официальный раннер `scripts/run-slider-qa-task-tests.mjs`
(нужны QA-lock, подтверждённая версия стенда и evidence-файл). Тест создаёт
и удаляет собственные данные, чужие шаблоны и презентации не изменяются.
Токены и содержимое исходных файлов в Git не включаются.

## Трассировка текущего требования

### TC-EDITOR-TABLE-UPPERCASE-STYLE-001

Требование: `REQ-EDITOR-TABLE-UPPERCASE-STYLE-001`; сценарий: `SCN-EDITOR-TABLE-UPPERCASE-STYLE-001`.
Сверка source/collection 2026-11-19: **подтверждённое покрытие требования в указанном объёме**; нового runtime PASS нет.

Проверяется: Оба направления независимости: computed transform/текст таблицы и списка, контроль другого стиля и toggle state.

Точные nodes: `tests/ui/test_editor_table_uppercase_style.py::test_list_uppercase_does_not_change_table_style[chromium]`, `tests/ui/test_editor_table_uppercase_style.py::test_table_uppercase_does_not_change_list_style[chromium]`.

[Подробный разбор и план](../gaps/requirements-without-scenarios-reconciliation.md#req-editor-table-uppercase-style-001).

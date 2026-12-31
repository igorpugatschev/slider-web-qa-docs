# Быстрое меню при выделении нескольких объектов (текст + текст)

```yaml
freshness_status: accepted
freshness_provenance: stage-merge 5a89ebad0 (build 01a1675b), официальный прогон на stage, приёмка пользователя 2026-10-23
source: требование Bitrix; Вики «Требования к поведению быстрого меню» (страница в работе); исходники slider-web-editor (MultiTextEditMenu, SideEditMenu, GroupItemMenu, SelectHelperStore); runtime olddev; приёмка пользователя
last_verified: 2026-10-23
acceptance_gate: задача принята пользователем 2026-10-23, автотесты доставлены в slider-autotests/main
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor / выделение нескольких объектов / состав и применение команд быстрого меню / группировка / режим шаблона
manual_gap: случай «нет доступных действий» (только Группировка + Выравнивание + «...»); замок (LockElement) в мультивыборе режима шаблона — нет селектора/aria-контракта; объекты 3+ разных типов; смешанное выделение на холсте недостижимо (селекция только через панель «Слои»); персистентность после сохранения презентации; доступность с клавиатуры; полный регресс Редактора
requirement_history:
  - source_task: "28804"
    version: 1
    expected: при выделении двух и более текстовых объектов быстрое меню содержит Группировку, Выравнивание объектов, размер шрифта, цвет, начертания, выравнивание текста и «...»; каждое действие применяется ко всем выделенным объектам; при разных значениях показывается значение первого выделенного блока; в расширенном меню при 2+ текстовых блоках заголовок — «Текстовые блоки»
```

## Принятый контракт

Быстрое меню при множественном выделении формируется по текущему выбору и
показывает только те действия, которые применимы ко всем выделенным объектам:

- два и более текстовых блока — в порядке: «Группировка», «Выравнивание
  объектов», размер шрифта, цвет, начертания, выравнивание текста, «...»;
- при одиночном выборе групповые пункты («Группировка», «Выравнивание
  объектов») отсутствуют, остальные не сломаны;
- каждое действие применяется ко всем выделенным объектам; если значения
  различаются, поле показывает значение первого выделенного блока;
- в расширенном меню («...») при 2+ текстовых блоках заголовок — «Текстовые
  блоки»;
- смешанный выбор (текст + фигура) даёт только общие действия, текстовые
  пункты не отображаются;
- в режиме шаблона при мультивыборе текстов доступно действие «Создать
  Смарт-объект».

Oracle: `src/components/Items/types/TextTypes/MultiTextEditMenu.tsx`
(состав меню и `aria-label`: «Группировка», «Выравнивание объектов», «Set font
size», «Toggle color», «Text style», «Toggle text align»; `applyToAll` —
`ensureTextEditor` + `updateFont` + `syncText` для каждого элемента; значение
размера берётся из первого элемента `const first = items[0]` и переводится из
пикселей в пункты `Math.round(first.fontSize / 2.04)`),
`src/components/Editor/SideEditMenu/SideEditMenu.tsx` (заголовок расширенного
меню `allSelectedInGroupAreText() ? 'Текстовые блоки' : …`),
`src/components/Items/GroupItemMenu.tsx` (подключение `MultiTextEditMenu` при
`SelectHelperStore.allSelectedInGroupAreText()`),
`src/components/Items/EditContentContainer.tsx` (мультивыбор больше не
считается одиночным выбором),
`src/store/SelectHelperStore` (`allSelectedInGroupAreText()` — все выделенные
объекты типа `text` и их больше одного).

## Принятые проверки

Постоянная автоматизация в `slider-autotests/main`:
`tests/ui/test_editor_multi_text_quick_menu.py` (слой `stage_delta`,
`issue_id: 28804`), девять тестов.

Исходные проверки задачи:

- `tests/ui/test_editor_multi_text_quick_menu.py::test_multi_text_quick_menu_contains_required_actions[chromium]` —
  `EDITOR-MULTI-TEXT-QUICK-MENU-001`;
- `tests/ui/test_editor_multi_text_quick_menu.py::test_font_size_applies_to_all_selected_texts[chromium]` —
  `EDITOR-MULTI-TEXT-QUICK-MENU-002`;
- `tests/ui/test_editor_multi_text_quick_menu.py::test_extended_menu_title_for_multi_text_selection[chromium]` —
  `EDITOR-MULTI-TEXT-QUICK-MENU-003`;
- `tests/ui/test_editor_multi_text_quick_menu.py::test_grouping_merges_selected_texts[chromium]` — `EDITOR-MULTI-TEXT-QUICK-MENU-004`.

Расширение покрытия по требованиям Вики «Требования к поведению быстрого
меню» (5 правил, 5 действий, 5 общих правил, 3 сценария применений):

- `tests/ui/test_editor_multi_text_quick_menu.py::test_mixed_selection_shows_only_common_actions[chromium]` —
  `EDITOR-MULTI-TEXT-QUICK-MENU-005`;
- `tests/ui/test_editor_multi_text_quick_menu.py::test_font_size_applies_to_five_selected_texts[chromium]` —
  `EDITOR-MULTI-TEXT-QUICK-MENU-006`;
- `tests/ui/test_editor_multi_text_quick_menu.py::test_text_style_and_align_apply_to_all_selected[chromium]` —
  `EDITOR-MULTI-TEXT-QUICK-MENU-007`;
- `tests/ui/test_editor_multi_text_quick_menu.py::test_object_alignment_changes_all_selected_coordinates[chromium]` —
  `EDITOR-MULTI-TEXT-QUICK-MENU-008`;
- `tests/ui/test_editor_multi_text_quick_menu.py::test_template_mode_multi_text_has_smart_object_action[chromium]` —
  `EDITOR-MULTI-TEXT-QUICK-MENU-009`.

| ID проверки | Исходные данные и действия | Ожидаемый и полученный результат |
| --- | --- | --- |
| EDITOR-MULTI-TEXT-QUICK-MENU-001 | Выделить два текстовых блока (клик + Shift+клик) и посмотреть состав быстрого меню; отдельно — одиночный выбор | При мультивыборе меню содержит в порядке «Группировка», «Выравнивание объектов», размер шрифта, цвет, начертания, выравнивание текста; при одиночном выборе «Группировка» и «Выравнивание объектов» отсутствуют. PASS |
| EDITOR-MULTI-TEXT-QUICK-MENU-002 | Два блока с разными размерами (32 и 48 px), невыделенный контрольный 24 px; ввести 40 pt | Поле показывало 16 pt (значение первого блока); после ввода оба выделенных текста получили 82 px (40 pt × 2,04), контрольный остался 24 px. PASS |
| EDITOR-MULTI-TEXT-QUICK-MENU-003 | Мультивыбор двух блоков, из них первый с `textType='title'`; открыть расширенное меню «...» | Заголовок расширенного меню — «Текстовые блоки». PASS |
| EDITOR-MULTI-TEXT-QUICK-MENU-004 | Мультивыбор двух текстовых блоков и применить «Группировка» | Оба блока объединены в общий родитель `data-type='msoGroup'`, контрольный блок вне группы. PASS |
| EDITOR-MULTI-TEXT-QUICK-MENU-005 | Текст и фигура: выделение через панель «Слои» (клик по слою текста + Shift-клик по слою фигуры) | Общая рамка вокруг обоих объектов; тулбар содержит только общие действия, ни одного текстового `aria-label` (размер, цвет, начертания, выравнивание текста). PASS |
| EDITOR-MULTI-TEXT-QUICK-MENU-006 | Выделить пять текстовых блоков и задать размер 30 pt | Размер применён ко всем пяти (округление до `round(30 × 2.04)` px). PASS |
| EDITOR-MULTI-TEXT-QUICK-MENU-007 | Мультивыбор текстов, «Text style» → «Жирный», «Toggle text align» → «По правому краю» | Оба действия применены ко всем выделенным (пункты `menuitemcheckbox`/`menuitemradio` с `aria-checked`). PASS |
| EDITOR-MULTI-TEXT-QUICK-MENU-008 | Мультивыбор двух объектов, «Выравнивание объектов» → «Выровнять по левому краю» | Координата `x` у обоих объектов совпадает (допуск ±2 px). PASS |
| EDITOR-MULTI-TEXT-QUICK-MENU-009 | Режим шаблона (`edit_web_template`), мультивыбор двух текстов | В тулбаре доступно действие «Создать Смарт-объект». PASS |

## Подтверждение и границы

Stage frontend: `5a89ebad08c8923349bade4e74bd38beae941257` (merge ветки задачи
`t_28804` в stage); backend: `01974fa8`. Сборка:
`01a1675b-582d-732e-a9a0-ab082d26b29c` (код завершения 0, 262 с). Маркер
развёрнутого бандла `Last hash: 5a89ebad0` совпал со stage head.

Официальный прогон на stage: `4 passed in 173.21s`. Расширенный набор на том
же stage: `9 passed in 284.74s`. Коммит доставки автотестов в main: `4cbb554`
(регистрация слоя в `config/test_layers.yaml` и обновление производных
артефактов), обновление карты фреймворка: `49ea2b4`.

Регрессионная модель: на базовой версии `6d8b87d445a5446339e476a910f84e979147f2c3`
групповое меню при мультивыборе текстов содержит только смарт-блок (в шаблоне),
иконку группировки и выравнивание объектов — размер текста, начертаний и
выравнивания текста нет, а заголовок расширенного меню задаётся как `text`.
Негативный контроль внутри прогонов: изменение размера реально применилось к
обоим выделенным блокам, а при одиночном выборе групповые пункты отсутствуют —
значит проверки не проходят вхолостую.

Вне принятого объёма: случай «нет доступных действий» (только Группировка +
Выравнивание + «...») — сценарий не найден на текущем UI; замок (`LockElement`)
в мультивыборе режима шаблона — нет доступного селектора/aria-контракта;
объекты 3+ разных типов; смешанное выделение на холсте недостижимо (селекция
только через панель «Слои»); персистентность после сохранения презентации;
доступность с клавиатуры; полный регресс Редактора; поведение на dev.

## Повторный запуск и данные

Запуск: `TEST_ENV=stage`, `pytest tests/ui/test_editor_multi_text_quick_menu.py`
в task-worktree через официальный раннер `scripts/run-slider-qa-task-tests.mjs`
(нужны QA-lock, подтверждённая версия стенда и evidence-файл). Тесты создают
и удаляют собственные данные, чужие шаблоны и презентации не изменяются;
смешанный сценарий использует дубликат шаблона `QA_CONTENT_TEMPLATE_ID` под
content-аккаунтом. Токены и содержимое исходных файлов в Git не включаются.

## Трассировка текущего требования

### TC-EDITOR-MULTI-TEXT-QUICK-MENU-001

Требование: `REQ-EDITOR-MULTI-TEXT-QUICK-MENU-001`; сценарий: `SCN-EDITOR-MULTI-TEXT-QUICK-MENU-001`.
Сверка source/collection 2026-11-19: **частичное покрытие требования**; нового runtime PASS нет.

Проверяется: Состав/порядок, первое значение, size всем двум/пяти текстам и контрольному объекту, title, group/mixed/smart, alignment координат.

Остаток: Bold/text align проверены состоянием menu; цвет не применяется в тесте. Нужны DOM/payload каждого выбранного/контрольного объекта для каждого действия.

Точные nodes: `tests/ui/test_editor_multi_text_quick_menu.py::test_extended_menu_title_for_multi_text_selection[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_font_size_applies_to_all_selected_texts[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_font_size_applies_to_five_selected_texts[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_grouping_merges_selected_texts[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_mixed_selection_shows_only_common_actions[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_multi_text_quick_menu_contains_required_actions[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_object_alignment_changes_all_selected_coordinates[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_template_mode_multi_text_has_smart_object_action[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_text_style_and_align_apply_to_all_selected[chromium]`.

[Подробный разбор и план](../gaps/requirements-without-scenarios-reconciliation.md#req-editor-multi-text-quick-menu-001).

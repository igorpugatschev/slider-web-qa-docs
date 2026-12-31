# Быстрое меню: вёрстка кнопки «Группировка»

```yaml
freshness_status: accepted
freshness_provenance: принятый снимок stage b4d0b8c37e6ba7a8886fed88f0f2479ef2566207 (29266), ручная визуальная проверка пользователя и white-box по GroupingTool
owner_role: QA Documentation Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: Bitrix 29266; Figma node 13983:109067; diff t_29266 @ 354017f375081133a6725f1b0676af570a919c9f
last_verified: 2026-11-24
acceptance_gate: verdict revision 1981 (29266 stage-regression PASS)
```

Принятый контракт описан в письменных требованиях задачи 29266 и макете Figma
node `13983:109067`. Проверяется только вёрстка кнопки «Группировка» в быстром
меню: размер 32×32, иконка, зазоры между соседними кнопками, hover, фокус,
активное состояние, стабильность при разном выделении и ресайзе, светлая и
тёмная темы, подпись и tooltip. Функциональная логика группировки, смарт-блоки,
заливка, сохранение и Undo в этот контракт не входят.

## TC-GROUPING-LAYOUT

- Requirement: AC1, Figma node `13983:109067`.
- Risk: кнопка «Группировка» может быть смещена или иметь неверный размер.
- Layer: UI/E2E; type: layout; priority: high.
- Precondition: создана и открыта презентация; выбраны два текстовых объекта.
- Test data: два текстовых блока, созданных действиями пользователя в интерфейсе.
- Expected: кнопка «Группировка» имеет размер 32×32, нужную иконку и зазоры 3–8 px с соседними кнопками.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Выделить два текстовых объекта рамочным выделением | Быстрое меню отображается |
| 2 | Измерить кнопку «Группировка» и зазоры до соседних кнопок | Размер 32×32; зазоры находятся в допустимом диапазоне |
| 3 | Сравнить положение и иконку с макетом | Соответствует Figma node `13983:109067` |

- Cleanup: удалить созданную презентацию через интерфейс.
- Automation: `tests/ui/test_editor_quick_menu_grouping_layout.py::test_grouping_button_matches_figma_geometry_and_neighbor_gaps[chromium]`.

## TC-GROUPING-TOOLTIP-FOCUS

- Requirement: AC2, AC3, R2.
- Risk: tooltip и фокус кнопки могут отличаться от принятого паттерна.
- Layer: UI/E2E; type: layout; priority: medium.
- Precondition: быстрый доступ к кнопке «Группировка» открыт.
- Expected: при наведении и фокусе с клавиатуры показывается принятая подпись/tooltip, стиль и положение соответствуют другим кнопкам.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Навести курсор на кнопку | Отображается tooltip «Группировка» под кнопкой |
| 2 | Убрать курсор | Tooltip скрывается без залипания |
| 3 | Перевести фокус клавиатурой | Визуальный индикатор фокуса и tooltip соответствуют паттерну продукта |

- Cleanup: удалить созданную презентацию через интерфейс.
- Automation: `tests/ui/test_editor_quick_menu_grouping_layout.py::test_grouping_button_tooltip_and_keyboard_focus[chromium]`.

## TC-GROUPING-ACTIVE-STATE

- Requirement: AC4, AC5, AC6, AC8.
- Risk: активное состояние кнопки может затронуть соседние контролы.
- Layer: UI/E2E; type: layout; priority: high.
- Precondition: открыты быстрые меню с доступной группировкой.
- Expected: активное/нажатое состояние и смена выделения сохраняют вёрстку кнопки; другие кнопки меню не изменяются.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Выделить объекты, доступные для группировки | Кнопка отображается в активном состоянии |
| 2 | Сменить выделение на incompatible объекты | Состояние кнопки обновляется без смещения меню |
| 3 | Сравнить соседние кнопки с исходным состоянием | Другие кнопки не изменились |

- Cleanup: удалить созданную презентацию через интерфейс.
- Automation: `tests/ui/test_editor_quick_menu_grouping_layout.py::test_grouping_button_active_state_leaves_other_controls_unchanged[chromium]`.

## TC-GROUPING-THEMES-RESIZE

- Requirement: AC7, R1.
- Risk: вёрстка может «поехать» в тёмной теме или после изменения размера окна.
- Layer: UI/E2E; type: layout; priority: medium.
- Precondition: открыта презентация с быстрым меню.
- Expected: кнопка сохраняет размер, иконку, зазоры и положение в светлой и тёмной темах и после ресайза.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Проверить меню в светлой теме | Вёрстка соответствует макету |
| 2 | Переключить тёмную тему | Вёрстка соответствует макету |
| 3 | Изменить размер окна | Кнопка и соседние контролы остаются на своих местах |

- Cleanup: вернуть светлую тему, удалить созданную презентацию через интерфейс.
- Automation: `tests/ui/test_editor_quick_menu_grouping_layout.py::test_grouping_button_layout_is_stable_in_themes_and_after_resize[chromium-dark]`, `tests/ui/test_editor_quick_menu_grouping_layout.py::test_grouping_button_layout_is_stable_in_themes_and_after_resize[chromium-light]`.

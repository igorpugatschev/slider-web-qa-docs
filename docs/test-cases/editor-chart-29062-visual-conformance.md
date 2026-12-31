# Визуальное соответствие диаграммы, Bitrix 29062

```yaml
automation_contract: enforced
freshness_status: accepted
freshness_provenance: stage-regression на olddev 01.12.2026, FE d808571a3d6d5a5b2fd959676ceb66c092606929, BE 2ce33ce6d52d1269fad3a6073773b60f0744c3a1, build:01a22f3b-2be4-784b-854d-ca2b4c1acdb4
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: 2026-12-31
source: Bitrix 29062; 8 замечаний Дизайнера; Figma 367:140847, 367:148108, 970:37650, 3903:86827
last_verified: 2026-12-01
acceptance_gate: задача принята пользователем после PASS stage-regression
test_surface: editor / диаграмма / toolbar, поп-ап смены типа, таблица данных
```

Контракт: кнопка «Данные» остаётся активной при открытой таблице; оформление
элементов соответствует обновлённым макетам Figma. Для baseline
`pool1-toolbar-default` пользователь принял допуск до 10% изменённых пикселей:
ручная проверка при масштабе 100% не выявила размытости, иконки остались чёткими
и контрастными. Сам baseline не изменён; остальные пороги не ослаблены.

Все проверки автоматизированы в
`slider-autotests/main@957c528`:
`tests/ui/test_editor_chart_ui_visual_conformance.py`. Тест создаёт рабочую
презентацию через UI и удаляет только свою копию.

Stage-regression: Chrome — 19 PASS; Яндекс Браузер и Edge — по 14 PASS и
5 ожидаемых пропусков Chromium-only visual baseline. Продуктовых дефектов нет.

## TC-EDITOR-CHART-29062-001: кнопка «Данные» активна при открытой таблице

**Тип:** functional, state-transition. **Oracle:** toolbar виден, aria-pressed=true,
`.jss_textarea` открыт.

### Автоматизация

`tests/ui/test_editor_chart_ui_visual_conformance.py::test_data_button_keeps_toolbar_visible[chromium]`

## TC-EDITOR-CHART-29062-002: оформление кнопок toolbar

**Тип:** visual, negative. **Oracle:** theme-токены вместо стиля color picker;
«Копировать формат» без тени и слитого фона.

### Автоматизация

`tests/ui/test_editor_chart_ui_visual_conformance.py::test_toolbar_buttons_use_theme_tokens[chromium]`

## TC-EDITOR-CHART-29062-003: заливка и радиус поп-апа смены типа

**Тип:** visual. **Oracle:** rgba(242,243,245,0.96) / rgba(26,26,27,0.96), radius 40px.

### Автоматизация

`tests/ui/test_editor_chart_ui_visual_conformance.py::test_type_dialog_uses_theme_fill_and_radius[chromium]`

## TC-EDITOR-CHART-29062-004: состав панели «Данные диаграммы»

**Тип:** functional. **Oracle:** заголовок «Данные диаграммы», «Загрузить файл», area ввода `.jss_textarea`.

### Автоматизация

`tests/ui/test_editor_chart_ui_visual_conformance.py::test_data_panel_exposes_declared_controls[chromium]`

## TC-EDITOR-CHART-29062-005: начертание меню «Слои»

**Тип:** visual, negative. **Oracle:** font-weight 400; без синего активного круга.

### Автоматизация

`tests/ui/test_editor_chart_ui_visual_conformance.py::test_layers_menu_font_weight_and_active_background[chromium]`

## TC-EDITOR-CHART-29062-006: категория «Комбинированная»

**Тип:** visual, boundary. **Oracle:** одна строка, высота равна другим категориям.

### Автоматизация

`tests/ui/test_editor_chart_ui_visual_conformance.py::test_combined_chart_label_fits_one_line[chromium]`

## TC-EDITOR-CHART-29062-007: ширина поп-апа смены типа

**Тип:** visual, boundary. **Oracle:** 722px по Figma.

### Автоматизация

`tests/ui/test_editor_chart_ui_visual_conformance.py::test_type_dialog_width_matches_figma[chromium]`

## TC-EDITOR-CHART-29062-008: выравнивание списка и заголовка

**Тип:** visual. **Oracle:** левый край списка категорий совпадает с заголовком.

### Автоматизация

`tests/ui/test_editor_chart_ui_visual_conformance.py::test_type_dialog_category_list_aligned_with_header[chromium]`

## Дополнительный регресс затронутых путей

Тот же файл проверяет клавиатурную доступность и размеры целей, явное закрытие
диалога смены типа, CSV-диапазон, состояния создания диаграммы, стабильность
геометрии на desktop viewport и семь принятых component baseline. Visual
baseline исполняются только в Chromium; функциональные проверки проходят во
всех трёх поддерживаемых браузерах.

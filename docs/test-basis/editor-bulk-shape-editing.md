# Массовое редактирование фигур с текстом

```yaml
freshness_status: accepted
freshness_provenance: целевой stage-regression и явная приёмка пользователем с переносом пробелов в backlog
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: ТЗ Bitrix 28590 и комментарий 1037482; исходники как supporting evidence; UI и независимый API read-back
last_verified: 2026-10-26
acceptance_gate: результат принят пользователем; непроверенные сценарии остаются OPEN
test_surface: editor / мультивыбор фигур с текстом / быстрое и боковое меню / сохранение
manual_gap: grouping, boolean, выравнивание и три точки, привязка поповеров, заголовки, другие сочетания объектов и шрифтов, полная визуальная сверка
```

## Основание и границы принятого результата

[Карточка 28590](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28590/)
требует применения массовых правок ко всем выделенным объектам с сохранением
после снятия выделения. Комментарий 1037482 дополнительно требует стандартных
действий быстрого меню: группировка, boolean, выравнивание и «…».

Принят целевой smoke, а не доказательство выполнения всех этих действий.
Существующие шесть проверок используют две собственные фигуры с текстом,
UI-авторизацию и независимое чтение JSON через `POST /api/rest_presentation`
с `mode: get`. Тестовые данные создаются для прогона и удаляются в teardown.
Отдельный read-back удаления в этом smoke не собран — отсутствие остатков
не является доказанным результатом.

## Трассируемость принятой автоматизации

Файл в `slider-autotests/main`: `tests/ui/test_editor_bulk_shape_editing.py`.
Первичный слой — UI с API read-back сохранения; классификация — `stage_delta`.

| Проверяемое поведение | Постоянный узел |
| --- | --- |
| Заливка применяется к обеим выделенным фигурам и остаётся после снятия выделения | `tests/ui/test_editor_bulk_shape_editing.py::test_bulk_fill_color_applies_to_all_selected_shapes[chromium]` |
| Цвет обводки применяется к обеим фигурам и сохраняется | `tests/ui/test_editor_bulk_shape_editing.py::test_bulk_border_color_applies_to_all_selected_shapes[chromium]` |
| Цвет текста применяется к обеим фигурам с текстом и сохраняется | `tests/ui/test_editor_bulk_shape_editing.py::test_bulk_text_color_applies_to_all_selected_shapes[chromium]` |
| Кегль из бокового меню применяется к обеим фигурам и записывается в JSON | `tests/ui/test_editor_bulk_shape_editing.py::test_bulk_font_size_applies_to_all_selected_shapes[chromium]` |
| Семейство и начертание применяются к обеим фигурам; контролы и сохранённый JSON согласованы | `tests/ui/test_editor_bulk_shape_editing.py::test_bulk_font_family_and_weight_apply_to_all_selected_shapes[chromium]` |
| Для пары фигур с текстом доступны цветовые и текстовые инструменты | `tests/ui/test_editor_bulk_shape_editing.py::test_quick_menu_shows_text_tools_for_shapes_with_text[chromium]` |

Проверка семейства/начертания ограничена парой Manrope/regular. Проверка состава
меню не означает полную визуальную сверку с макетом, а кегль в JSON не заменяет
проверку всех типографических операций. Пробелы имеют отдельные критерии закрытия
в [бэклоге](../gaps/automation-backlog.md#массовое-редактирование-фигур--открытые-пробелы-покрытия).

## Подтверждение приёмки

На stage frontend `3d165cc2d4b4c19a28b3228b96f32b5a14f16022`, backend
`01974fa8863475fdada9650ae0f49a2e94d83e50` выполнены 6/6 проверок, 215,55 с,
Playwright Chromium headless. Terminal build:
`01a17725-ffce-7365-91de-c97a0d048242`. Runtime marker до и после прогона:
`3d165cc2d`. Пользователь принял результат с явным сохранением пробелов в backlog.

Это актуальное основание ограниченного покрытия, не утверждение о проверке
всего Редактора или о совместимости с Google Chrome и другими браузерами.

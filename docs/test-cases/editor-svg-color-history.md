# История изменения цвета SVG

```yaml
document_kind: accepted-test-contract
freshness_status: accepted
freshness_provenance: stage runtime, presentation JSON read-back, accepted slider-autotests nodes
owner_role: QA/SDET Test Design Owner
reviewer_role: Product Owner
review_due: NEEDS_OWNER_DECISION
source: slider-web-editor stage runtime and slider-autotests main
last_verified: 2026-10-13
acceptance_gate: пользовательская приёмка после stage-regression
test_surface: Editor SVG color history, persistence and mixed actions
```

## Требование

`REQ-EDITOR-SVG-COLOR-HISTORY-001`: каждое изменение редактируемого цвета SVG
образует самостоятельное действие истории. Последовательные Undo возвращают
цвета и расположенные между ними действия в обратном порядке; Redo повторяет их
в исходном порядке. Финальное состояние сохраняется в presentation payload и
восстанавливается после повторного открытия Редактора.

## Oracle и данные

- disposable presentation и загружаемый SVG с тремя различимыми цветами;
- исходный фон `#ff9900`, промежуточный `#ffff00`, итоговый `#3366ff`;
- визуальный oracle: пиксель фона декодированного SVG;
- persistent oracle: `svgColors`, геометрия объектов и число слайдов в
  presentation JSON;
- lifecycle: дождаться autosave, выполнить read-back, reload и удалить
  презентацию и принадлежащие прогону SVG-файлы.

## Сценарии

| ID | Действия между первым и вторым изменением цвета | Ожидаемый результат |
| --- | --- | --- |
| `TC-EDITOR-SVG-HISTORY-001` | Переместить тот же SVG | Undo/Redo восстанавливают цвет и координаты по отдельности  Автоматизация: `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-move]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| `TC-EDITOR-SVG-HISTORY-002` | Изменить размер того же SVG | Undo/Redo восстанавливают цвет и размеры по отдельности  Автоматизация: `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-resize]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| `TC-EDITOR-SVG-HISTORY-003` | Переместить независимую фигуру | История другого объекта не поглощает изменение цвета SVG  Автоматизация: `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-other-item]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| `TC-EDITOR-SVG-HISTORY-004` | Изменить цвет второго SVG | Истории двух SVG сохраняют порядок и независимые цвета  Автоматизация: `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-second-svg]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| `TC-EDITOR-SVG-HISTORY-005` | Добавить новый слайд | Undo/Redo восстанавливают цвет и структуру презентации по отдельности  Автоматизация: `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-slide]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |

Для каждого сценария обязательны три последовательных Undo, три Redo,
серверный read-back и повторное открытие презентации. Дополнительный длинный
сценарий проверяет четыре изменения цвета, четыре Undo и четыре Redo.

## Автоматизация и результат

- `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-move]`;
- `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-resize]`;
- `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-other-item]`;
- `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-second-svg]`;
- `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-slide]`;
- `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_updates_image_immediately[chromium-open-panel]`;
- `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_updates_image_immediately[chromium-closed-panel]` — расширенный повтор этого параметра выполняет длинную последовательность.

Stage-regression на принятом `slider-web-editor/stage` завершён без дефектов:
семь постоянных pytest nodes и отдельный расширенный повтор длинной
последовательности прошли, непроверенных сценариев в принятом scope нет.
Исполняемое покрытие доставлено в `slider-autotests/main`.

## Ограничение тестопригодности

Палитра SVG пока определяется по CSS-классам и computed style. Для снижения
стоимости сопровождения остаётся полезным добавить стабильные `data-testid`
для кнопки, панели, цветовых элементов и выбранного цвета. Это ограничение не
отменяет текущий визуальный и серверный oracle.

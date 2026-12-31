# Тест-кейсы булевых операций фигур

```yaml
document_kind: feature-test-cases
freshness_status: accepted
freshness_provenance: accepted test basis, checklist and olddev runtime evidence
owner_role: QA/SDET Test Design Owner
reviewer_role: QA Lead
review_due: 2026-11-30
source: accepted Editor boolean operations test basis and checklist
last_verified: 2026-08-31
acceptance_gate: explicit user acceptance
test_basis: ../test-basis/editor-boolean-operations.md
checklist: ../checklists/editor-boolean-operations.md
automation: tests/ui/test_editor_boolean_operations.py
```

Общие предусловия: авторизованный non-admin пользователь, disposable
презентация на olddev, новый BrowserContext, независимый API read-back после
сохранения и удаление презентации после проверки.

## `EBO-TC-001` — стиль первой выбранной фигуры

- **Requirement:** `EBO-REQ-001`.
- **Данные:** две пересекающиеся фигуры с различными цветом, opacity,
  градиентом, image/crop, stroke, shadow, radius и текстовыми параметрами.
- **Действия:** выполнить каждую из четырёх операций при обоих порядках выбора.
- **Ожидание:** `4×2` результатов сохраняют полный style fingerprint первой
  выбранной фигуры; геометрический path изменён операцией.
- **Автоматизация:** `tests/ui/test_editor_boolean_operations.py::test_boolean_operation_uses_first_clicked_shape_as_style_source[chromium-boolean_operation_presentation0-4101-\u041e\u0431\u044a\u0435\u0434\u0438\u043d\u0435\u043d\u0438\u0435]`, `tests/ui/test_editor_boolean_operations.py::test_boolean_operation_uses_first_clicked_shape_as_style_source[chromium-boolean_operation_presentation0-4101-\u0412\u044b\u0447\u0438\u0442\u0430\u043d\u0438\u0435]`, `tests/ui/test_editor_boolean_operations.py::test_boolean_operation_uses_first_clicked_shape_as_style_source[chromium-boolean_operation_presentation0-4101-\u041f\u0435\u0440\u0435\u0441\u0435\u0447\u0435\u043d\u0438\u0435]`, `tests/ui/test_editor_boolean_operations.py::test_boolean_operation_uses_first_clicked_shape_as_style_source[chromium-boolean_operation_presentation0-4101-\u0418\u0441\u043a\u043b\u044e\u0447\u0435\u043d\u0438\u0435]`, `tests/ui/test_editor_boolean_operations.py::test_boolean_operation_uses_first_clicked_shape_as_style_source[chromium-boolean_operation_presentation0-4102-\u041e\u0431\u044a\u0435\u0434\u0438\u043d\u0435\u043d\u0438\u0435]`, `tests/ui/test_editor_boolean_operations.py::test_boolean_operation_uses_first_clicked_shape_as_style_source[chromium-boolean_operation_presentation0-4102-\u0412\u044b\u0447\u0438\u0442\u0430\u043d\u0438\u0435]`, `tests/ui/test_editor_boolean_operations.py::test_boolean_operation_uses_first_clicked_shape_as_style_source[chromium-boolean_operation_presentation0-4102-\u041f\u0435\u0440\u0435\u0441\u0435\u0447\u0435\u043d\u0438\u0435]`, `tests/ui/test_editor_boolean_operations.py::test_boolean_operation_uses_first_clicked_shape_as_style_source[chromium-boolean_operation_presentation0-4102-\u0418\u0441\u043a\u043b\u044e\u0447\u0435\u043d\u0438\u0435]`.

## `EBO-TC-002` — порядок выбора и снятия

- **Requirement:** `EBO-REQ-002`.
- **Данные:** 2, 5 и 10 фигур с различными стилями и `zIndex`.
- **Действия:** Shift-click, снятие первой/средней, area selection,
  Ctrl/Cmd+A, Layers Shift-range, Layers Ctrl/Cmd-click и Ctrl/Cmd-drag.
- **Ожидание:** источник стиля соответствует принятому порядку выбора; снятие
  не переставляет оставшиеся фигуры.
- **Автоматизация:** selection/layers/deselect/drag-copy tests модуля.

## `EBO-TC-003` — строгая общая область множества

- **Requirement:** `EBO-REQ-003`.
- **Данные:** три фигуры с общей областью; попарная цепочка без общей области;
  две пересекающиеся и одна изолированная фигура.
- **Ожидание:** Intersect доступен только в первом наборе.
- **Автоматизация:** три `test_intersection_*global_common_area*`/chain/isolated tests.

## `EBO-TC-004` — граничная площадь Intersect

- **Requirement:** `EBO-REQ-003`.
- **Данные:** перекрытие `1×1 px`, общая линия, общая точка, зазор `1 px`.
- **Ожидание:** только `1×1 px` включает команду.
- **Автоматизация:** `tests/ui/test_editor_boolean_operations.py::test_intersection_fill_boundary[chromium-boolean_operation_presentation0-one-pixel-overlap]`, `tests/ui/test_editor_boolean_operations.py::test_intersection_fill_boundary[chromium-boolean_operation_presentation0-shared-boundary-line-zero-area]`, `tests/ui/test_editor_boolean_operations.py::test_intersection_fill_boundary[chromium-boolean_operation_presentation0-shared-boundary-point-zero-area]`, `tests/ui/test_editor_boolean_operations.py::test_intersection_fill_boundary[chromium-boolean_operation_presentation0-one-pixel-gap]`.

## `EBO-TC-005` — пересекающиеся рамки без общей заливки

- **Requirement:** `EBO-REQ-003`, `EBO-REQ-004`.
- **Данные:** две окружности с перекрытием bounds `10 px` и `20 px`, но без
  пересечения заполненных контуров.
- **Ожидание:** команда Intersect неактивна; presentation JSON не меняется.
- **Автоматизация:** `tests/ui/test_editor_boolean_operations.py::test_intersection_is_disabled_for_disjoint_circles_with_overlapping_bounds[chromium-boolean_operation_presentation0-ten-pixel-bounds-overlap]`, `tests/ui/test_editor_boolean_operations.py::test_intersection_is_disabled_for_disjoint_circles_with_overlapping_bounds[chromium-boolean_operation_presentation0-twenty-pixel-bounds-overlap]`.

## `EBO-TC-006` — масштаб и поворот

- **Requirement:** `EBO-REQ-003`, `EBO-REQ-004`.
- **Данные:** 21 фигура; пара фигур при `0°` и `90°`.
- **Ожидание:** 21 фигура с общей областью пересекается; доступность повёрнутой
  пары определяется фактической заливкой.
- **Автоматизация:** scale and rotated-geometry tests модуля.

## `EBO-TC-007` — замкнутые и незамкнутые пути

- **Requirement:** `EBO-REQ-004`.
- **Данные:** замкнутая Bezier-кривая, line, arrow, open curve, open polyline.
- **Ожидание:** замкнутая кривая поддерживается; для четырёх незамкнутых
  классов булевы операции недоступны и модель не изменяется.
- **Автоматизация:** closed Bezier и parameterized unsupported-path tests.

## `EBO-TC-008` — image fill и crop

- **Requirement:** `EBO-REQ-005`.
- **Данные:** crop offset `<0`, `=0`, `>0`, поворот crop и фигуры.
- **Действия:** выполнить Union/Intersect, сохранить и перезагрузить Editor.
- **Ожидание:** image/crop fingerprint сохранён; SVG содержит непустой image
  reference внутри нового clip path; изображение видно после reload.
- **Автоматизация:** image clipping and crop/reload tests модуля.

## `EBO-TC-009` — Undo/Redo

- **Requirement:** `EBO-REQ-007`.
- **Действия:** отдельно проверить move → Undo → Redo и Intersect → Undo → Redo.
- **Ожидание:** позиция/состав фигур восстанавливаются, crop fingerprint не
  теряется.
- **Автоматизация:** два `test_cropped_image_*_round_trips_through_undo_redo`.

## `EBO-TC-010` — Fragment

- **Requirement:** `EBO-REQ-006`.
- **Действия:** выделить две фигуры с разными стилями и выполнить Fragment при
  заданном первом источнике.
- **Ожидание:** каждая созданная часть имеет style fingerprint первой фигуры.
- **Автоматизация:** `tests/ui/test_editor_boolean_operations.py::test_fragment_copies_first_selected_style_to_every_result[chromium-boolean_operation_presentation0]`.

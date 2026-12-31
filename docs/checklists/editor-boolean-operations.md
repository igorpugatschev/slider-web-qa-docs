# Чек-лист булевых операций фигур

```yaml
document_kind: feature-checklist
freshness_status: accepted
freshness_provenance: accepted test basis, olddev runtime and slider-autotests/main
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: 2026-11-30
source: accepted Editor boolean operations test basis
last_verified: 2026-08-31
acceptance_gate: explicit user acceptance
test_basis: ../test-basis/editor-boolean-operations.md
automation: tests/ui/test_editor_boolean_operations.py
```

| ID | Проверка | Классы и границы | Автоматизация | Статус |
| --- | --- | --- | --- | --- |
| EBO-CHK-001 | Intersect для более чем 20 фигур | 2, 3, 5, 10, 21 объект; общая область всего множества | `test_intersection_handles_more_than_twenty_shapes` | PASS |
| EBO-CHK-002 | Выбор, снятие и порядок фигур | первый/средний/нижний слой; canvas, area, Select All, Layers, drag-copy | selection-order tests модуля | PASS |
| EBO-CHK-003 | Поворот и доступность Intersect | `0°` без общей области; `90°` с общей областью | `test_intersection_availability_uses_rotated_filled_geometry` | PASS |
| EBO-CHK-004 | Поворот image-filled фигуры и crop | отрицательный/нулевой/положительный offset; crop rotation | `test_intersection_preserves_image_fill_crop_and_canvas_render_after_reload` | PASS |
| EBO-CHK-005 | Замкнутые контуры | Bezier; окружности с пересекающимися bounds и раздельной заливкой | closed-curve and disjoint-contour tests | PASS |
| EBO-CHK-006 | Неподдерживаемые контуры | line, arrow, open curve, open polyline | `test_boolean_operations_are_unavailable_for_open_paths` | PASS |
| EBO-CHK-007 | Смещение crop изображения | offset `<0`, `=0`, `>0` | image crop/reload matrix | PASS |
| EBO-CHK-008 | Отрисовка image fill | непустой SVG image reference и clip path до/после reload | union/intersection image rendering tests | PASS |
| EBO-CHK-009 | Undo/Redo после image-shape действий | move и Intersect проверяются раздельно | два `test_cropped_image_*_round_trips_through_undo_redo` | PASS |

Дополнительные обязательные проверки принятого контракта:

- четыре операции × оба порядка выбора наследуют стиль первой фигуры;
- `1×1 px` общей заливки разрешает Intersect, линия/точка/зазор `1 px` — нет;
- попарная цепочка без общей области всего множества отклоняется;
- Fragment переносит стиль первой фигуры на все части.

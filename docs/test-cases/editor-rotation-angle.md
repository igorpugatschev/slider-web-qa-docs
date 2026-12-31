# Угол поворота объекта в редакторе

```yaml
automation_contract: enforced
document_kind: accepted-test-cases
freshness_status: accepted
freshness_provenance: типографика поля на stage d462c7a5045431e4fd60cd2ba2bdaf2839825e83, olddev build 01a2889f-f346-7f81-b258-1c7ca75f4888; остальные сценарии — stage d7e6bea12eb90926dd89c3c4025bc922c9103e87
source: https://tracker.example.internal/workgroups/group/16/tasks/task/view/29228/
last_verified: 2026-12-18
acceptance_gate: пользователь принял задачу после регресса на stage
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: редактор / поворот / панель инструментов
```

### TC-EDITOR-ANGLE-001 — Поворот и сохранение

В отдельных документах повернуть фигуру и текст маркером. Сравнить положение
объекта и значение поля. При перетаскивании допустимо отклонение до 2°.
Проверить ввод букв, пустой строки, −1, 360 и 361: после подтверждения
поле содержит число в пределах 0–360. Ввести 45°, увеличить угол до 46°
и уменьшить до 45°. Отмена возвращает 46°, повтор — 45°. Открыть документ
заново, проверить 45°, сбросить до 0° и проверить сохранённое значение.

В редакторе поле использует Manrope 12 px с насыщенностью 600. Высота — 32 px.
Согласованная ширина 97,70–97,74 px допустима вместо 90 px в макете.

Для текста и фигуры проверить число и знак градуса в обычном состоянии,
при наведении и при вводе. Сверить с Figma `15769:396240`: символы не обрезаны
и не смещаются. В Firefox у `input` допустимо вычисленное `line-height: 17px`,
если высота самого элемента остаётся 12 px и текст отображается без смещения.
В Chrome, Яндекс Браузере и Edge при проверке высота строки составила 12 px.

Автоматизация

- `tests/ui/test_editor_rotation_angle.py::test_rotation_angle_in_toolbar[chromium-toolbar]`

### TC-EDITOR-ANGLE-002 — Выбор объекта и изменение ширины

Проверить поворот разных видов фигур, текста, медиа и группы. Угол относится
к выбранному объекту. При изменении ширины нового текста боковой ручкой
угол сохраняется в боковой панели и в документе. См. также
[геометрию повёрнутого текста](editor-rotated-text-resize.md).

Автоматизация

- `tests/ui/test_editor_rotation_angle.py::test_rotation_angle_in_toolbar[chromium-objects]`
- `tests/ui/test_editor_rotation_angle.py::test_rotation_angle_in_toolbar[chromium-shapes]`
- `tests/ui/test_editor_rotation_angle.py::test_rotation_angle_in_toolbar[chromium-group]`
- `tests/ui/test_editor_rotated_text_resize.py::test_new_text_resize_keeps_sidebar_angle_and_saved_geometry[chromium]`

### TC-EDITOR-ANGLE-003 — Старый документ

В Chrome и Яндекс Браузере по очереди открыть старую презентацию от имени
владельца (`VALID`, `UI_PRESENTATION_ID=3739`). Без редактирования сравнить
`slides` до и после открытия. Содержимое слайдов должно совпасть.

Автоматизация

- `tests/ui/test_editor_rotation_angle.py::test_existing_presentation_preserves_slide_content[chromium]`

### TC-EDITOR-ANGLE-004 — Состояния поля в Storybook

Задать `STORYBOOK_URL` для UI-kit. Проверить обычное, наведённое, активное
и недоступное состояния. Фон прозрачный в обычном и недоступном состояниях,
при наведении — `rgba(26,26,27,.04)`, в активном — `rgba(0,91,255,.07)`.
В недоступном состоянии ввод заблокирован. Во всех четырёх состояниях
насыщенность числа и знака градуса — 600. Проверено в UI-kit 0.4.54.

Автоматизация

- `tests/ui/test_storybook_rotation_angle.py::test_angle_story_matches_design[chromium-default-rgba(0, 0, 0, 0)]`
- `tests/ui/test_storybook_rotation_angle.py::test_angle_story_matches_design[chromium-hover-rgba(26, 26, 27, 0.04)]`
- `tests/ui/test_storybook_rotation_angle.py::test_angle_story_matches_design[chromium-active-rgba(0, 91, 255, 0.07)]`
- `tests/ui/test_storybook_rotation_angle.py::test_angle_story_matches_design[chromium-disabled-rgba(0, 0, 0, 0)]`

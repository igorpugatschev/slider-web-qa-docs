# Изменение ширины повёрнутого текста в редакторе

```yaml
automation_contract: enforced
document_kind: accepted-test-cases
freshness_status: accepted
freshness_provenance: stage 38cb6ebf1548ff0fb30e6ee47858aa08ae667b04; olddev build 01a1f1e8-a2ba-7076-b925-56500de8034a
source: https://tracker.example.internal/workgroups/group/16/tasks/task/view/29000/
last_verified: 2026-11-19
acceptance_gate: пользователь принял задачу после stage-регресса и поручил доставку
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: редактор / текстовый блок / изменение ширины / поворот
```

## Принятый контракт

Первое выделение не смещает текст. При изменении ширины повёрнутого блока боковой
ручкой противоположный опорный угол остаётся на месте относительно слайда.
Отпускание ручки завершает жест. Изменение ширины сохраняется после повторного
открытия, угол поворота остаётся прежним.

Для каждого кейса используется отдельная презентация во владении тестового
аккаунта. Тесты выполняют жесты в UI, сравнивают геометрию DOM с положением
слайда и для проверок сохранения сверяют документ через API и повторное
открытие. Фикстура удаляет созданный документ. Chrome и Яндекс Браузер использовали
изолированные аккаунты и артефакты.

## Проверенные сценарии

Результат stage-регресса: 24/24 в Chrome, 24/24 в Яндекс Браузере, headless.
Обработчик потери фокуса проверен через событие `blur`. Системное переключение
окон вне объёма этого прогона.

### TC-EDITOR-ROTATED-TEXT-ANCHOR-001 — Опорный угол и первый клик

Выбрать текст, затем изменить его ширину каждой боковой ручкой при 0°, 90°, 180°, 270°, 37° и 322°. Текст при первом клике остаётся на месте. Во время жеста ширина меняется последовательно, противоположный угол остаётся на месте относительно слайда.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-0-left]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-0-right]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-90-left]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-90-right]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-180-left]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-180-right]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-270-left]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-270-right]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-37-left]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-37-right]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-322-left]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_resize_stays_anchored[chromium-322-right]`

### TC-EDITOR-ROTATED-TEXT-AUTO-001 — Автоизменение размера текста

Изменить содержимое блока при 90° и 37° с переносом строк. Изменение размеров сохраняет положение опорного угла.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_auto_resize_keeps_anchor[chromium-rotated_deck0]`
- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_auto_resize_keeps_anchor[chromium-rotated_deck1]`

### TC-EDITOR-ROTATED-TEXT-REPEAT-001 — Серия изменений и сохранение

Чередовать увеличение и уменьшение ширины 12 раз. Опорный угол не дрейфует, ширина и угол сохраняются на сервере и при повторном открытии.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_repeated_rotated_resize_persists[chromium-rotated_deck0]`

### TC-EDITOR-ROTATED-TEXT-HISTORY-001 — История изменений

Трижды изменить ширину, выполнить три Undo и три Redo. Геометрия последовательно восстанавливается.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_resize_undo_redo[chromium-rotated_deck0]`

### TC-EDITOR-ROTATED-TEXT-FAST-001 — Быстрое отпускание ручки

Выполнить быстрое перетаскивание и сразу отпустить указатель. Применяется последнее положение, опорный угол остаётся на месте. Порог проверенного отклика составляет 100 мс.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_fast_rotated_drag_commits_last_move[chromium-rotated_deck0]`

### TC-EDITOR-ROTATED-TEXT-MIN-001 — Минимальная ширина

Потянуть ручку за нижнюю границу ширины. Ширина уменьшается, остаётся положительной, опорный угол сохраняется.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_text_minimum_width_keeps_anchor[chromium-rotated_deck0]`

### TC-EDITOR-ROTATED-TEXT-BLUR-001 — Потеря фокуса во время жеста

Во время перетаскивания передать браузерное событие blur. Редактор завершает изменение размера, дальнейшее движение указателя ширину не меняет.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_resize_releases_handle_on_blur_event[chromium-rotated_deck0]`

### TC-EDITOR-ROTATED-TEXT-NEW-001 — Новый текст, панель угла и открытие

Создать текст в редакторе, в боковой панели установить 90° и изменить ширину. Панель сохраняет 90°, серверное состояние и повторное открытие подтверждают ширину и угол.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_new_text_resize_keeps_sidebar_angle_and_saved_geometry[chromium]`

### TC-EDITOR-ROTATED-TEXT-SHAPE-001 — Совместимость с фигурами

Изменить ширину повёрнутой фигуры. Ширина увеличивается при движении ручки наружу.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_shape_still_resizes[chromium-rotated_deck0]`

### TC-EDITOR-ROTATED-TEXT-GROUP-001 — Текст внутри группы

Выбрать группу с повёрнутым текстом и растянуть её правой ручкой. Опорный угол группы сохраняется, текст увеличивает ширину и сохраняет угол поворота.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_grouped_rotated_text_resize_keeps_anchor[chromium-rotated_deck0]`

### TC-EDITOR-ROTATED-TEXT-SMART-001 — Текст в умном повторе

Открыть редактирование повёрнутого текста в умном повторе и изменить ширину. Угол сохраняется, ширина меняется.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_rotated_smart_repeat_text_remains_editable[chromium]`

### TC-EDITOR-ROTATED-TEXT-ALIGN-001 — Привязка и выравнивание

Подвести границу фигуры к границе другой фигуры при изменении ширины. Затем выровнять обе фигуры по нижнему краю. Привязка и выравнивание совпадают с измеренной геометрией.

Автоматизация

- `tests/ui/test_editor_rotated_text_resize.py::test_shape_resize_snap_and_alignment[chromium]`

## Завершение поворота перед изменением ширины

Источник уточнения: [Bitrix 29340](https://tracker.example.internal/workgroups/group/16/tasks/task/view/29340/), смежный регресс и пользовательская приёмка. Ввод `90°` в поле «Угол» завершается нажатием Tab; поворот мышью завершается отпусканием кнопки. В обоих вариантах начинать растягивание, когда боковая ручка доступна для захвата. Положение панели форматирования сверху или снизу не определяет результат. Вариант с полем покрывает [кейс нового текста](#tc-editor-rotated-text-new-001--новый-текст-панель-угла-и-открытие).

### TC-EDITOR-ROTATED-TEXT-RELEASE-001 — Изменение ширины после поворота мышью

**Требование / риск:** после завершённого поворота текст можно растянуть за боковую ручку, не сдвигая противоположную опору и не теряя угол при сохранении. **Слой:** E2E. **Тип:** persistence. **Приоритет:** P1.

**Предусловия и данные:** пользователь с правом редактирования создаёт собственную презентацию из шаблона и добавляет новый текстовый блок через интерфейс.

1. Выделить блок и повернуть за ручку до 90° с зажатым Shift → поле «Угол» показывает 90°.
2. Отпустить кнопку мыши и Shift → поворот завершён, боковая ручка доступна.
3. Потянуть боковую ручку наружу → ширина увеличивается; противоположная опора остаётся на месте (допуск 1 пиксель при сравнении в одном масштабе), угол остаётся 90°.
4. Выйти в список и открыть документ снова → видны та же ширина и угол; сохранённая геометрия подтверждает результат.

**Очистка:** удалить только созданную для этого сценария презентацию.

Автоматизация: `tests/ui/test_editor_rotated_text_resize.py::test_new_text_resize_after_canvas_rotation_and_release[chromium]`.

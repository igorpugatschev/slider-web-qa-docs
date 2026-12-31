# Сохранение оформления и структуры списков

```yaml
document_kind: accepted-test-contract
freshness_status: accepted
freshness_provenance: принятый stage, UI и независимое серверное чтение после сохранения и открытия
owner_role: QA/SDET Test Design Owner
reviewer_role: Product Owner
review_due: NEEDS_OWNER_DECISION
source: требования Wiki, карточка и комментарии Bitrix, runtime olddev, прямая приёмка пользователя
last_verified: 2026-10-15
acceptance_gate: пользовательская приёмка и команда доставки 2026-10-15
test_surface: Editor / текст / маркеры, форматная кисть, история и структура списков
manual_gap: в принятом объёме отсутствует; экспорт и публичный просмотр в этот объём не входили
requirement_history:
  - source_task: "28734"
    version: 1
    expected: соответствие маркера первому символу и сохранение оформления и структуры
```

## Принятый контракт и автоматизация

| Requirement / Test case | Проверка и ожидаемый результат | Автоматизация в slider-autotests/main |
| --- | --- | --- |
| REQ-EDITOR-LIST-MARKER-STYLE-001 / TC-EDITOR-LIST-MARKER-STYLE-001 | Цвет и размер маркера обоих видов списка соответствуют первому символу после переноса оформления; список, цвет и размер сохраняются после открытия. | `tests/ui/test_editor_format_painter.py::test_format_painter_list_marker_matches_first_character[chromium-bullet]`<br>`tests/ui/test_editor_format_painter.py::test_format_painter_list_marker_matches_first_character[chromium-ordered]` |
| REQ-EDITOR-LIST-HISTORY-001 / TC-EDITOR-LIST-HISTORY-001 | Создание списка и перенос оформления отменяются отдельными Undo и возвращаются отдельными Redo; итог сохраняется после открытия. | `tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-history-bullet]`<br>`tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-history-ordered]` |
| REQ-EDITOR-LIST-NESTING-PERSISTENCE-001 / TC-EDITOR-LIST-NESTING-PERSISTENCE-001 | Для основного текста уровни 1, 2 и 3 обоих видов списка сохраняют порядок, цвет и размер маркеров после сохранения и открытия. | `tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-nested-bullet]`<br>`tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-nested-ordered]` |
| REQ-EDITOR-LIST-MIXED-PERSISTENCE-001 / TC-EDITOR-LIST-MIXED-PERSISTENCE-001 | В одном текстовом блоке оба вида списка чередуются с обычным абзацем; порядок, тип пунктов и оформление сохраняются после открытия. | `tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-mixed-bullet]`<br>`tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-mixed-ordered]` |
| REQ-EDITOR-FORMAT-PAINTER-RANGE-PERSISTENCE-001 / TC-EDITOR-FORMAT-PAINTER-RANGE-PERSISTENCE-001 | Кисть переносит жирный и курсив только на выделенное слово назначения, не меняя соседний текст; результат сохраняется после открытия. | `tests/ui/test_editor_format_painter.py::test_editor_format_painter_atomic_marks_scope_to_range_only[chromium]` |

Принятая версия автотестов: [slider-autotests/main, b4278f8722e1762d9e0dfe63cf5fe0f751b97ede](https://gitlab.example.internal/pugachevigor/slider-autotests/-/commit/b4278f8722e1762d9e0dfe63cf5fe0f751b97ede). Техническое описание запуска: slider-autotests/docs/ui/editor-format-painter-test-cases.md. Покрытие остаётся в слое stage_delta; production/release verification этой приёмкой не заявляется.

## Тестовые данные и шаги

Исходный текст имеет цвет #A51C30 и размер 32px, целевой — #FFFFFF и 24px. Для обычных списков оформление переносится сочетаниями клавиш, затем текст преобразуется в маркированный или нумерованный список. Для кисти жирный и курсив из Marked применяются только к слову Target в строке Before Target after.

История: Undo отменяет создание списка; следующий Undo отменяет перенос оформления; два Redo возвращают оформление и список. Данные читаются с сервера после каждого шага.

Вложенность: Root → Child → Leaf соответствуют уровням 1 → 2 → 3 для основного текста. В смешанном блоке First, Second и Third чередуют оба вида списка; Paragraph остаётся обычным абзацем. Проверяются оба начальных вида списка. Цвет и размер каждого маркера сравниваются с первым символом соответствующего пункта.

Каждый случай создаёт собственную одноразовую презентацию через штатную API-фикстуру. Действия выполняются через интерфейс. Полное выделение перед преобразованием проверяется явно. Результат проверяется независимым серверным JSON и видимым состоянием после открытия. Удаляется только собственная презентация; отсутствие среди активных и одно вхождение в корзине подтверждены независимо. Общие пользовательские данные не меняются.

## Проверенные версии и результат

- Frontend: 9a27803d6158a4ba618dd550cb5ff6c1594dc6e1; backend: 1a3d5301874efdc4a1db44b09719d457ffd73a55.
- Сборка: 01a13d66-3a08-741b-a499-487f024bc3ff, код 0, сервис active. Bundle до и после проверки совпал.
- Chrome 155.0.8059.40 и Яндекс Браузер 26.8.3.1016; окно 1440×900.
- Маркеры обоих видов списков и частичный перенос оформления: 6 PASS. История, вложенность и смешанные списки: ещё 12 PASS. Итого 18 итоговых браузерных проверок, девять параметризованных случаев в двух браузерах; результат собран из нескольких целевых прогонов.
- Сохранение и повторное открытие проверены во всех случаях. В успешных сценариях нет 5xx и критичных ошибок консоли. Подтверждённых продуктовых дефектов нет.
- Приёмка: прямое сообщение пользователя 2026-10-15 о принятии и доставке.

## Источники и границы

[Wiki: маркированные списки](https://wiki.example.internal/homepage/slajjder-prezentacii/87bcd77a9897/markirovannye-spiski/): маркер наследует цвет и размер первого символа. Предел трёх уровней основного текста подтверждён MAX_FLAT_LIST_NESTING_DEPTH принятой версии Editor.

Контракт относится к перечисленным действиям и данным. Экспорт, публичный просмотр, изменение начального номера и произвольные комбинации истории этим результатом не подтверждаются. Требования версионированы в [реестре требований](../knowledge/requirements.json), связи с выполненными тестами — в [реестре покрытия](../knowledge/coverage-ledger.json).

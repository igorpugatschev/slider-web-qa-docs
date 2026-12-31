# Сверка44 требований без сценариев

```yaml
freshness_status: current
freshness_provenance: точное чтение requirements/provenance, принятых кейсов, assertions/fixtures и pytest collection
owner_role: QA/SDET — пользователь и агент
reviewer_role: QA/SDET
review_due: 2026-12-03
source: qa-docs baseline37bf216f81aa4519e79a7f446bb6ceaac2fbce64; source-review autotests6969bb29; доставленные tests mainc9d02f754fd73f6a0668107a0e846371388ca0b5; scoped runtime9adb
last_verified: 2026-11-20
acceptance_gate: SCOPED_RUNTIME_REVIEWED для3 требований; общий product verdict не выдаётся
manual_gap: 27 частично покрытых,8 без целевой автоматизации,1 oracle gap; 3 из39 автоматизированы и проверены на9adb
```

## Итог

Обновление 2026-11-20: из исходных39 закрыты три атомарных требования (HTML-first/theme, local File/Blob mapping, server physical read-back): 6 модульных проверок PASS на точных исходниках9adb и3 стендовых PASS на olddev (frontend9adb, backend stage01974fa). Исходные44 теперь: **8 complete,27 partial,8 AUTOMATION_GAP,1 ORACLE_GAP**; открыто36. Ни группировка, ни ALIGN-BOUNDS целиком не закрыты. Сводка анализа ниже описывает исходное состояние 2026-11-19.

Исходная замкнутая выборка:44 current требования без scenario-link в requirements/coverage-ledger на qa-docs@37bf216. Из них38 — атомарные дети10 ранее разделённых требований,6 — отдельно принятый функционал. Норма/версии требований, продуктовые решения, исторические сценарии родителей и findings сохранены.

Восстановлены44 requirement→scenario→case связи. После углублённой сверки39 открытых требований у32 есть подтверждённые точные nodes: **5 покрыты в объёме действующей формулировки,27 частично**. Для12 целевой тест не подтверждён: **11 AUTOMATION_GAP,1 ORACLE_GAP**. Прежний source TESTABILITY_GAP снят: найден metadata/download seam; постоянного теста и runtime evidence пока нет. Частичное покрытие тоже остаётся открытым: всего39 требований этой выборки требуют дальнейшей работы. Среди partial есть известный strict xfail shape-font; export mapping текстовых полей требует уточнения, oracle нумерации подтверждён Вики. Эти состояния не превращаются в PASS.

Все automation_refs собраны текущим pytest collection (3954 nodes), проверены по source assertions/fixtures и их границам. Новый прогон продукта не выполнялся: у новых сценариев execution_status=not_run. Исторические failed/passed родителей не присваиваются детям автоматически. Historical task status/completed и наличие xfail не означают текущего результата.

В coverage-ledger поле coverage_extent=complete|partial|none описывает достаточность source-проверок относительно конкретной версии требования. existing_automation означает наличие проверок подтверждённого confirmed_scope; полное покрытие допускается только при complete и пустом residual_gap. gap_kind, rejected_candidate и automation_action сохраняют основание reuse/extend/new. Ни поле, ни пустой residual_gap не заменяют runtime evidence.

## План по рискам

1. Reuse пяти complete требований: selection invariant, offline local creation, source slide scope, независимость uppercase таблицы/списка и сохранение отрисовки после добавления макета. Повторные тесты для них не писать; accepted scope и ограничения fixture сохраняются.
2. P1 extend: alignment/history, curve/path/line-arrow, shape family (strict xfail), нумерация/Undo/Redo/read-back, текстовые канонические данные/keyboard/link/a11y, library reload, offline error/retry, основная панель перевода. Каждое недостающее условие перечислено ниже; старые ожидания не ослаблять.
3. P1 new/extend без найденного target: group history, curve animation, shape weight, startup3 ветви, AI-comment4 ветви, selected-text AI terminal result. Нужны независимые oracle, own fixtures и cleanup. Transport smoke, ожидание hidden loader и Library error modal не заменяют эти сценарии.
4. Внутренний oracle backlog: file whitespace/Unicode counting и format-specific export mapping. Внешняя Вики → связанные задачи/решения → совместный source Editor+Flask; отсутствие нормы не позволяет принимать любую нормализацию. Actual stored filename доступен через найденный metadata/download seam, требуется собственная upload/tree identity chain и постоянный тест. Agent выполняет расследование, вопрос аналитику не обязательный gate.
5. P2 extend: обратный contain→cover, каждый action quick menu на каждом выбранном и контрольном тексте; new local File/Blob filename mapping. Положительная приёмка узкого сценария не расширяет его automation scope.
6. Закрытие39 открытых требований: сначала проверка правки, затем смежный регресс по QA-вики; white-box → разрешённое UI-исследование → постоянные tests/current evidence. Все12 записей без node имеют конкретный сценарий работы, а не исключение автоматизации.

## Реестр44 требований

Полный expected_behavior и product provenance — в [requirements.json](../knowledge/requirements.json). Исполняемые связи и поля остаточного покрытия — в [coverage-ledger.json](../knowledge/coverage-ledger.json). Исторические решения ACCEPT/SPLIT находятся в [принятом пакете](../knowledge/product-requirement-acceptance.json). Source здесь — тесты на exact SHA, не повторная приёмка продукта.

<a id="req-editor-align-group-candidate-001-align-bounds"></a>
### 1. REQ-EDITOR-ALIGN-GROUP-CANDIDATE-001-ALIGN-BOUNDS

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-ALIGN-GROUP-CANDIDATE-001-ALIGN-BOUNDS` → кейс `TC-EDITOR-ALIGN-GROUP-CANDIDATE-001`.

Норма: Границы выравнивания: Выбрать фигуры и выровнять; MULTI_SELECTED -> ALIGNED. Границы: bottom drift <=1 px; координаты несвязанной фигуры неизменны. Persistence: геометрия сериализуется. Read-back: точные stable IDs и left/top/width/height до/после reload. Undo/retry: одна операция; undo/redo возвращает обе точные geometry states. Cleanup: удалить task-owned объекты и презентацию. Исключено: не доказывает все типы фигур.

Подтверждено: Bottom alignment, stable IDs2500/2501/2599, pre-action anchor и неизменность контрольной фигуры.

Точные tests: `tests/ui/test_editor_selection_font_curve.py::test_bottom_alignment_preserves_unrelated_shape_geometry[chromium-editor_interaction_presentation0]`.

Остаток: Save/get/reload геометрии и exact Undo/Redo одной alignment operation отсутствуют.

Задачи: [27910](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27910/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Две фигуры2500/2501 и контроль2599, разные нижние границы.

Следующая проверка (align/history): Одна bottom-align: сохранить before/after geometry по ID; undo=before, redo=after; save/get/reload=after.

Границы/negative/recovery: Одиночный выбор и same-aligned no-op; контроль2599 неизменён.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-align-group-candidate-001-selection-invariant"></a>
### 2. REQ-EDITOR-ALIGN-GROUP-CANDIDATE-001-SELECTION-INVARIANT

Версия1, рискp1; **complete**; reuse. Подтверждённая связь.

Сценарий `SCN-EDITOR-ALIGN-GROUP-CANDIDATE-001-SELECTION-INVARIANT` → кейс `TC-EDITOR-ALIGN-GROUP-CANDIDATE-001`.

Норма: Инвариант selection: Shift-click добавляет объект; ONE_SELECTED -> MULTI_SELECTED. Границы: left/top всех объектов не меняются. Persistence: не требуется. Read-back: selected stable ID set. Undo/retry: undo/retry не применим. Cleanup: очистить selection. Исключено: не доказывает group geometry.

Подтверждено: Shift-click group2100 + circle2200; три публичные selection frames сопоставлены с точными member IDs; исходная геометрия обоих не меняется; selection очищается.

Точные tests: `tests/ui/test_editor_selection_font_curve.py::test_extending_group_selection_preserves_external_item_geometry[chromium-editor_interaction_presentation0]`.

<a id="req-editor-align-group-candidate-001-group-bounds"></a>
### 3. REQ-EDITOR-ALIGN-GROUP-CANDIDATE-001-GROUP-BOUNDS

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-ALIGN-GROUP-CANDIDATE-001-GROUP-BOUNDS` → кейс `TC-EDITOR-ALIGN-GROUP-CANDIDATE-001`.

Норма: Границы группы: Сгруппировать выбранные объекты; MULTI_SELECTED -> GROUP_CREATED. Границы: bounds включают видимые дочерние объекты и фактическую высоту текста. Persistence: group и children stable IDs сериализуются. Read-back: presentation payload + reload. Undo/retry: undo разгруппирует; redo возвращает тот же child set. Cleanup: удалить группу/детей. Исключено: не задаёт PowerPoint parity.

Подтверждено: Одна созданная группа содержит4101/4102, контроль4103 вне группы.

Точные tests: `tests/ui/test_editor_multi_text_quick_menu.py::test_grouping_merges_selected_texts[chromium]`.

Остаток: Нет bounds по фактической высоте текста, persisted group/child identities, reload и Undo/Redo.

Задачи: [27910](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27910/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Два текста с разной фактической высотой, одна фигура-контроль вне группы.

Следующая проверка (group/bounds): Bounds группы содержат union видимых children с фактической высотой текста; child IDs/payload сохранены после reload; undo/redo возвращают child set.

Границы/negative/recovery: Разные переносы строк/rotation отдельно; не подменять bounds числом children.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-align-group-candidate-001-history-persistence"></a>
### 4. REQ-EDITOR-ALIGN-GROUP-CANDIDATE-001-HISTORY-PERSISTENCE

Версия1; **none**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-ALIGN-GROUP-CANDIDATE-001-HISTORY-PERSISTENCE` → кейс `TC-EDITOR-ALIGN-GROUP-CANDIDATE-001`.

Норма: История geometry: Undo/Redo группировки и выравнивания; GROUP_CREATED -> HISTORY_RESTORED. Границы: без geometry drift сверх принятого допуска. Persistence: после сохранения/reload финальное состояние. Read-back: payload по stable IDs. Undo/retry: exact one undo family and redo family. Cleanup: удалить task-owned presentation. Исключено: не объединяет независимые actions.

Подтверждено: Подходящего assertion exact history family не найдено.

Точные tests: целевой node отсутствует.

Остаток: Нужны обе geometry states, independent undo/redo группировки и alignment, stable-ID read-back/reload.

Задачи: [27910](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27910/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Зафиксированные состояния до группировки, после неё и после alignment.

Следующая проверка (group/align history): Независимые undo/redo группировки и alignment; сравнение обоих точных geometry states; после autosave/reload финальное состояние.

Границы/negative/recovery: Не объединять два пользовательских действия в один ожидаемый undo; проверять контрольный объект.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-curve-resize-candidate-001-handle-classification"></a>
### 5. REQ-EDITOR-CURVE-RESIZE-CANDIDATE-001-HANDLE-CLASSIFICATION

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-CURVE-RESIZE-CANDIDATE-001-HANDLE-CLASSIFICATION` → кейс `TC-EDITOR-CURVE-RESIZE-CANDIDATE-001`.

Норма: Классификация path: Создать curve/line/arrow; SHAPE_CREATED -> HANDLE_CLASSIFIED. Границы: path без Z/z = unclosed; line/arrow отдельно. Persistence: не требуется. Read-back: source-backed type/path + UI handles. Undo/retry: retry не применим. Cleanup: удалить объекты. Исключено: не классифицирует arbitrary SVG.

Подтверждено: Две fixture незамкнутой кривой и восемь видимых handles.

Точные tests: `tests/ui/test_editor_selection_font_curve.py::test_unclosed_curve_has_two_dimensional_resize_and_persists[chromium-editor_interaction_presentation0]`, `tests/ui/test_editor_selection_font_curve.py::test_unclosed_curve_with_one_large_dimension_shows_all_resize_handles[chromium-editor_interaction_presentation0]`.

Остаток: Нет закрытой classification matrix curve/line/arrow и проверки Z/z; PPTX closed-curve test не проверяет UI classification.

Задачи: [27470](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27470/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: path безZ, сZ и сz; line и arrow отдельными fixture.

Следующая проверка (curve/classification): ItemStore.isUnclosedPath использует /z/i; UI classification и число handles сопоставить с type/path, а не внешним сходством.

Границы/negative/recovery: Открытая curve с одной малой стороной; closed path не считать линией. Arbitrary SVG вне принятого scope.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-curve-resize-candidate-001-handle-visibility"></a>
### 6. REQ-EDITOR-CURVE-RESIZE-CANDIDATE-001-HANDLE-VISIBILITY

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-CURVE-RESIZE-CANDIDATE-001-HANDLE-VISIBILITY` → кейс `TC-EDITOR-CURVE-RESIZE-CANDIDATE-001`.

Норма: Handles resize: Выбрать и resize; HANDLE_CLASSIFIED -> RESIZED. Границы: curve: угловые+осевые; line/arrow: две боковые. Persistence: geometry сохраняется. Read-back: stable ID geometry + reload. Undo/retry: undo/redo exact geometry. Cleanup: удалить объекты. Исключено: не принимает touch/mobile.

Подтверждено: Curve угловые/осевые handles и двумерное увеличение, тонкая/длинная геометрия.

Точные tests: `tests/ui/test_editor_selection_font_curve.py::test_unclosed_curve_has_two_dimensional_resize_and_persists[chromium-editor_interaction_presentation0]`, `tests/ui/test_editor_selection_font_curve.py::test_unclosed_curve_with_one_large_dimension_shows_all_resize_handles[chromium-editor_interaction_presentation0]`.

Остаток: Две боковые ручки line/arrow и exact Undo/Redo resize не проверены.

Задачи: [27470](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27470/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Те же curve/line/arrow и две размерные конфигурации.

Следующая проверка (curve/handles/history): Curve восемь угловых/осевых handles, line/arrow две боковые; resize/undo/redo и saved geometry по ID.

Границы/negative/recovery: Не смешивать side-only line с curve; фиксировать доставку pointer action и health.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-curve-resize-candidate-001-geometry-persistence"></a>
### 7. REQ-EDITOR-CURVE-RESIZE-CANDIDATE-001-GEOMETRY-PERSISTENCE

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-CURVE-RESIZE-CANDIDATE-001-GEOMETRY-PERSISTENCE` → кейс `TC-EDITOR-CURVE-RESIZE-CANDIDATE-001`.

Норма: Persistence curve: Сохранить и reload resized curve; RESIZED -> RELOADED_STABLE. Границы: width/height/path непротиворечивы. Persistence: presentation payload. Read-back: payload и hydrated store по stable ID. Undo/retry: bounded save retry; fail terminal. Cleanup: удалить presentation. Исключено: не задаёт PPT parity.

Подтверждено: Stable item2401, persisted left/top/width/height после resize равны read-back после reload, bounded convergence.

Точные tests: `tests/ui/test_editor_selection_font_curve.py::test_unclosed_curve_has_two_dimensional_resize_and_persists[chromium-editor_interaction_presentation0]`.

Остаток: Path не сравнивается как часть непротиворечивой geometry; hydrated path/projection требует extend.

Задачи: [27470](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27470/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Curve2401 с известным path и stable ID.

Следующая проверка (curve/path persistence): После resize сопоставить валидный path/type и settled width/height/position в payload и hydrated DOM после reload.

Границы/negative/recovery: Не требовать произвольной неизменности raw path при преобразовании; канонизировать по source render contract.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-curve-resize-candidate-001-animation-preview"></a>
### 8. REQ-EDITOR-CURVE-RESIZE-CANDIDATE-001-ANIMATION-PREVIEW

Версия1; **none**; new; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-CURVE-RESIZE-CANDIDATE-001-ANIMATION-PREVIEW` → кейс `TC-EDITOR-CURVE-RESIZE-CANDIDATE-001`.

Норма: Animation preview: Добавить animation и preview; RESIZED -> PREVIEW_RENDERED. Границы: без exception; type+geometry сохранены. Persistence: animation+geometry payload. Read-back: preview + reload. Undo/retry: stop preview restores editor. Cleanup: удалить presentation. Исключено: визуальная parity не доказана.

Подтверждено: Проверки анимации выбранной curve после resize не найдены.

Точные tests: целевой node отсутствует.

Остаток: Нужны animation payload, preview/stop, geometry/type после reload.

Задачи: [27470](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27470/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Собственная resized curve с одним доступным эффектом.

Следующая проверка (curve/animation): Animation payload и type/geometry до preview, после stop и reload; preview завершён без exception.

Границы/negative/recovery: Нулевой/один эффект; доступность публичного animation control подтвердить в UI до реализации.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-shape-font-sync-001-family-sync"></a>
### 9. REQ-EDITOR-SHAPE-FONT-SYNC-001-FAMILY-SYNC

Версия1; **partial**; extend; PARTIAL_WITH_KNOWN_DEFECT. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-SHAPE-FONT-SYNC-001-FAMILY-SYNC` → кейс `TC-EDITOR-SHAPE-FONT-002`.

Норма: Синхронизация family: Изменить family; SHAPE_SELECTED -> FAMILY_SYNCED. Границы: sidebar/DOM/payload same normalized family. Persistence: payload+reload. Read-back: three projections by stable ID. Undo/retry: undo/redo family. Cleanup: cleanup owned item. Исключено: weight не включён.

Подтверждено: Изменение family выбранной2301 при неизменной2302, persisted JSON и reload. Strict xfail сохраняется.

Точные tests: `tests/ui/test_editor_selection_font_curve.py::test_font_family_applies_to_shape_text_and_persists[chromium-editor_interaction_presentation0]`.

Остаток: Нет одновременного нормализованного сравнения sidebar/DOM/payload и undo/redo family.

Задачи: [27990](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27990/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Две shape с текстом, selected2301 и control2302; реально доступное альтернативное family.

Следующая проверка (shape/font family): Sidebar/DOM/payload одинаково нормализованы; undo/redo family и reload, контроль не меняется.

Границы/negative/recovery: Сохранить typed strict xfail; сначала current retest, historical confirmed finding не объявлять актуальным FAIL.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-shape-font-sync-001-weight-sync"></a>
### 10. REQ-EDITOR-SHAPE-FONT-SYNC-001-WEIGHT-SYNC

Версия1; **none**; new; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-SHAPE-FONT-SYNC-001-WEIGHT-SYNC` → кейс `TC-EDITOR-SHAPE-FONT-002`.

Норма: Синхронизация weight: Изменить weight; SHAPE_SELECTED -> WEIGHT_SYNCED. Границы: sidebar/DOM/payload same normalized weight. Persistence: payload+reload. Read-back: three projections by stable ID. Undo/retry: undo/redo weight. Cleanup: cleanup owned item. Исключено: family не включена.

Подтверждено: Полного shape-weight/sidebar/DOM/payload сценария не найдено.

Точные tests: целевой node отсутствует.

Остаток: Нужны три проекции выбранной shape, контрольная shape, Undo/Redo и reload.

Задачи: [27990](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27990/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Family с доказанным Bold face и контрольная shape; family без нужного face отдельно.

Следующая проверка (shape/font weight): Weight в sidebar/computed DOM/payload, undo/redo и reload; список доступных faces фиксируется.

Границы/negative/recovery: Сообщение1014592 предлагает вынести часть доработки: не требовать отсутствующий face; scope follow-up task не установлен.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-initial-loader-candidate-001-html-first-theme"></a>
### 11. REQ-EDITOR-INITIAL-LOADER-CANDIDATE-001-HTML-FIRST-THEME

Версия1; **complete**; new (реализовано). Проверено 2026-11-20: собственный ограниченный набор PASS на olddev9adb.

Сценарий `SCN-EDITOR-INITIAL-LOADER-CANDIDATE-001-HTML-FIRST-THEME` → кейс `TC-EDITOR-INITIAL-LOADER-CANDIDATE-001`.

Норма: HTML-first loader: Открыть editor URL; NAVIGATION_START -> LOADER_FIRST_PAINT. Границы: overlay до bundle; theme до first paint. Persistence: не требуется. Read-back: DOM before app mount. Undo/retry: reload bounded. Cleanup: close context. Исключено: не доказывает startup completion.

Подтверждено: Две темы light/dark: фактический entry bundle перехвачен и задержан; до его исполнения проверены initial-loader, фон/color-scheme, ARIA и размеры viewport. Перехват восстановлен. Startup completion этим сценарием не подтверждается.

Точные tests: `tests/ui/test_editor_initial_loader_theme.py::test_initial_loader_precedes_application_bundle[chromium-light]`, `tests/ui/test_editor_initial_loader_theme.py::test_initial_loader_precedes_application_bundle[chromium-dark]`.

Остаток: нет в пределах этой атомарной формулировки; соседние требования сохраняют собственные gaps.

Задачи: [28260](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28260/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Свой editor URL, light/dark; задержать только bundle в управляемом браузере.

Повторный регресс: reuse доставленного набора на следующем подтверждённом candidate; текущий результат относится к frontend9adb и backend stage01974fa.

Границы/negative/recovery: Нельзя доказывать first paint ожиданием hidden loader после boot; проверить восстановление route перехвата.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-initial-loader-candidate-001-startup-settlement"></a>
### 12. REQ-EDITOR-INITIAL-LOADER-CANDIDATE-001-STARTUP-SETTLEMENT

Версия1; **none**; new; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-INITIAL-LOADER-CANDIDATE-001-STARTUP-SETTLEMENT` → кейс `TC-EDITOR-INITIAL-LOADER-CANDIDATE-001`.

Норма: Startup settlement: Дождаться boot; LOADER_VISIBLE -> EDITOR_OR_ERROR_SETTLED. Границы: existing/new/link branches terminal. Persistence: route/session state. Read-back: loader absent + editor/error authority. Undo/retry: no infinite retry. Cleanup: close browser. Исключено: не принимает конкретный latency.

Подтверждено: Нет закрытой матрицы existing/new/link startup terminal состояний.

Точные tests: целевой node отсутствует.

Остаток: Сценарии editor/error terminal authority и отсутствие infinite retry по всем ветвям.

Задачи: [28260](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28260/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Собственные existing/new presentation и link; success/error по отдельным controlled branches.

Следующая проверка (loader/terminal branches): LoadSlidesStore: session settled + slides fetched + boardRef/fit; new и iframe/preview ветви отдельно; editor/error terminal authority.

Границы/negative/recovery: Нет бесконечного retry; id=0 не приравнивать к missing private ID.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-initial-loader-candidate-001-error-a11y-scroll"></a>
### 13. REQ-EDITOR-INITIAL-LOADER-CANDIDATE-001-ERROR-A11Y-SCROLL

Версия1; **none**; new; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-INITIAL-LOADER-CANDIDATE-001-ERROR-A11Y-SCROLL` → кейс `TC-EDITOR-INITIAL-LOADER-CANDIDATE-001`.

Норма: Error/a11y/scroll: Вызвать terminal startup error; LOADER_VISIBLE -> ERROR_ACCESSIBLE. Границы: aria-live/busy and overflow restored. Persistence: не требуется. Read-back: DOM accessibility state. Undo/retry: reload may retry once by user. Cleanup: close context. Исключено: не определяет error copy.

Подтверждено: Нет terminal-startup-error accessibility/scroll сценария.

Точные tests: целевой node отсутствует.

Остаток: aria-live/busy, overflow restored и явный пользовательский retry.

Задачи: [28260](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28260/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Задержанный startup и управляемая ошибка загрузки своей презентации.

Следующая проверка (loader/a11y/scroll): index.html aria-live=polite/aria-busy=true во время загрузки; при terminal ERROR удалён overlay, body.overflow восстановлен, error доступен.

Границы/negative/recovery: Не переносить Library GET_TREE error oracle; retry инициирует пользователь, не скрытый цикл.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-ai-comment-mode-candidate-001-mode-visibility"></a>
### 14. REQ-EDITOR-AI-COMMENT-MODE-CANDIDATE-001-MODE-VISIBILITY

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-AI-COMMENT-MODE-CANDIDATE-001-MODE-VISIBILITY` → кейс `TC-EDITOR-AI-COMMENT-MODE-CANDIDATE-001`.

Норма: Mode visibility: Открыть comment control by mode; MODE_LOADED -> CONTROL_MATRIX_SHOWN. Границы: presentation hidden; template modes visible; no duplicate. Persistence: mode persisted. Read-back: semantic control cardinality. Undo/retry: reload only. Cleanup: remove owned comment. Исключено: не принимает smart behavior.

Подтверждено: Existing template text/image instruction Enter/save/read-back/reload и hidden button/text в regular presentation.

Точные tests: `tests/ui/test_editor_template_ai_instruction.py::test_template_object_ai_instruction_persists[chromium-image]`, `tests/ui/test_editor_template_ai_instruction.py::test_template_object_ai_instruction_persists[chromium-text]`, `tests/ui/test_editor_template_ai_instruction.py::test_object_ai_instruction_is_hidden_in_regular_presentation[chromium]`.

Остаток: New-template и smart/locked cardinality0/1/1/duplicate matrix не покрыты; видимость всех поддерживаемых типов отдельно.

Задачи: [28270](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28270/)=completed; [28388](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28388/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Один text/image, обычная презентация, existing/new template; stable item ID.

Следующая проверка (AI comment/mode matrix): Переиспользовать hidden/persists tests; дополнить cardinality0/1/1, new-template mode и отсутствие duplicate после reload.

Границы/negative/recovery: Не засчитывать visibility обычного text как матрицу smart/locked или всех типов.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-ai-comment-mode-candidate-001-crud-history"></a>
### 15. REQ-EDITOR-AI-COMMENT-MODE-CANDIDATE-001-CRUD-HISTORY

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-AI-COMMENT-MODE-CANDIDATE-001-CRUD-HISTORY` → кейс `TC-EDITOR-AI-COMMENT-MODE-CANDIDATE-001`.

Норма: Comment CRUD/history: Создать/edit/delete comment; CONTROL_VISIBLE -> COMMENT_SETTLED. Границы: one owned comment. Persistence: payload. Read-back: stable ID + reload. Undo/retry: undo/redo exact. Cleanup: delete owned comment. Исключено: AI generation excluded.

Подтверждено: Comment create/Enter/save/get/reload для text/image; newline и2048/2049 boundary.

Точные tests: `tests/ui/test_editor_template_ai_instruction.py::test_template_object_ai_instruction_persists[chromium-image]`, `tests/ui/test_editor_template_ai_instruction.py::test_template_object_ai_instruction_persists[chromium-text]`, `tests/ui/test_editor_template_ai_instruction.py::test_template_object_ai_instruction_newline_and_boundary[chromium]`.

Остаток: Edit/delete и exact undo/redo по stable ID отсутствуют; persistence positive не является всей CRUD/history.

Задачи: [28270](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28270/)=completed; [28388](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28388/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Один comment на own text/image; пустая, одна строка, newline,2048/2049.

Следующая проверка (AI comment/CRUD/history): Existing Enter/save/get/reload и границы2048; добавить edit/delete и exact undo/redo, unaffected control ID.

Границы/negative/recovery: Source saveDraft отвергает whitespace-only; delete через явное действие, а не невалидное пустое сохранение.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-ai-comment-mode-candidate-001-persistence-generation"></a>
### 16. REQ-EDITOR-AI-COMMENT-MODE-CANDIDATE-001-PERSISTENCE-GENERATION

Версия1; **none**; new; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-AI-COMMENT-MODE-CANDIDATE-001-PERSISTENCE-GENERATION` → кейс `TC-EDITOR-AI-COMMENT-MODE-CANDIDATE-001`.

Норма: Persistence/generation: Сохранить и запустить allowed generation; COMMENT_CREATED -> GENERATION_INPUT_BOUND. Границы: comment survives and exact inclusion policy. Persistence: payload+generated artifact. Read-back: source payload/artifact. Undo/retry: cost/retry separately authorized. Cleanup: delete artifact/comment. Исключено: quality not asserted.

Подтверждено: Не найден comment→generation-input тест.

Точные tests: целевой node отсутствует.

Остаток: Persistence comment и exact inclusion policy в разрешённом generation request/artifact.

Задачи: [28270](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28270/)=completed; [28388](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28388/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Own template с уникальным comment marker и control block.

Следующая проверка (AI comment/generation input): formatTemplateAiInstruction/resolveEffectiveAiInstruction: захватить exact request inclusion/omission; source placement не превращается в генерацию.

Границы/negative/recovery: Проверить inheritance ancestor-group instruction и отсутствие утечки постороннего marker; реальные AI-вызовы только с разрешённым budget.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-ai-comment-mode-candidate-001-smart-locked"></a>
### 17. REQ-EDITOR-AI-COMMENT-MODE-CANDIDATE-001-SMART-LOCKED

Версия1; **none**; new; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-AI-COMMENT-MODE-CANDIDATE-001-SMART-LOCKED` → кейс `TC-EDITOR-AI-COMMENT-MODE-CANDIDATE-001`.

Норма: Smart object locked matrix: Открыть smart object modes; SMART_SELECTED -> SMART_CONTROL_MATRIX. Границы: 0/1/1 without duplicate. Persistence: mode persisted. Read-back: cardinality by stable ID. Undo/retry: no retry. Cleanup: remove smart object. Исключено: CRUD semantics excluded.

Подтверждено: Не найден smart locked comment matrix.

Точные tests: целевой node отсутствует.

Остаток: 0/1/1 controls по режимам, отсутствие duplicate, стабильная identity.

Задачи: [28270](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28270/)=completed; [28766](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28766/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Own smart object с nested group; presentation/template/new-template, locked/unlocked попарно.

Следующая проверка (AI comment/smart locked): Считать trigger/card отдельно по stable ID; исходная0/1/1 matrix, no duplicate; разделение smart сохраняет comment/group как supporting oracle28766.

Границы/negative/recovery: Тест separation не проверяет locked visibility: не привязывать его как полное покрытие этого требования.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-slide-numeration-candidate-001-content-scope"></a>
### 18. REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-CONTENT-SCOPE

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-CONTENT-SCOPE` → кейс `TC-EDITOR-SLIDE-NUMERATION-CONTENT-SCOPE-001`.

Норма: Scope нумерации: Включить global/current numbering; SLIDES_READY -> NUMBER_SCOPE_APPLIED. Границы: exact included slide set. Persistence: payload. Read-back: preview/reload. Undo/retry: undo/redo scope. Cleanup: delete owned slides. Исключено: export excluded.

Подтверждено: Scope all/current, exact included slide set и reload; inherited numeration после добавления.

Точные tests: `tests/ui/test_editor_release_candidate_features.py::test_editor_global_numeration_is_saved_immediately[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_new_slide_inherits_global_numeration_and_live_order[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_off_then_current_scope_has_exact_slide_set[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_off_created_slides_receive_full_sequence_in_edit_mode[chromium]`.

Остаток: Undo/Redo именно scope transitions отсутствует; local text undo этого не заменяет.

Задачи: [27788](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27788/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Три своих слайда, OFF/current/all.

Следующая проверка (numeration/scope history): Wiki ФТ.16: undo/redo scope transitions; сравнить exact included slide IDs и persisted settings после reload.

Границы/negative/recovery: Local marker text undo не заменяет scope undo; контроль выключенных слайдов.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-slide-numeration-candidate-001-title-visibility"></a>
### 19. REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-TITLE-VISIBILITY

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-TITLE-VISIBILITY` → кейс `TC-EDITOR-SLIDE-NUMERATION-TITLE-VISIBILITY-001`.

Норма: Title visibility: Применить hide-title rule; NUMBER_SCOPE_APPLIED -> TITLE_RULE_APPLIED. Границы: title classification exact. Persistence: payload. Read-back: preview/reload. Undo/retry: undo/redo. Cleanup: cleanup slides. Исключено: scope excluded.

Подтверждено: Title-rule switch, persisted isEnableTitle и reload; дополнительные preview/link positive paths.

Точные tests: `tests/ui/test_editor_release_candidate_features.py::test_editor_preview_preserves_numeration_sequence[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_public_link_view_preserves_numeration_sequence[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_title_numeration_can_be_enabled_and_disabled_independently[chromium]`.

Остаток: Нет undo/redo title rule и preview/link для обеих title settings; не смешивать разные fixture.

Задачи: [27788](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27788/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Три слайда с title visibility on/off.

Следующая проверка (numeration/title modes): Undo/redo title rule; затем Editor/preview/link для каждого setting, payload/reload; own link cleanup.

Границы/negative/recovery: Первый слайд определяется позицией; не переносить результат с fixture, где title rule другой.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-slide-numeration-candidate-001-structural-order"></a>
### 20. REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-STRUCTURAL-ORDER

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-STRUCTURAL-ORDER` → кейс `TC-EDITOR-SLIDE-NUMERATION-STRUCTURAL-ORDER-001`.

Норма: Structural order: add/delete/move/duplicate; NUMBERED -> ORDER_RENUMBERED. Границы: live decimal order unique. Persistence: payload. Read-back: stable IDs/order after reload. Undo/retry: undo/redo structure. Cleanup: cleanup slides. Исключено: style excluded.

Подтверждено: Add/delete/move/duplicate с identity/order и живыми номерами; reload структурных состояний.

Точные tests: `tests/ui/test_editor_release_candidate_features.py::test_editor_deleting_first_slide_recalculates_global_numeration[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_duplicate_recalculates_canvas_numeration_live[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_moving_last_slide_to_first_recalculates_global_numeration[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_new_slide_inherits_global_numeration_and_live_order[chromium]`.

Остаток: Exact Undo/Redo каждой структурной операции и единая uniqueness matrix отсутствуют.

Задачи: [27788](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27788/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Три слайда с уникальными identities; add/delete/move/duplicate.

Следующая проверка (numeration/structure history): Wiki ФТ.06: после каждой операции exact ordered IDs и unique1..N, затем отдельные undo/redo и reload.

Границы/negative/recovery: Дубликат в промежуточном render не финальный oracle; same-position move не меняет порядок.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-slide-numeration-candidate-001-local-override"></a>
### 21. REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-LOCAL-OVERRIDE

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-LOCAL-OVERRIDE` → кейс `TC-EDITOR-SLIDE-NUMERATION-LOCAL-OVERRIDE-001`.

Норма: Per-slide override: Blank/override selected slide; NUMBERED -> OVERRIDE_APPLIED. Границы: only selected stable ID. Persistence: payload. Read-back: preview/reload. Undo/retry: undo/redo override. Cleanup: cleanup. Исключено: global style excluded.

Подтверждено: Local override, blank и Unicode; persistence/reload, отдельный Undo/Redo text.

Точные tests: `tests/ui/test_editor_release_candidate_features.py::test_editor_empty_numeration_text_persists_after_reload[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_local_numeration_text_undo_redo_and_reload[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_minimal_and_unicode_numeration_text_persist[chromium-A]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_minimal_and_unicode_numeration_text_persist[chromium-\u2116 2 / \xa7 \u2713 \u2014 \u0442\u0435\u0441\u0442]`.

Остаток: Не доказана неизменность всех остальных slide IDs для каждого override и Undo/Redo blank.

Задачи: [27788](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27788/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Global numbering + selected slide2: blank/ASCII/Unicode, остальные slides controls.

Следующая проверка (numeration/local override): По всем slide IDs сравнить untouched controls; undo/redo blank и локального текста, save/get/reload.

Границы/negative/recovery: Пустое локальное значение не заменять восстановленным глобальным номером автоматически.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-slide-numeration-candidate-001-history-persistence"></a>
### 22. REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-HISTORY-PERSISTENCE

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-HISTORY-PERSISTENCE` → кейс `TC-EDITOR-SLIDE-NUMERATION-HISTORY-PERSISTENCE-001`.

Норма: History/persistence: Save undo redo reload; OVERRIDE_APPLIED -> RELOADED_STABLE. Границы: no flicker/drift. Persistence: payload. Read-back: reload exact. Undo/retry: bounded save. Cleanup: cleanup. Исключено: export excluded.

Подтверждено: Local text Undo/Redo/read-back/reload; main-frame navigation invariant.

Точные tests: `tests/ui/test_editor_release_candidate_features.py::test_editor_local_numeration_text_undo_redo_and_reload[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_transitions_do_not_reload_main_frame[chromium]`.

Остаток: Отсутствие frame reload не доказывает отсутствие flicker/geometry drift; нужны отдельные наблюдения.

Задачи: [27788](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27788/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Три numbered slides, override/undo/redo/save/reload.

Следующая проверка (numeration/flicker): Отдельно navigation invariant и render observations: до/после stable geometry, отсутствие лишнего disappearance; snapshot frame sequence в разрешённом UI-исследовании.

Границы/negative/recovery: Один main-frame URL/sentinel не доказывает отсутствие flicker; pixel tolerance не выдумывать.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-slide-numeration-candidate-001-export-parity"></a>
### 23. REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-EXPORT-PARITY

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-EXPORT-PARITY` → кейс `TC-EDITOR-SLIDE-NUMERATION-EXPORT-PARITY-001`.

Норма: Export parity: Export PDF/PNG/PPTX; RELOADED_STABLE -> EXPORT_PRODUCED. Границы: accepted format-specific mapping required. Persistence: artifact. Read-back: artifact inspection. Undo/retry: no retry without authority. Cleanup: delete artifact. Исключено: не является текущей parity acceptance.

Подтверждено: PDF print DOM с номерами и PDF signature; PNG ZIP/count/signature; PPTX XML representation.

Точные tests: `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_export_artifact_contract[chromium-PDF-.pdf]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_export_artifact_contract[chromium-PNG-.zip]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_export_artifact_contract[chromium-PPTX-.pptx]`.

Остаток: Wiki ФТ.17 и критерий6 задают настройки номеров в PDF/PNG/PPTX. Не хватает page-specific content oracle, особенно PNG; signature/ZIP/slidenum не доказывают отображение.

Задачи: [27788](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27788/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Три страницы, на первой номер скрыт; PDF/PNG/PPTX.

Следующая проверка (numeration/artifacts): Wiki ФТ.17 и КП6: первая страница без номера, прочие сохраняют номера; inspect PDF text/raster, PNG content, PPTX representation по страницам.

Границы/negative/recovery: ZIP count/signature и наличие одного slidenum недостаточны; print event не доказывает сохранение PDF пользователем.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-text-model-candidate-001-create-types"></a>
### 24. REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-CREATE-TYPES

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-TEXT-MODEL-CANDIDATE-001-CREATE-TYPES` → кейс `TC-EDITOR-TEXT-MODEL-CANDIDATE-001`.

Норма: Создание типов: Создать title/body/list/legacy-migrated; EDITOR_READY -> TEXT_TYPES_CREATED. Границы: closed type matrix. Persistence: payload. Read-back: stable IDs/schema. Undo/retry: undo create. Cleanup: delete blocks. Исключено: AI/export excluded.

Подтверждено: Матрица current text types/initial edit и legacy placeholders persistence.

Точные tests: `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_create_all_types_and_enter_initial_edit_mode[chromium-bullet-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_create_all_types_and_enter_initial_edit_mode[chromium-main]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_create_all_types_and_enter_initial_edit_mode[chromium-number-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_create_all_types_and_enter_initial_edit_mode[chromium-title]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-array-main-html]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-array-title-plain]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-json-string-main-html]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-json-string-title-plain]`.

Остаток: Нет единой closed matrix current+legacy create с canonical stable-ID/schema и undo create.

Задачи: [контекст Text Blocks](../traceability/requirement-provenance.md)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: title/main/list и legacy-migrated fixture, stable IDs.

Следующая проверка (text/create types): Объединить существующие current/legacy nodes в закрытую type/schema matrix; undo create/read-back и cleanup own blocks.

Границы/negative/recovery: Legacy migration — отдельная ветвь, не произвольный unsupported textType.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-text-model-candidate-001-edit-sync"></a>
### 25. REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-EDIT-SYNC

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-TEXT-MODEL-CANDIDATE-001-EDIT-SYNC` → кейс `TC-EDITOR-TEXT-MODEL-CANDIDATE-001`.

Норма: Edit sync: Редактировать text; TEXT_SELECTED -> TEXT_SYNCED. Границы: DOM/store/payload same normalized doc. Persistence: payload. Read-back: three projections. Undo/retry: undo/redo edit. Cleanup: cleanup. Исключено: format excluded.

Подтверждено: DOM и persisted text, stable identity, reload и IDB recovery.

Точные tests: `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_and_reload_keep_text_content[chromium-bullet-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_and_reload_keep_text_content[chromium-main]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_and_reload_keep_text_content[chromium-number-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_and_reload_keep_text_content[chromium-title]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_pending_local_edit_recovers_and_syncs[chromium]`.

Остаток: Canonical normalized doc в DOM/store/payload и exact undo/redo edit не объединены в одной матрице.

Задачи: [контекст Text Blocks](../traceability/requirement-provenance.md)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Один current и один legacy text, уникальный marker и control block.

Следующая проверка (text/edit sync): Canonical normalized document из DOM/store/payload, exact edit undo/redo, persisted read-back/reload.

Границы/negative/recovery: Transient caret/selection/editor refs не входят в persisted canonical doc; IDB recovery не заменяет equality всех трёх проекций.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-text-model-candidate-001-formatting-history"></a>
### 26. REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-FORMATTING-HISTORY

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-TEXT-MODEL-CANDIDATE-001-FORMATTING-HISTORY` → кейс `TC-EDITOR-TEXT-MODEL-CANDIDATE-001`.

Норма: Formatting/history: Применить format; TEXT_SELECTED -> FORMAT_SETTLED. Границы: exact range/marks. Persistence: payload. Read-back: reload. Undo/retry: independent undo/redo. Cleanup: cleanup. Исключено: lists excluded.

Подтверждено: Выбранный range получает marks, вне диапазона marks отсутствуют, reload; отдельная история text content.

Точные tests: `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_inline_shortcuts_format_only_selection_and_persist[chromium]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_undo_redo_in_edit_mode_restores_text_content[chromium-bullet-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_undo_redo_in_edit_mode_restores_text_content[chromium-main]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_undo_redo_in_edit_mode_restores_text_content[chromium-number-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_undo_redo_in_edit_mode_restores_text_content[chromium-title]`.

Остаток: Undo/Redo format transactions не проверяется тестом text-content history.

Задачи: [контекст Text Blocks](../traceability/requirement-provenance.md)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Выделенный range Marked и контроль Outside с разными marks.

Следующая проверка (text/format history): У каждого format transaction точный диапазон/marks до/после undo/redo, payload/reload; reuse shortcuts/range tests.

Границы/negative/recovery: История набора текста не доказывает историю bold/italic/underline/color.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-text-model-candidate-001-list-keyboard"></a>
### 27. REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-LIST-KEYBOARD

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-TEXT-MODEL-CANDIDATE-001-LIST-KEYBOARD` → кейс `TC-EDITOR-TEXT-MODEL-CANDIDATE-001`.

Норма: List keyboard: Tab/Enter/softbreak/delete; LIST_ACTIVE -> LIST_STATE_SETTLED. Границы: closed keyboard matrix/depth bounds. Persistence: payload. Read-back: DOM+payload. Undo/retry: undo each transaction. Cleanup: cleanup. Исключено: browser shortcuts excluded.

Подтверждено: Tab/L3, Enter/softbreak/backspace transitions и nested persistence.

Точные tests: `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_backspace_at_start_dedents_then_removes_marker[chromium-bullet-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_backspace_at_start_dedents_then_removes_marker[chromium-number-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_enter_on_empty_list_item_exits_or_dedents_list[chromium-bullet-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_enter_on_empty_list_item_exits_or_dedents_list[chromium-number-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_list_tab_indent_is_clamped_at_l3[chromium-number-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_nested_hierarchy_survives_save_and_reload[chromium-bullet-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_nested_hierarchy_survives_save_and_reload[chromium-number-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_soft_break_and_enter_preserve_list_semantics[chromium-bullet-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_soft_break_and_enter_preserve_list_semantics[chromium-number-list]`.

Остаток: Не доказаны canonical DOM/payload и undo каждого keyboard transaction по всей closed matrix.

Задачи: [контекст Text Blocks](../traceability/requirement-provenance.md)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: L1/L2/L3 lists, empty/nonempty item; Tab/ShiftTab/Enter/softbreak/backspace pairwise.

Следующая проверка (text/list keyboard): По каждому допустимому transaction DOM и canonical payload, depth bounds; undo/redo и nested reload.

Границы/negative/recovery: Wiki «Списки» имеет приоритет; не требовать декартово произведение всех сочетаний.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-text-model-candidate-001-links"></a>
### 28. REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-LINKS

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-TEXT-MODEL-CANDIDATE-001-LINKS` → кейс `TC-EDITOR-TEXT-MODEL-CANDIDATE-001`.

Норма: Links: Создать/edit/remove link; TEXT_SELECTED -> LINK_SETTLED. Границы: allowed protocols; unsafe rejected. Persistence: payload. Read-back: DOM+payload/reload. Undo/retry: undo/redo. Cleanup: cleanup. Исключено: network navigation excluded.

Подтверждено: Сохранение hyperlink и reload, remove сохраняет текст, clipboard HTML sanitation.

Точные tests: `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_link_popover_saves_link_for_selected_text[chromium-ftp]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_link_popover_saves_link_for_selected_text[chromium-https]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_link_popover_saves_link_for_selected_text[chromium-mailto]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_link_popover_saves_link_for_selected_text[chromium-tel]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_remove_link_destroys_popover_and_keeps_text[chromium]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_rich_clipboard_html_is_sanitized_and_persists[chromium-active-content]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_rich_clipboard_html_is_sanitized_and_persists[chromium-html-inline-formatting]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_rich_clipboard_html_is_sanitized_and_persists[chromium-word-nbsp-and-mso-markup]`.

Остаток: Unsafe protocol в самом link form, edit/remove persistence и undo/redo links не проверены; clipboard XSS не заменяет protocol matrix.

Задачи: [контекст Text Blocks](../traceability/requirement-provenance.md)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Link form: https, разрешённые схемы по контракту, unsafe javascript/data; отдельный rich clipboard.

Следующая проверка (text/links): Create/edit/remove exact href/range, undo/redo и reload; unsafe input не исполняется и не сохраняется как активная ссылка.

Границы/negative/recovery: Clipboard sanitizer не доказывает безопасность ручного link form; навигацию/инъекции выполнять только в controlled own fixture.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-text-model-candidate-001-persistence-migration"></a>
### 29. REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-PERSISTENCE-MIGRATION

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-TEXT-MODEL-CANDIDATE-001-PERSISTENCE-MIGRATION` → кейс `TC-EDITOR-TEXT-MODEL-CANDIDATE-001`.

Норма: Persistence/migration: Reload legacy/current docs; DOC_SAVED -> DOC_RELOADED. Границы: lossless accepted fields. Persistence: payload. Read-back: before/after canonical doc. Undo/retry: fail terminal. Cleanup: cleanup. Исключено: unknown legacy fields excluded.

Подтверждено: Legacy HTML→document migration, нормализованные marks/text и reload выбранных fixture.

Точные tests: `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-div-wrapper]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-empty-div-br]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-inline-marks]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-internal-br]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-literal-nbsp-text]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-nested-title-div]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-prefix-div]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-trailing-br]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_value_migrates_on_edit_and_save[chromium]`.

Остаток: Полный closed список accepted fields и canonical before/after losslessness не сравниваются.

Задачи: [контекст Text Blocks](../traceability/requirement-provenance.md)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Матрица известных legacy HTML/JSON/doc-string fixtures из существующего package.

Следующая проверка (text/migration fields): До/после сравнивать accepted text/marks/links/list-depth/style fields и identities; canonicalization исключает только неперсистентные refs.

Границы/negative/recovery: Не считать любые неизвестные legacy fields обязательными; потерю принятого поля не маскировать нормализацией.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-text-model-candidate-001-export-ppt"></a>
### 30. REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-EXPORT-PPT

Версия1; **partial**; extend; ORACLE_AND_AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-TEXT-MODEL-CANDIDATE-001-EXPORT-PPT` → кейс `TC-EDITOR-TEXT-MODEL-CANDIDATE-001`.

Норма: Export/PPT: Export text; DOC_RELOADED -> ARTIFACT_READY. Границы: mapping/tolerance separately accepted. Persistence: artifact. Read-back: artifact oracle. Undo/retry: no automatic retry. Cleanup: delete artifact. Исключено: product parity not claimed.

Подтверждено: Artifact roundtrip проверяет links/alignment/margins.

Точные tests: `tests/ui/test_editor_pptx_fidelity.py::test_pptx_linked_text_roundtrip_preserves_links_alignment_and_margins[chromium-full-block]`, `tests/ui/test_editor_pptx_fidelity.py::test_pptx_linked_text_roundtrip_preserves_links_alignment_and_margins[chromium-inline]`.

Остаток: Это часть export matrix; mapping/tolerance исходного atomic requirement отдельно не приняты, полнота text artifact oracle отсутствует.

Задачи: [контекст Text Blocks](../traceability/requirement-provenance.md)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Текст с marks/list/link и известной geometry; выбранный format fixture.

Следующая проверка (text/PPTX artifacts): Reuse artifact roundtrip links/alignment/margins; закрыть mapping обязательных accepted fields по source task/Wiki.

Границы/negative/recovery: Новые visual/font tolerances не приняты: это отдельная точная граница oracle, не запрет проверять уже известные поля.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-text-model-candidate-001-a11y"></a>
### 31. REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-A11Y

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-TEXT-MODEL-CANDIDATE-001-A11Y` → кейс `TC-EDITOR-TEXT-MODEL-CANDIDATE-001`.

Норма: Accessibility: Navigate/edit via semantics; TEXT_READY -> A11Y_OPERABLE. Границы: ARIA/focus/keyboard matrix. Persistence: not required. Read-back: accessibility tree. Undo/retry: reload not required. Cleanup: close context. Исключено: visual contrast separate.

Подтверждено: ARIA controls/pressed/disabled отдельных toolbar и link controls.

Точные tests: `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_link_popover_exposes_accessible_controls[chromium-main]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_toolbar_state_uses_accessible_contracts[chromium-bullet-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_toolbar_state_uses_accessible_contracts[chromium-main]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_toolbar_state_uses_accessible_contracts[chromium-number-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_toolbar_state_uses_accessible_contracts[chromium-title]`.

Остаток: Полная focus/navigation/keyboard matrix и accessibility tree не проверены.

Задачи: [контекст Text Blocks](../traceability/requirement-provenance.md)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Main/title/list, toolbar/link popover, клавиатурная навигация.

Следующая проверка (text/a11y): Explicit focus order, доступные names/roles/pressed/disabled, keyboard operability; accessibility tree по состояниям.

Границы/negative/recovery: Отсутствие роли у одного control и полный focus trap — разные проверки; existing toolbar assertions reuse.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-text-model-candidate-001-ai-actions"></a>
### 32. REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-AI-ACTIONS

Версия1; **none**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-TEXT-MODEL-CANDIDATE-001-AI-ACTIONS` → кейс `TC-EDITOR-TEXT-MODEL-CANDIDATE-001`.

Норма: AI actions: Invoke allowed AI text action; TEXT_SELECTED -> AI_RESULT_SETTLED. Границы: cost budget + typed terminal result required. Persistence: artifact/payload. Read-back: readback exact. Undo/retry: bounded authorized retry. Cleanup: delete artifact. Исключено: quality not inferred.

Подтверждено: Целевого selected-text AI action→typed terminal result→payload/artifact read-back нет.

Точные tests: целевой node отсутствует.

Остаток: Нужны разрешённый budget, input binding, результат и bounded retry/cleanup.

Задачи: [контекст Text Blocks](../traceability/requirement-provenance.md)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Выделенный own text range и неизменяемый контроль; уникальный marker.

Следующая проверка (text/AI action result): Transport smoke только вход; связать typed terminal success/error с selected range, persisted result и allowed undo/retry/cleanup.

Границы/negative/recovery: Настоящий AI расход/повтор требует разрешённого budget; deterministic intercepted response не доказывает model quality.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-library-name-limit-002-file-name-limit"></a>
### 33. REQ-EDITOR-LIBRARY-NAME-LIMIT-002-FILE-NAME-LIMIT

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-LIBRARY-NAME-LIMIT-002-FILE-NAME-LIMIT` → кейс `TC-EDITOR-LIBRARY-FILE-NAME-LIMIT-001`.

Норма: File display name 50/51: Rename file; FILE_READY -> FILE_RENAMED_OR_REJECTED. Границы: ordinary no-edge-whitespace <=50; whitespace/Unicode pending. Persistence: tree/reload. Read-back: stable file id+name. Undo/retry: rollback old name on failure. Cleanup: restore/delete task file. Исключено: trim policy not accepted.

Подтверждено: ASCII49/50 принимаются по stable file ID;51 отклоняется, manifest сохранён, explorer открывается повторно.

Точные tests: `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-name-file-boundaries]`.

Остаток: Полный editor reload и сохранность содержимого после rename не проверены. Нормализация отдельно.

Задачи: [28250](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28250/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Own PNG с ASCII49/50/51 display name, stable file ID и hash содержимого.

Следующая проверка (library/name persistence): Reuse boundaries; reload Editor, GET tree точного ID и download/hash before/after;51 не меняет сохранённое50.

Границы/negative/recovery: Считать display name отдельно от original multipart и physical UUID.ext.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-library-name-limit-002-file-name-normalization"></a>
### 34. REQ-EDITOR-LIBRARY-NAME-LIMIT-002-FILE-NAME-NORMALIZATION

Версия1; **none**; extend; ORACLE_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-LIBRARY-NAME-LIMIT-002-FILE-NAME-NORMALIZATION` → кейс `TC-EDITOR-LIBRARY-FILE-NAME-LIMIT-001`.

Норма: Whitespace/Unicode normalization: Rename using edge whitespace or multi-unit Unicode; FILE_READY -> NORMALIZATION_DECISION_PENDING. Границы: Product must choose trim/preserve and UTF-16/code-point/grapheme counting. Persistence: tree/reload after decision. Read-back: stable file id + exact normalized display name. Undo/retry: rollback old name on rejection. Cleanup: restore/delete task file. Исключено: no normalization rule is accepted by this package.

Подтверждено: Есть characterization с .strip() и логированием stored name; нормативного trim/preserve/Unicode count нет.

Точные tests: целевой node отсутствует.

Остаток: Whitespace strip доказан source. Не определена единая нормативная Unicode единица50 символов и согласование UI/backend; exact boundary/normalization automation отсутствует.

Задачи: [28250](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28250/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Edge ASCII spaces/Unicode whitespace;25/26 emoji;50 code points и composed/decomposed варианты.

Следующая проверка (library/normalization): AS_IMPLEMENTED: UI name.trim().length=UTF16; raw payload → backend strip()/len(code points) → body.name → persisted display name.

Границы/negative/recovery: Whitespace strip подтверждён source; единая продуктовая единица Unicode «символ» не определена. Разделить UI/API расхождение и нормативное решение, не выбирать по удобству теста.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-media-filename-001-local-filename-mapping"></a>
### 35. REQ-EDITOR-MEDIA-FILENAME-001-LOCAL-FILENAME-MAPPING

Версия1; **complete**; new (реализовано). Проверено 2026-11-20: собственный ограниченный набор PASS на olddev9adb.

Сценарий `SCN-EDITOR-MEDIA-FILENAME-001-LOCAL-FILENAME-MAPPING` → кейс `TC-EDITOR-MEDIA-FILENAME-PRESERVATION-001`.

Норма: Local filename mapping: Drop named File or paste unnamed Blob; SOURCE_RECEIVED -> UPLOAD_FILE_BUILT. Границы: named nonblank File.name retained; Blob image.<mime ext>; jpeg jpg/svg+xml svg. Persistence: local file object. Read-back: exact File.name/type. Undo/retry: no retry. Cleanup: discard local task blob. Исключено: server stored filename excluded.

Подтверждено: Шесть модульных примеров фактического createImageFileFromSource: именованный и безымянный File, Blob, jpeg→jpg, svg+xml→svg, пустой MIME; точные name/type/body. SHA исходника задан явно. Перетаскивание и вставка через интерфейс этим модульным набором не подтверждаются.

Точные tests: `tests/unit/test_editor_media_filename_contract.py::test_file_blob_filename_and_content[0-\u041e\u0442\u0447\u0451\u0442.jpg-image/jpeg]`, `tests/unit/test_editor_media_filename_contract.py::test_file_blob_filename_and_content[1-plain.png-image/png]`, `tests/unit/test_editor_media_filename_contract.py::test_file_blob_filename_and_content[2-image.jpg-image/jpeg]`, `tests/unit/test_editor_media_filename_contract.py::test_file_blob_filename_and_content[3-image.svg-image/svg+xml]`, `tests/unit/test_editor_media_filename_contract.py::test_file_blob_filename_and_content[4-image.png-image/png]`, `tests/unit/test_editor_media_filename_contract.py::test_file_blob_filename_and_content[5-image.png-image/png]`.

Остаток: нет в пределах этой атомарной формулировки; соседние требования сохраняют собственные gaps.

Задачи: [28250](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28250/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Named nonblank File, blank-name File и Blob; image/jpeg,image/svg+xml, empty MIME.

Повторный регресс: reuse доставленного набора на следующем подтверждённом candidate; текущий результат относится к frontend9adb и backend stage01974fa.

Границы/negative/recovery: Это локальный unit/component contract; продуктовые unit tests не считаются slider-autotests automation.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-media-filename-001-server-filename-readback"></a>
### 36. REQ-EDITOR-MEDIA-FILENAME-001-SERVER-FILENAME-READBACK

Версия1; **complete**; new (реализовано). Проверено 2026-11-20: собственный ограниченный набор PASS на olddev9adb.

Сценарий `SCN-EDITOR-MEDIA-FILENAME-001-SERVER-FILENAME-READBACK` → кейс `TC-EDITOR-MEDIA-FILENAME-PRESERVATION-001`.

Норма: Server filename preservation: Upload mapped file; UPLOAD_FILE_BUILT -> SERVER_NAME_PENDING. Границы: requires closed API stable ID and actual stored filename. Persistence: server inventory/reload. Read-back: owner-scoped exact filename. Undo/retry: fail terminal. Cleanup: delete by stable id/readback absent. Исключено: UI display name is not oracle.

Подтверждено: Загрузка собственного PNG → тот же ID в дереве библиотеки с авторизацией → metadata/download; физический UUIDv7.png отличается от исходного имени. После переименования изменено только отображаемое имя: href/db_src и байты сохранены; завершение теста удаляет собственный ID и проверяет metadata404.

Точные tests: `tests/test_library_physical_identity.py::test_uploaded_resource_identity_survives_display_rename`.

Остаток: нет в пределах этой атомарной формулировки; соседние требования сохраняют собственные gaps.

Задачи: [28250](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28250/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Own multipart file; returned id_file/src, авторизованное tree с тем же ID.

Повторный регресс: reuse доставленного набора на следующем подтверждённом candidate; текущий результат относится к frontend9adb и backend stage01974fa.

Границы/negative/recovery: Public meta не проверяет owner auth: fixture ownership устанавливать через upload+authenticated tree; исходное имя не обязано равняться UUID.ext.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-offline-media-002-offline-local-creation"></a>
### 37. REQ-EDITOR-OFFLINE-MEDIA-002-OFFLINE-LOCAL-CREATION

Версия1, рискp1; **complete**; reuse. Подтверждённая связь.

Сценарий `SCN-EDITOR-OFFLINE-MEDIA-002-OFFLINE-LOCAL-CREATION` → кейс `TC-EDITOR-OFFLINE-CLIPBOARD-PERSISTENCE-001`.

Норма: Offline local creation: Paste one image while offline; OFFLINE_EDITOR_READY -> LOCAL_MEDIA_CREATED. Границы: exactly one local slide item and durable local blob; no server src claimed. Persistence: local store/blob across offline save boundary. Read-back: stable item identity + local media projection. Undo/retry: no server retry while offline. Cleanup: delete local task item/blob. Исключено: drop bug does not prove clipboard.

Подтверждено: Offline clipboard создаёт ровно один stable image, blob/data projection, IDB convergence; до reconnect upload/save requests не растут; cleanup own fixture.

Точные tests: `tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-clipboard]`.

<a id="req-editor-offline-media-002-offline-reconnect-readback"></a>
### 38. REQ-EDITOR-OFFLINE-MEDIA-002-OFFLINE-RECONNECT-READBACK

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-OFFLINE-MEDIA-002-OFFLINE-RECONNECT-READBACK` → кейс `TC-EDITOR-OFFLINE-CLIPBOARD-PERSISTENCE-001`.

Норма: Reconnect durable upload/readback: Reconnect after offline paste; LOCAL_MEDIA_CREATED -> RELOADED_SERVER_MEDIA. Границы: same stable item receives server src; upload budget comes from merged request invariant. Persistence: presentation payload+reload. Read-back: stable ID/content/server src before-after reload. Undo/retry: upload fail terminal; bounded retry policy required. Cleanup: delete owned media/presentation/readback absent. Исключено: active branch/request count not inferred without ledger.

Подтверждено: После reconnect тот же item получает server src, один успешный upload/нет duplicates, save/get/reload и cleanup absence.

Точные tests: `tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-clipboard]`.

Остаток: Upload failure terminal и bounded retry matrix не покрыты этим positive lifecycle; исторический failed parent не переносится как новый FAIL.

Задачи: [28250](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28250/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Clipboard own image со stable item ID, offline IDB boundary; single upload failure/recovery.

Следующая проверка (offline/reconnect failures): Reuse successful reconnect lifecycle; добавить typed failed upload terminal, bounded retry count и no duplicate successful uploads; save/get/reload.

Границы/negative/recovery: Нельзя объявлять прежний drop FAIL текущим clipboard FAIL; сохранять own-resource cleanup при всех исходах.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-text-ai-language-popover-001"></a>
### 39. REQ-EDITOR-TEXT-AI-LANGUAGE-POPOVER-001

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-TEXT-AI-LANGUAGE-POPOVER-001` → кейс `TC-EDITOR-TEXT-AI-LANGUAGE-POPOVER-001`.

Норма: При открытии выбора языка основная панель редактирования текста остаётся доступной, T* сохраняет активное состояние, а вложенное AI-меню заменяется компактным списком языков. Список привязан к T*, не выходит за viewport, допускает поиск без учёта регистра и после выбора языка закрывается вместе с AI-popover.

Подтверждено: Компактная геометрия/anchor T*, viewport matrix, active button, uppercase query «АНГЛ», закрытие обоих popover.

Точные tests: `tests/ui/test_editor_text_blocks.py::test_editor_text_ai_button_active_state_matches_design[chromium]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_ai_language_picker_is_anchored_and_compact[chromium]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_ai_language_picker_stays_inside_desktop_viewport[chromium-viewport0]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_ai_language_picker_stays_inside_desktop_viewport[chromium-viewport1]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_ai_language_search_and_selection_close_popovers[chromium]`.

Остаток: Нет прямой проверки доступности и работы остальных controls основной панели текста при открытом списке; наличие T* не доказывает доступность всей панели.

Задачи: [27854](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27854/)=completed. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Языковой список открыт на своём тексте; второй контрольный текст.

Следующая проверка (translation/main toolbar): Проверить все основные controls панели на видимость/доступность; разрешённое действие не теряет selection и не закрывает панель неожиданно; T* active.

Границы/negative/recovery: Наличие anchorRect/T* не доказывает доступность соседних controls; viewport и case-insensitive search уже reuse.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-template-image-fit-persistence-001"></a>
### 40. REQ-EDITOR-TEMPLATE-IMAGE-FIT-PERSISTENCE-001

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-TEMPLATE-IMAGE-FIT-PERSISTENCE-001` → кейс `TC-EDITOR-TEMPLATE-IMAGE-FIT-PERSISTENCE-001`.

Норма: В режиме редактирования шаблона изменение параметра вставки изображения («Обычная вставка» = cover, «Вмещение» = contain) сохраняется после выхода из редактора и отображается активным при повторном входе.

Подтверждено: Исходный cover control, смена на contain, persisted contain после выхода и UI после повторного входа.

Точные tests: `tests/ui/test_editor_template_image_fit_persistence.py::test_image_fit_option_is_visible_after_reentering_template[chromium]`, `tests/ui/test_editor_template_image_fit_persistence.py::test_image_fit_option_persists_after_leaving_template[chromium]`.

Остаток: Обратное contain→cover с exit/read-back/re-entry отсутствует; fixture может skip при отсутствии исходного шаблона.

Задачи: [28886](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28886/)=in_progress. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Own template image с known contain; control image неизменён.

Следующая проверка (image fit/reverse persistence): contain→cover через публичный control, выйти, exact fitType read-back и повторный вход; existing cover→contain reuse.

Границы/negative/recovery: Placeholder-fit test проверяет cover лишь до смены на contain: это supporting path, не обратный exit/re-entry сценарий.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-ai-source-slide-scope-001"></a>
### 41. REQ-EDITOR-AI-SOURCE-SLIDE-SCOPE-001

Версия1, рискp2; **complete**; reuse. Подтверждённая связь.

Сценарий `SCN-EDITOR-AI-SOURCE-SLIDE-SCOPE-001` → кейс `TC-EDITOR-AI-SOURCE-SLIDE-SCOPE-001`.

Норма: В генерации по приложенному PPTX запрос «слайд N» отправляет только содержимое слайда N (бинарный файл и прочие слайды не отправляются); «вся презентация» — все слайды; несуществующий номер исходного слайда — понятная ошибка без отправки запроса.

Подтверждено: Изолированный N/все четыре слайда, отсутствие binary ZIP и чужих маркеров, missing N даёт ошибку без generation request; модели подменены для контроля transport scope.

Точные tests: `tests/ui/test_editor_source_slide_scope.py::test_source_slide_scope_all_slides_keeps_full_source[chromium]`, `tests/ui/test_editor_source_slide_scope.py::test_source_slide_scope_isolates_requested_slide[chromium]`, `tests/ui/test_editor_source_slide_scope.py::test_source_slide_scope_missing_slide_reports_error[chromium]`.

<a id="req-editor-table-uppercase-style-001"></a>
### 42. REQ-EDITOR-TABLE-UPPERCASE-STYLE-001

Версия1, рискp2; **complete**; reuse. Подтверждённая связь.

Сценарий `SCN-EDITOR-TABLE-UPPERCASE-STYLE-001` → кейс `TC-EDITOR-TABLE-UPPERCASE-STYLE-001`.

Норма: Параметр регистра стиля «Таблица» не применяется к стилю «Список» и наоборот: каждый стиль сохраняет собственное значение регистра.

Подтверждено: Оба направления независимости: computed transform/текст таблицы и списка, контроль другого стиля и toggle state.

Точные tests: `tests/ui/test_editor_table_uppercase_style.py::test_list_uppercase_does_not_change_table_style[chromium]`, `tests/ui/test_editor_table_uppercase_style.py::test_table_uppercase_does_not_change_list_style[chromium]`.

<a id="req-editor-multi-text-quick-menu-001"></a>
### 43. REQ-EDITOR-MULTI-TEXT-QUICK-MENU-001

Версия1; **partial**; extend; AUTOMATION_GAP. Исследование source завершено, runtime не выполнялся.

Сценарий `SCN-EDITOR-MULTI-TEXT-QUICK-MENU-001` → кейс `TC-EDITOR-MULTI-TEXT-QUICK-MENU-001`.

Норма: При выделении двух и более текстовых объектов быстрое меню содержит Группировку, Выравнивание объектов, размер шрифта, цвет, начертания, выравнивание текста и «...»; каждое действие применяется ко всем выделенным объектам, при разных значениях показывается значение первого выделенного блока; в расширенном меню при 2+ текстовых блоках заголовок — «Текстовые блоки»; при смешанном выборе доступны только общие действия.

Подтверждено: Состав/порядок, первое значение, size всем двум/пяти текстам и контрольному объекту, title, group/mixed/smart, alignment координат.

Точные tests: `tests/ui/test_editor_multi_text_quick_menu.py::test_extended_menu_title_for_multi_text_selection[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_font_size_applies_to_all_selected_texts[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_font_size_applies_to_five_selected_texts[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_grouping_merges_selected_texts[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_mixed_selection_shows_only_common_actions[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_multi_text_quick_menu_contains_required_actions[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_object_alignment_changes_all_selected_coordinates[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_template_mode_multi_text_has_smart_object_action[chromium]`, `tests/ui/test_editor_multi_text_quick_menu.py::test_text_style_and_align_apply_to_all_selected[chromium]`.

Остаток: Bold/text align проверены состоянием menu; цвет не применяется в тесте. Нужны DOM/payload каждого выбранного/контрольного объекта для каждого действия.

Задачи: [28804](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28804/)=pending. Карточка/чат прочитаны; полнота task files указана в coverage-ledger, медиа не переаттестовывались.

Данные: Два и пять texts с разными styles плюс контроль; mixed text+shape отдельно.

Следующая проверка (multi-text/all actions): Каждый size/color/marks/text-align/group/object-align применяется всем выбранным; DOM+payload каждого ID и контроль unchanged; mixed только common actions.

Границы/negative/recovery: Menu aria-checked не заменяет эффект на тексте; Wiki правила2/5 объектов обязательны, pairwise сокращает данные без исключения действий.

Cleanup: Удалить только созданные fixture; проверять отсутствие по собственным ID, при failure сохранять диагностический receipt.

<a id="req-editor-template-layout-text-blocks-001"></a>
### 44. REQ-EDITOR-TEMPLATE-LAYOUT-TEXT-BLOCKS-001

Версия1, рискp2; **complete**; reuse. Подтверждённая связь.

Сценарий `SCN-EDITOR-TEMPLATE-LAYOUT-TEXT-BLOCKS-001` → кейс `TC-EDITOR-TEMPLATE-LAYOUT-TEXT-BLOCKS-001`.

Норма: При добавлении макета слайда в режиме редактирования шаблона текстовые блоки исходного слайда остаются отрисованными, остальные слайды корректно отрисовываются.

Подтверждено: Disposable template edit: добавленный текстовый layout отрисован, возврат на исходный слайд сохраняет seed text.

Точные tests: `tests/ui/test_editor_template_layout_text_blocks.py::test_editor_template_layout_add_keeps_text_blocks_rendered[chromium]`.

## Проверки и воспроизводимость

Команды: `node scripts/check-qa-docs.js --root . --slider-autotests-path /Volumes/SliderCS/slider/slider-autotests`; `node --test scripts/tests/qa-knowledge-ledger.test.js scripts/tests/qa-knowledge-retrieval.test.js scripts/tests/check-qa-docs.test.js scripts/tests/state-machine-catalog.test.js scripts/tests/codemap-parity.test.js`. Инвентаризация исходной выборки: все44 IDs раздела выше уникальны, существуют как current требования и теперь имеют scenario-link; каждый automation_ref обязан присутствовать в collection. Независимые ручные проверки текста source выявили границы, описанные в residual_gap.

## Источники углублённого разбора39

Source baseline QA-docs@37de061ae9c05ce60710c0b605f7c542c9e8d1b7. Editor@38cb6ebf1548ff0fb30e6ee47858aa08ae667b04 и Flask@01974fa8863475fdada9650ae0f49a2e94d83e50 как единое приложение; autotests@6969bb29e25f417c1ae4fc8ed0f48b726664f7da. Это local snapshots, не заявление об установленном candidate.

- [Вики: нумерация](https://wiki.example.internal/homepage/slajjder-prezentacii/brending/avtomaticheskaja-numeracija/): ФТ.06 — структурный пересчёт, ФТ.16 — history, ФТ.17 и КП6 — экспорт. Повторное чтение2026-11-19. Прежняя ссылка на ФТ.04 как пересчёт исправлена: это правило начала номера с1.
- [Вики: быстрое меню](https://wiki.example.internal/homepage/slajjder-prezentacii/obshhie-trebovanija/trebovanija-k-povedeniju-bystrogo-menju/): каждое действие на2/5 объектах, mixed common actions; menu-state не равен изменённым объектам.
- [Вики: списки](https://wiki.example.internal/homepage/slajjder-prezentacii/87bcd77a9897/markirovannye-spiski/): повторно прочитан контракт keyboard/depth; конкретный остаток описан в матрице.
- Editor: `src/store/ItemStore.ts` (isUnclosedPath,updateAiInstruction); `src/lib/AI/templateAiInstructions.ts` (normalizeAiInstruction,resolveEffectiveAiInstruction); `src/components/Items/AiInstructionCommentButton.tsx`; `src/components/Editor/AiInstructionComment/AiInstructionCommentCard.tsx`; `index.html`, `src/installInitialLoader.tsx`, `src/store/LoadSlidesStore.ts`; `src/lib/Images/utils.ts` (createImageFileFromSource); `src/components/Header/HeaderEditorItems/Media/Library/libraryFiles.ts`, `useLibraryExplorer.tsx`; `src/services/api/library.ts`.
- Flask: `schemes/api/library/put.py` (RequestRenameLibraryFile.validate_name), `route/library/route.py` (api_v1_library_file_put,api_v1_library_file_meta_get,api_v1_library_file_download_get,_library_file_meta_payload), `libs/user_library/library.py` (add_file,rename_file), `import_data/functions/include_func.py` (SaveUploadFile). Чтение исходников; Python/JS product-код не запускался.

### Статусы задач и границы выводов

Сверены13 карточек/полные текстовые чаты. 28804=pending и28886=in_progress при существующих stage PASS/приёмке в QA-вики: это workflow status и historical QA evidence, не current FAIL/PASS. Остальные11 карточек completed, включая связанные28388/28766. Часть task files недоступна reader-у; это зафиксировано, полнота медиа/визуальной проверки не заявляется.

27990: сообщение1014592 предлагает вынести часть доработки начертаний в другую задачу; её точный ID не установлен. Не объявлять всё typography требованием «ещё не сделанной задачи» и не закрывать current REQ. Source strict xfail и historical findings сохранены.
28250: сообщения1015046–1015056 различают original filename и имя библиотеки; physical UUID.ext подтверждён source. Ограничение50 относится к display name, не автоматически к multipart filename.

Все39 получили конкретный план assertions/данных/границ/cleanup. Из них27 partial и12 без целевого node остаются работой автоматизации/уточнения, а не непроведённым анализом. Ни один новый тест или product PASS не создан этим разбором. Следующий этап — реализация постоянных проверок после разрешённого UI-исследования на подтверждённом candidate.

### Проверяемая разница нормализации

Уточнение source2026-11-20 (Editor9adb + Flask01974fa): `CardName.commitEditing` сначала выполняет `draft.trim()` и передаёт очищенное имя в `onChange`/renameFile. Backend DTO затем выполняет Python `strip()` и сохраняет `body.name`. Сравнение Python strip от исходного UI draft не описывает весь пользовательский путь. Прямой API и UI проверяются раздельно. Нормативные expected values здесь не меняются.

Для50 ASCII-букв с краями U+FEFF: JS trim оставляет длину50, Python strip —52;
для U+0085 наоборот: JS52, Python50. Для26 emoji JS length=52, Python len=26.
Это проверено отдельно на стандартных строковых операциях без запуска product code.
Данные входят в следующую UI/API boundary matrix. Code unit, code point и grapheme
не считать одной единицей, пока норма «50 символов» не уточнена источником.
UI оптимистично показывает уже JS-trimmed имя; backend сохраняет дополнительно очищенное body.name,
поэтому сравнивать нужно также результат refetch/reload, а не один optimistic state.

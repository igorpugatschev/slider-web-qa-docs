# План устранения пробелов автоматизации

```yaml
freshness_status: current
freshness_provenance: семантическая сверка 219 кейсов, source/collection и статусов связанных задач; продуктовый runtime не выполнялся
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: 2026-12-03
source: slider-autotests@6969bb29e25f417c1ae4fc8ed0f48b726664f7da; история удаления f08bb4aa8935db258d742e49531a794315706271
last_verified: 2026-11-19
acceptance_gate: точные ссылки проверяются исходниками и collection; закрытие пробела требует runtime текущего candidate
manual_gap: 174 открытых записи после полного разбора 219 кейсов; исключения автоматизации не выдавались
```

## Самостоятельный разбор QA

По уточнению пользователя вопросы не передаются внешнему аналитику. Пользователь
и агент ведут QA/SDET сами: Вики → ТЗ/чат связанных и похожих задач → код.
[Реверс-инженеринг всех16 групп](../test-basis/implemented-functional-contracts.md)
устанавливает текущие source-контракты и конкретные оставшиеся QA-действия.
AS_IMPLEMENTED отделён от явной нормы и runtime; старые IDs55 кейсов сохранены.
Три технических кейса предыдущего прохода и23 кейса шестигруппового разбора исправлены по source; TC-DASH-WIZ-002 уточнён без ослабления принятой нормы. Автоматизация всё ещё неполна.

Полная проверка [требований QA-вики](wiki-requirement-coverage.md) охватывает111 записей/100current версий,137 сценариев,72 продуктовые Markdown-страницы и78 переходов. Исходные44 current требования разобраны: у всех восстановлен scenario-link;5 complete,25 partial,12 AUTOMATION_GAP,1 ORACLE_GAP,1 TESTABILITY_GAP. [Построчный разбор](requirements-without-scenarios-reconciliation.md). Наличие node проверено collection3954; полнота semantic oracle и новый runtime PASS не заявляются.

## История сверки с внешней Вики и исходных вопросов

Следующий проход сопоставил 10 oracle gaps и все 45 legacy-контрактов с
35 доступными страницами внешней Вики (все уровни/страницы выдачи) и контекстом
11 связанных задач. Версии, ограничения, подтверждённые поправки и
**16 исходных групп** по 10 областям с детализацией всех 55
исходных строк — в [реестре аналитика](analyst-questions.md).
Legacy API не восстановлены и TC не исключены. Платность экспорта подтверждена; активный PDF путь — printSameTab, исходная история27662/27904 сохранена в source-разборе. 26690 исключена как
источник notification API: это предупреждение о браузере.
Автоматизация по-прежнему имеет 174 открытых записи; нового runtime нет.

## Что установлено

Прежние 2810 диагностик не равны числу сценариев без автоматизации. Гейт
заимствовал ссылки всего документа для табличных кейсов и воспринимал ссылки
на другие кейсы как определения. Исправлены границы разбора: отдельный заголовок
или первый столбец таблицы; двухзначные номера также учитываются. Исправлена
ошибка распознавания framework_tests как tests. Самопроверки framework не
подтверждают поведение приложения.

В документах раскрыты уже указанные точные имена функций в полные pytest nodeids;
пять строк переноса содержимого между макетами связаны с соответствующими узлами
из того же документа. Существование теста и collection не переводят сценарий
в runtime PASS и не расширяют ранее принятый объём.

Шесть API-модулей удалены коммитом f08bb4a: presentation_export,
presentation_sharing, sharing_cross_account, slide_management, analytics,
presentation_duplicate. Их прежние ссылки заменены историческим обозначением
без активного nodeid. Это не переименование: точного преемника с тем же именем
среди текущих тестов нет. Тест presentation/copy не заменяет duplicate: это
разные входы и предусловия. NON-CURRENT контракты требуют актуализации, прежде
чем писать тест на старый endpoint.

## Очередь и критерии закрытия

Открытые строки и подтверждённые связи разделены по статусу. Владелец — QA/SDET Coverage Owner, review — QA Lead.
P1* означает предварительную очередь: в строке нет явного приоритета, его
уточняют по требованиям до реализации. Номера волн не означают разрешение deploy.

1. **Волна 1 — MAPPING_REVIEW завершена (115/115).** Тестовый модуль/историческое
   исполнение упомянуты, но у кейса нет точного узла. Сопоставить действия,
   oracle, параметры и test data с текущим кодом. Критерий: точный собранный
   pytest node и ссылка в строке; при несовпадении перевести в AUTOMATION_GAP.
   Trigger — следующая работа над соответствующим функционалом, до заявления
   полноты покрытия. Отсутствие ссылки само по себе не доказывает отсутствие теста.
2. **Волна 2 — 59/59 разобраны; реализация открытых gaps, сначала P0/P1.** Документ явно сообщает об
   отсутствии/незавершённости автоматизации. Подтвердить актуальность требования,
   выполнить white-box Editor + Flask, исследовать UI, реализовать постоянный
   тест с независимым oracle, негативными/граничными данными и cleanup.
   Trigger — подтверждённый candidate и разрешённое testing соответствующей области.
   Критерий: стабильный node, фактический результат текущего candidate и evidence;
   TESTABILITY_GAP блокирует приёмку без явного решения пользователя.
3. **Волна 3 — 45/45 разобраны; LEGACY_ORACLE_GAP.** Сверить устаревшие API-контракты с
   текущими требованиями и UI/серверными входами. Trigger — context-review
   области export/sharing/slides/analytics/duplicate. Критерий: согласованная
   актуализация oracle, затем точный постоянный тест; неприменимость старого
   сценария оформляется решением по scope с источником. Удалённый тест не
   восстанавливать ради зелёного гейта.

## Открытый реестр

### MAPPING_REVIEW: 0 — все 115 кейсов разобраны

Источник сверки: slider-autotests@931df61fc2384299b2a3cf7a9a3e2cdc503508a8,
pytest collection (3929 nodes), точные actions/assertions/fixtures/params и
принятые кейсы. Все найденные связи проверены по collection. Новый product
runtime, deploy и приёмка этим аудитом не выполнялись. Существование узла
не означает PASS и не снимает strict xfail.

Результат первичной сверки (исторические счётчики):36 MAPPED, 5 AUTOMATED_DEFECT, 27 PARTIAL_GAP,
40 AUTOMATION_GAP, 4 ORACLE_GAP и 3 DEFECT_RETEST_GAP.
41 кейс получил подтверждённую связь, 74 переведены из неопределённого mapping
в явные пробелы с причиной. На первом срезе вместе с прежними 59+45 оставалось 178 открытых
записей; они не превращаются в PASS. Здесь разобрана именно первая очередь
115; последующий разбор всех 59 и 45 и актуальный итог приведены ниже.

#### Уточнение статусов задач

REST-карточки прочитаны 19.11.2026: все четыре имеют task_fields.status=completed.
Это статус карточки, а не результат нового QA-прогона.

| Задача | Более позднее evidence | Следствие для старого FAIL |
| --- | --- | --- |
| [27990](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27990/) | сообщение 1014784, 22.07.2026: пользователь принял задачу после исправления замечаний; закрытие 04.09.2026 | AUTO-097 и июльские findings не доказывают незавершённость задачи; проверить узкий текущий контракт и пересмотреть старый reproducer только после ретеста |
| [27788](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27788/) | сообщение 1029002 «Проверено», 02.09.2026; затем MR !460 и успешная сборка 1029594 от 03.09.2026 | июльская нумерация со strict xfail не является текущим verdict этой задачи; нужен адресный ретест typography/selection/export |
| [28250](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28250/) | сообщение 1022054 от 06.08.2026: проверено, поддерживаемые форматы загружаются; closed 04.09.2026 | это не доказывает отдельно offline persistence/count; старый FAIL сохраняется historical до точного ретеста |
| [27832](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27832/) | сообщения 1021334/1021336 от 05.08.2026: исправлено, в том числе в задаче настроек PDF; closed 04.09.2026 | centering xfail требует сверки после последующих исправлений, а не объявления задачи открытой |

В карточках 27990 и 28250 выгрузка task files помечена incomplete_task_files:
статус и перечисленные сообщения прочитаны, полнота вложений не заявляется.
Карточки не изменялись. Данные о наличии теста, его historical результате и
статусе задачи учитываются независимо. Документы accepted product truth и
исторические findings этим аудитом не переписываются.

#### Действия по классификациям

- MAPPED: поддерживать точную связь; обычный целевой регресс при изменении области.
- AUTOMATED_DEFECT: постоянный тест найден; сохранить воспроизводитель/маркер,
  после разрешённого deploy выполнить адресный ретест и классифицировать PASS,
  прежний дефект, TEST_BUG или устаревший oracle. До этого current verdict UNKNOWN.
- PARTIAL_GAP: доработать только недостающие действия/oracle из последнего столбца;
  найденные supporting nodes в таблице не засчитываются как полное покрытие кейса.
- AUTOMATION_GAP: реализовать новый постоянный сценарий; внешние unit/manual/probes
  и соседние API-тесты не заменяют пользовательский путь.
- ORACLE_GAP: сначала согласовать указанный нормативный результат, затем автоматизировать.
- DEFECT_RETEST_GAP: сначала сверить последнюю приёмку и атомарные требования,
  подготовить управляемую fixture, затем постоянный тест и ретест. Исторический
  FAIL не является доказательством текущего FAIL завершённой карточки.

Владелец всех открытых строк — QA/SDET Coverage Owner; review — QA Lead.
Приоритеты сохранены из исходной очереди. Trigger: следующий context-review
соответствующей области; выполнение требует отдельного разрешённого testing
точного candidate. Критерий закрытия: нужный oracle, собранный постоянный node,
фактический результат и evidence текущего candidate, cleanup собственных данных.

#### Поэлементная сверка 115 кейсов

У подтверждённых строк связь также внесена в исходный кейс. Ссылки в строках
PARTIAL_GAP/ORACLE_GAP являются только проверенными кандидатами, указанными
для дальнейшей доработки; они не снимают красный гейт.

| Кейс и источник | Приоритет | Результат | Проверенный тест / источник | Причина и оставшаяся работа |
| --- | --- | --- | --- | --- |
| [TC-DB-009](../test-cases/test-cases-and-data.md) | P0 | AUTOMATED_DEFECT | `tests/test_db_smoke.py::test_db_admin_has_is_admin_flag` | SQL по ADMIN_EMAIL проверяет is_admin=1; strict typed xfail BUG-014, не доказательство исправления. |
| [TC-EDITOR-FONT-VARIANTS-06](../test-cases/editor-font-variants.md) | P1* | MAPPED | `tests/ui/test_editor_font_variants_regression.py::test_font_border_painter_mode_and_geometry[chromium-single-use]` | Один/два текстовых блока: кисть по рамке, геометрия, Undo/Redo и reopen. |
| [TC-EDITOR-FONT-VARIANTS-07](../test-cases/editor-font-variants.md) | P1* | MAPPED | `tests/ui/test_editor_font_variants_regression.py::test_font_border_painter_mode_and_geometry[chromium-multi-use]` | Один/два текстовых блока: кисть по рамке, геометрия, Undo/Redo и reopen. |
| [TC-EDITOR-BORDER-WIDTH-10](../test-cases/editor-shape-border-persistence.md) | P1* | MAPPED | `tests/ui/test_editor_shape_style_transitions.py::test_no_fill_preserves_configured_border_width[chromium-10]` | Параметр width=10: снять/вернуть/снять заливку, Undo/Redo, persisted width и reopen. |
| [TC-EDITOR-SMART-SEPARATE-001](../test-cases/editor-smart-object-separation.md) | P1* | MAPPED | `tests/ui/test_editor_template_capabilities.py::test_smart_object_separation_preserves_groups_and_content[chromium]` | Один тест явно проверяет сохранность группы/комментария, Undo/Redo и повторный цикл разъединения с reopen. |
| [TC-EDITOR-SMART-SEPARATE-HISTORY-001](../test-cases/editor-smart-object-separation.md) | P1* | MAPPED | `tests/ui/test_editor_template_capabilities.py::test_smart_object_separation_preserves_groups_and_content[chromium]` | Один тест явно проверяет сохранность группы/комментария, Undo/Redo и повторный цикл разъединения с reopen. |
| [TC-EDITOR-SMART-SEPARATE-REPEAT-001](../test-cases/editor-smart-object-separation.md) | P1* | MAPPED | `tests/ui/test_editor_template_capabilities.py::test_smart_object_separation_preserves_groups_and_content[chromium]` | Один тест явно проверяет сохранность группы/комментария, Undo/Redo и повторный цикл разъединения с reopen. |
| [TC-EDITOR-SMART-SEPARATE-DEEP-001](../test-cases/editor-smart-object-separation.md) | P1* | MAPPED | `tests/ui/test_editor_template_capabilities.py::test_smart_object_separation_preserves_deep_group_nesting[chromium]` | Два уровня групп и тексты проверены после разъединения, read-back и reopen. |
| [TC-EDITOR-SVG-HISTORY-001](../test-cases/editor-svg-color-history.md) | P1* | MAPPED | `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-move]` | Точный interleaving action между цветами SVG; три Undo/Redo, decoded SVG color и persisted/reopen oracle. |
| [TC-EDITOR-SVG-HISTORY-002](../test-cases/editor-svg-color-history.md) | P1* | MAPPED | `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-resize]` | Точный interleaving action между цветами SVG; три Undo/Redo, decoded SVG color и persisted/reopen oracle. |
| [TC-EDITOR-SVG-HISTORY-003](../test-cases/editor-svg-color-history.md) | P1* | MAPPED | `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-other-item]` | Точный interleaving action между цветами SVG; три Undo/Redo, decoded SVG color и persisted/reopen oracle. |
| [TC-EDITOR-SVG-HISTORY-004](../test-cases/editor-svg-color-history.md) | P1* | MAPPED | `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-second-svg]` | Точный interleaving action между цветами SVG; три Undo/Redo, decoded SVG color и persisted/reopen oracle. |
| [TC-EDITOR-SVG-HISTORY-005](../test-cases/editor-svg-color-history.md) | P1* | MAPPED | `tests/ui/test_editor_shape_style_transitions.py::test_svg_color_history_preserves_intervening_action[chromium-slide]` | Точный interleaving action между цветами SVG; три Undo/Redo, decoded SVG color и persisted/reopen oracle. |
| [TC-EDITOR-LIBRARY-002](../test-cases/editor-library-files-and-folder-collisions.md) | P1* | MAPPED | `tests/ui/test_editor_library_folders.py::test_library_upload_is_visible_and_svg_rename_survives_reopen[chromium-two-files]` | file_count=2 загружает SVG и проверяет обе записи в UI без переоткрытия. |
| [TC-EDITOR-LIBRARY-003](../test-cases/editor-library-files-and-folder-collisions.md) | P1* | MAPPED | `tests/ui/test_editor_library_folders.py::test_library_folder_collision_requires_explicit_choice_and_preserves_data[chromium-cancel]` | choice=cancel сверяет неизменное дерево и ID до/после отмены. |
| [TC-EDITOR-LIBRARY-004](../test-cases/editor-library-files-and-folder-collisions.md) | P1* | MAPPED | `tests/ui/test_editor_library_folders.py::test_library_folder_collision_requires_explicit_choice_and_preserves_data[chromium-separate]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-collision-next-name]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-collision-next-name-sequence]` | Раздельное имя плюс занятые суффиксы и последовательные коллизии. |
| [TC-EDITOR-LIBRARY-005](../test-cases/editor-library-files-and-folder-collisions.md) | P1* | MAPPED | `tests/ui/test_editor_library_folders.py::test_library_folder_collision_requires_explicit_choice_and_preserves_data[chromium-merge]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-merged-file-content]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-merged-nested-content]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-nested-merge]` | Явный merge: ID, байты, одноимённые вложенные пути и неизменный соседний путь. |
| [TC-EDITOR-LIBRARY-006](../test-cases/editor-library-files-and-folder-collisions.md) | P1* | MAPPED | `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-nested-rename]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-nested-merge]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-nested-deep-merge]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-empty-source]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-empty-target]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-empty-both]` | Отдельные catalog nodes для nested/deep и трёх сочетаний пустых папок. |
| [TC-EDITOR-LIBRARY-007](../test-cases/editor-library-files-and-folder-collisions.md) | P1* | MAPPED | `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-upload-png]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-upload-jpeg]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-upload-mixed]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-rename-png-svg]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-rename-jpeg-svg]` | PNG/JPEG/mixed и rename; content() сверяет байты, вставку и серверный JSON. |
| [TC-EDITOR-LIBRARY-009](../test-cases/editor-library-files-and-folder-collisions.md) | P1* | MAPPED | `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-error-file-rename-server]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-error-folder-rename-server]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-error-merge-server]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-error-rename-disconnected]` | 500 file/folder rename/merge и abort rename; неизменный manifest, восстановление и повтор. |
| [TC-EDITOR-LIBRARY-010](../test-cases/editor-library-files-and-folder-collisions.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-error-lost-response]` | Сервер выполняет upload/merge до обрыва ответа, затем manifest/read-back. Не доказывает исходный multipart или идемпотентность; oracle catalog NEEDS_REVIEW. |
| [TC-EDITOR-LIBRARY-011](../test-cases/editor-library-files-and-folder-collisions.md) | P1* | MAPPED | `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-persistence-page-reload]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-persistence-new-login]` | Отдельные page-reload/new-login проверяют пути, имена, ID, байты и вставку. |
| [TC-EDITOR-GROUP-RESIZE-LINES-AREA-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-area-angles1]`, `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-area-angles3]` | Параметры area/shift и horizontal/vertical/same/mixed; угол рассчитан через scaleX/scaleY, geometry после reload. |
| [TC-EDITOR-GROUP-RESIZE-LINES-SHIFT-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-shift-angles0]`, `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-shift-angles2]` | Параметры area/shift и horizontal/vertical/same/mixed; угол рассчитан через scaleX/scaleY, geometry после reload. |
| [TC-EDITOR-GROUP-RESIZE-LINES-MIXED-ANGLES-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-shift-angles0]`, `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-area-angles1]`, `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-shift-angles2]`, `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-area-angles3]` | Параметры area/shift и horizontal/vertical/same/mixed; угол рассчитан через scaleX/scaleY, geometry после reload. |
| [TC-EDITOR-ERROR-3D-SKETCHFAB-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_error_modal_behavior.py::test_editor_sketchfab_search_network_error_is_visible_to_user[chromium]`, `tests/ui/test_editor_error_modal_behavior.py::test_editor_sketchfab_search_500_is_visible_to_user[chromium]` | Sketchfab network и 500 показывают пользовательский ErrorModal. |
| [TC-EDITOR-ERROR-CONFIRM-CONTROL-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_error_modal_behavior.py::test_editor_oversized_video_error_is_visible_above_media_popover[chromium]` | Oversized video: кнопка видима, не перекрыта, закрывает modal и возвращает media UI. |
| [TC-EDITOR-ERROR-LIBRARY-LAYER-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_error_modal_behavior.py::test_editor_library_get_tree_error_is_visible_above_library_popover[chromium]` | GET_TREE failure при открытом popover: видимый и доступный ErrorModal. |
| [TC-EDITOR-ERROR-RETURN-CONTEXT-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_error_modal_behavior.py::test_editor_oversized_video_error_is_visible_above_media_popover[chromium]`, `tests/ui/test_editor_error_modal_behavior.py::test_editor_error_support_modal_prefills_error_id_and_returns_to_error[chromium]` | Закрытие oversized ErrorModal возвращает media; cancel Support возвращает исходный ErrorModal. |
| [TC-EDITOR-ERROR-SUPPORT-CONTEXT-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATED_DEFECT | `tests/ui/test_editor_error_modal_behavior.py::test_editor_error_support_modal_prefills_error_id_and_returns_to_error[chromium]` | Проверяет error ID в description и отмену; в базе known FAIL. Тест не помечен xfail, новый runtime не выполнялся. |
| [TC-EDITOR-28444-04](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_template_capabilities.py::test_template_image_settings_typography[chromium]` | Точный typography node проверяет параметры панели; полная ручная визуальная сверка не становится автоматизированной. |
| [TC-EDITOR-SHAPE-FONT-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATED_DEFECT | `tests/ui/test_editor_selection_font_curve.py::test_font_family_applies_to_shape_text_and_persists[chromium-editor_interaction_presentation0]` | Семейство по stable shape ID + persisted payload/reopen; strict typed xfail. Group/mixed не входят. Карточка сейчас completed; historical FAIL/xfail не объявляется актуальным дефектом без адресного ретеста. |
| [TC-EDITOR-SLIDE-CUSTOM-SIZE-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_release_candidate_features.py::test_editor_slide_fit_applies_once_to_all_slides[chromium]` | Custom 10x10 cm: точные 756x756 на всех слайдах и сохранение; произвольная матрица размеров не заявляется. |
| [TC-EDITOR-SLIDE-FIT-ASPECT-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_release_candidate_features.py::test_editor_slide_fit_applies_once_to_all_slides[chromium]` | Общий fit всех слайдов с ожидаемой геометрией нескольких объектов. |
| [TC-EDITOR-SLIDE-NO-SCALE-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_release_candidate_features.py::test_editor_slide_no_scale_keeps_item_geometry[chromium]` | Изменяются bounds слайда, геометрия объектов сравнивается с исходной. |
| [TC-EDITOR-SLIDE-SQUARE-CENTERING-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATED_DEFECT | `tests/ui/test_editor_release_candidate_features.py::test_editor_slide_fit_centers_item_with_zero_coordinate[chromium]` | 1920x1080 ->756x756: left=0/top>0; strict typed xfail для top=0. Карточка сейчас completed; historical FAIL/xfail не объявляется актуальным дефектом без адресного ретеста. |
| [TC-EDITOR-SLIDE-NUMERATION-CONTENT-SCOPE-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_release_candidate_features.py::test_editor_global_numeration_is_saved_immediately[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_off_then_current_scope_has_exact_slide_set[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_new_slide_inherits_global_numeration_and_live_order[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_off_created_slides_receive_full_sequence_in_edit_mode[chromium]` | OFF/current/all/new slides проверяются отдельными state/scope nodes, persisted/reload. |
| [TC-EDITOR-SLIDE-NUMERATION-HISTORY-PERSISTENCE-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_release_candidate_features.py::test_editor_local_numeration_text_undo_redo_and_reload[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_transitions_do_not_reload_main_frame[chromium]` | Локальный marker Undo/Redo/reload и запрет main-frame navigation. Соседняя default typography остаётся strict xfail. |
| [TC-EDITOR-SLIDE-NUMERATION-STRUCTURAL-ORDER-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_release_candidate_features.py::test_editor_new_slide_inherits_global_numeration_and_live_order[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_duplicate_recalculates_canvas_numeration_live[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_deleting_first_slide_recalculates_global_numeration[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_moving_last_slide_to_first_recalculates_global_numeration[chromium]` | Добавление, дублирование, удаление и перенос: нумерация сверяется после рендера. |
| [TC-EDITOR-SLIDE-NUMERATION-TITLE-VISIBILITY-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_release_candidate_features.py::test_editor_title_numeration_can_be_enabled_and_disabled_independently[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_preview_preserves_numeration_sequence[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_public_link_view_preserves_numeration_sequence[chromium]` | Title toggle независим; обычный Editor, slideshow и public link проверяют последовательность. |
| [TC-EDITOR-LIBRARY-001](../test-cases/editor-library-files-and-folder-collisions.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_library_folders.py::test_library_upload_is_visible_and_svg_rename_survives_reopen[chromium-one-file]`, `tests/ui/test_editor_library_folders.py::test_library_upload_is_visible_and_svg_rename_survives_reopen[chromium-two-files]` | SVG upload+rename/reopen есть, но тот же переименованный SVG не вставляется и не проверяется через сохранённый presentation. |
| [TC-EDITOR-LIBRARY-008](../test-cases/editor-library-files-and-folder-collisions.md) | P1* | ORACLE_GAP | `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-name-folder-boundaries]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-name-file-boundaries]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-name-folder-path-separators]` | Boundary/path nodes есть; empty/spaces/symbols/trim помечены NEEDS_REVIEW. Требуется решение о нормализации, не массовое засчитывание. |
| [TC-EDIT-GRAD-001](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-002](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-003](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-004](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-005](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-006](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-007](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-008](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-009](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-010](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-011](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-012](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-013](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-014](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-015](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-016](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-EDIT-GRAD-017](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | `tests/ui/test_editor_shape_gradient_stroke_settings.py::test_shape_gradient_and_stroke_settings_lifecycle` | Runtime/manual градиента объекта не является permanent pytest. Соседний shape_gradient_stroke_settings проверяет preview настроек стиля и не покрывает этот контракт объекта. |
| [TC-E2E-001](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет единого исполняемого пользовательского пути с указанными данными и финальным oracle. Отдельные API/UI тесты не заменяют цепочку создания/импорта/шеринга/оплаты/ИИ. |
| [TC-E2E-002](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет единого исполняемого пользовательского пути с указанными данными и финальным oracle. Отдельные API/UI тесты не заменяют цепочку создания/импорта/шеринга/оплаты/ИИ. |
| [TC-E2E-003](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет единого исполняемого пользовательского пути с указанными данными и финальным oracle. Отдельные API/UI тесты не заменяют цепочку создания/импорта/шеринга/оплаты/ИИ. |
| [TC-E2E-004](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет единого исполняемого пользовательского пути с указанными данными и финальным oracle. Отдельные API/UI тесты не заменяют цепочку создания/импорта/шеринга/оплаты/ИИ. |
| [TC-E2E-005](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет единого исполняемого пользовательского пути с указанными данными и финальным oracle. Отдельные API/UI тесты не заменяют цепочку создания/импорта/шеринга/оплаты/ИИ. |
| [TC-EDIT-019](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_bulk_shape_editing.py::test_bulk_fill_color_applies_to_all_selected_shapes[chromium]` | Bulk apply проверяет применение к двум фигурам, но не атомарный Undo/Redo side menu для всех объектов и последовательности свойств. |
| [TC-EDIT-020](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_bulk_shape_editing.py::test_bulk_fill_color_applies_to_all_selected_shapes[chromium]` | Bulk apply проверяет применение к двум фигурам, но не атомарный Undo/Redo side menu для всех объектов и последовательности свойств. |
| [TC-EDIT-021](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_bulk_shape_editing.py::test_bulk_fill_color_applies_to_all_selected_shapes[chromium]` | Bulk apply проверяет применение к двум фигурам, но не атомарный Undo/Redo side menu для всех объектов и последовательности свойств. |
| [TC-EDIT-022](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_bulk_shape_editing.py::test_bulk_fill_color_applies_to_all_selected_shapes[chromium]` | Bulk apply проверяет применение к двум фигурам, но не атомарный Undo/Redo side menu для всех объектов и последовательности свойств. |
| [TC-EDIT-027](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Health API tests не доказывают запрос /health именно Editor и отсутствие netcheck.gif. |
| [TC-EDIT-028](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_editor_error_modal_behavior.py::test_editor_offline_connection_warning_allows_continuing_work[chromium]` | Offline warning/continue проверены, но автоматическая перезагрузка слайдов после reconnect этим тестом не проверяется. |
| [TC-EDIT-029](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | В test_health нет oracle Cache-Control no-cache/no-store; исторический дефект требует адресного ретеста. |
| [TC-EDIT-030](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_web_contract.py::test_desktop_editor_shell_is_visible_actionable_and_stable[chromium]` | Desktop shell видим и actionable, но нет полного пути Dashboard card ->Editor и всего console oracle. |
| [TC-EDIT-031](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет UI oracle modal+ID+action для несуществующей презентации. |
| [TC-EDIT-033](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет fixture повреждённой структуры с рабочей версией и проверки восстановления. |
| [TC-EDIT-034](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Отсутствует проверка немедленного redirect по кнопке Выход без confirm. |
| [TC-EDIT-035](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Failure fallback поддержки не проверяет успешную отправку, кастомную кнопку и callback. |
| [TC-SEC-010](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/test_auth_extended.py::test_auth_check_expired_jwt` | Expired JWT тестируется на dashboard/presentation с fake signature, а кейс требует /api/v1/user; причина 401 может быть подписью, а не exp. |
| [TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_editor_template_capabilities.py::test_template_image_placeholder_fit_mode_persists[chromium]` | Placeholder fit test имеет strict xfail, но не делает загрузку wide image и полный cover/contain/cover цикл с проверкой геометрии. |
| [TC-EDITOR-TEMPLATE-IMAGE-FIT-001](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_editor_template_capabilities.py::test_template_image_fit_mode_migrates_by_save_epoch[chromium-before-label-fix]`, `tests/ui/test_editor_template_capabilities.py::test_template_image_fit_mode_migrates_by_save_epoch[chromium-after-label-fix]`, `tests/ui/test_editor_template_image_fit_persistence.py::test_image_fit_option_is_visible_after_reentering_template[chromium]` | Persist/reenter и synthetic save-epoch есть; реальная AI-генерация из старого шаблона и проверка результата не покрыты. |
| [TC-EDITOR-28444-01](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_stable_contracts.py::test_editor_chart_buttons_css_contract[chromium]` | CSS/XPath chart buttons не проверяет видимую типографику по макету. |
| [TC-EDITOR-28444-02](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | 3D tab locator не проверяет геометрию, warning и controls info popup. |
| [TC-EDITOR-28444-03](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет временной матрицы token icon appearance/loading/reload с visible size. |
| [TC-EDITOR-28444-05](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет проверки resize handles vs floating toolbar при 90/108%. |
| [TC-EDITOR-AI-COMMENT-MODE-CANDIDATE-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Атомарный scope принят пакетом ACCEPT/SPLIT 2026-08-13; препятствие — отсутствие целевой автоматизации, а не ожидание согласования этого scope. Точные ветви и условия — [сверка44](requirements-without-scenarios-reconciliation.md). |
| [TC-EDITOR-ALIGN-GROUP-CANDIDATE-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_selection_font_curve.py::test_bottom_alignment_preserves_unrelated_shape_geometry[chromium-editor_interaction_presentation0]`, `tests/ui/test_editor_selection_font_curve.py::test_extending_group_selection_preserves_external_item_geometry[chromium-editor_interaction_presentation0]` | Есть bottom alignment и расширение selection, нет совмещённой цепочки group+Undo/Redo. |
| [TC-EDITOR-CURVE-RESIZE-CANDIDATE-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_selection_font_curve.py::test_unclosed_curve_has_two_dimensional_resize_and_persists[chromium-editor_interaction_presentation0]`, `tests/ui/test_editor_selection_font_curve.py::test_unclosed_curve_with_one_large_dimension_shows_all_resize_handles[chromium-editor_interaction_presentation0]` | Два unclosed-curve теста, один strict xfail handles; line/classification/animation matrix кандидата не исчерпана. |
| [TC-EDITOR-AUTH-SAVE-REFRESH-001](../test-cases/test-cases-and-data.md) | P1* | DEFECT_RETEST_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Есть подтверждённый historical refresh-loop finding; standalone auth refresh не проверяет истечение токена во время Editor mode=set. Нужна управляемая fixture и проверка отсутствия цикла. |
| [TC-EDITOR-ERROR-DARK-THEME-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет визуального oracle contrast/readability ErrorModal в dark theme. |
| [TC-EDITOR-ERROR-INVALID-UPLOAD-BLOCKED-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_error_modal_behavior.py::test_editor_oversized_video_error_is_visible_above_media_popover[chromium]` | Oversized modal и controls есть; не проверены invalid class и отсутствие upload request. |
| [TC-EDITOR-GROUP-GRADIENT-MENU-READONLY-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет проверки двух различных градиентов, повторного read-only открытия group menu, SVG oracle и reload. |
| [TC-EDITOR-IMAGE-PLACEHOLDER-MODE-CANDIDATE-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_template_capabilities.py::test_template_image_placeholder_fit_mode_persists[chromium]` | Synthetic template fit strict xfail не покрывает presentation/template/generation/a11y matrix. |
| [TC-EDITOR-INITIAL-LOADER-CANDIDATE-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_initial_loader_theme.py::test_initial_loader_precedes_application_bundle[chromium-light]`, `tests/ui/test_editor_initial_loader_theme.py::test_initial_loader_precedes_application_bundle[chromium-dark]` —2PASS9adb; остальные startup-ветви остаются открыты | Атомарный scope принят пакетом ACCEPT/SPLIT 2026-08-13; препятствие — отсутствие целевой автоматизации, а не ожидание согласования этого scope. Точные ветви и условия — [сверка44](requirements-without-scenarios-reconciliation.md). |
| [TC-EDITOR-LIBRARY-FILE-NAME-LIMIT-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-name-file-boundaries]` | Catalog проверяет 49/50/51 по stable file ID, отказ сохраняет manifest. |
| [TC-EDITOR-LIBRARY-FOLDER-NAME-LIMIT-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-name-folder-boundaries]` | 49/50/51 и сохранённое дерево проверяются, но нет счётчика запросов при 51; before-request oracle не доказан. |
| [TC-EDITOR-MEDIA-FILENAME-PRESERVATION-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/unit/test_editor_media_filename_contract.py` (точные6 параметризованных узлов — в coverage-ledger) (6) и `tests/test_library_physical_identity.py::test_uploaded_resource_identity_survives_display_rename` (1) —PASS9adb; UI drop/paste не подтверждаются unit-набором | Локальное сопоставление имени и физическая идентичность файла автоматизированы; пользовательские перетаскивание/вставка остаются отдельными сценариями. |
| [TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATED_DEFECT | `tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-drop]` | Local IDB ->server src ->owned save response ->payload ->reload проверены. Historical known failure сохраняется; нового runtime нет. Карточка сейчас completed; historical FAIL/xfail не объявляется актуальным дефектом без адресного ретеста. |
| [TC-EDITOR-OFFLINE-CLIPBOARD-PERSISTENCE-001](../test-cases/test-cases-and-data.md) | P1* | MAPPED | `tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-clipboard]` | Local IDB ->server src ->owned save response ->payload ->reload проверены. Historical known failure сохраняется; нового runtime нет. |
| [TC-EDITOR-OFFLINE-UPLOAD-COUNT-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-drop]`, `tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-clipboard]` | Ledger доказывает один successful upload, но не исключает лишние failed/retry attempts после reconnect. Parent requirement merged/split; уточнить границы. |
| [TC-EDITOR-SHAPE-FONT-002](../test-cases/test-cases-and-data.md) | P1* | DEFECT_RETEST_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Superseded parent разделён на FAMILY-SYNC и WEIGHT-SYNC; persistence strict xfail не покрывает initial sidebar hydration обоих. Historical confirmed bug 27990, AUTO-097. Карточка сейчас completed; historical FAIL/xfail не объявляется актуальным дефектом без адресного ретеста. |
| [TC-EDITOR-SHAPE-FONT-003](../test-cases/test-cases-and-data.md) | P1* | DEFECT_RETEST_GAP | `tests/ui/test_editor_bulk_shape_editing.py::test_bulk_font_family_and_weight_apply_to_all_selected_shapes[chromium]` | Bulk family/weight apply не проверяет панель после группового … и атомарный Undo/Redo; historical group-panel finding, AUTO-097. Карточка сейчас completed; historical FAIL/xfail не объявляется актуальным дефектом без адресного ретеста. |
| [TC-EDITOR-SLIDE-DEPENDENT-FEATURES-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет общей post-resize матрицы guides/zoom/templates/copy-paste/history/AI. |
| [TC-EDITOR-SLIDE-EXPORT-CROP-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Artifact-format tests не проверяют crop PDF/PNG/cover. |
| [TC-EDITOR-SLIDE-LEGACY-CM-MIGRATION-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Ссылка на product unit evidence не является постоянным pytest покрытием legacy px->cm round-trip. |
| [TC-EDITOR-SLIDE-PPTX-LAYOUT-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Наличие PPTX zip/slides не доказывает визуальный layout в выбранном размере. |
| [TC-EDITOR-SLIDE-PREVIEW-ASPECT-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Preview numeration не проверяет ratios thumbnails/list для нестандартных размеров. |
| [TC-EDITOR-SLIDE-NUMERATION-CANDIDATE-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_release_candidate_features.py::test_editor_default_numeration_typography_matches_requirement[chromium]` | Aggregate scope не закрывается 23 UI-инстансами: font10 strict xfail, template/import/browser и oracle gaps требуют отдельной матрицы. Parent заменён атомарными требованиями. |
| [TC-EDITOR-SLIDE-NUMERATION-EXPORT-PARITY-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_export_artifact_contract[chromium-PDF-.pdf]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_export_artifact_contract[chromium-PNG-.zip]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_export_artifact_contract[chromium-PPTX-.pptx]` | PDF print DOM и PPTX slidenum проверяются; PNG проверяет только ZIP/signature, не representation номера. Converter regression не заменяет PNG pixel oracle. |
| [TC-EDITOR-SLIDE-NUMERATION-LOCAL-OVERRIDE-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_release_candidate_features.py::test_editor_empty_numeration_text_persists_after_reload[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_minimal_and_unicode_numeration_text_persist[chromium-A]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_minimal_and_unicode_numeration_text_persist[chromium-\u2116 2 / \xa7 \u2713 \u2014 \u0442\u0435\u0441\u0442]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_text_wraps_grows_and_persists[chromium]` | Empty/Unicode/long text и tooltip nodes есть; полный geometry/position scope требует product решения, указанного в самом кейсе. |
| [TC-EDITOR-TEXT-MODEL-CANDIDATE-001](../test-cases/test-cases-and-data.md) | P1* | PARTIAL_GAP | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_and_reload_keep_text_content[chromium-title]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_and_reload_keep_text_content[chromium-main]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_and_reload_keep_text_content[chromium-bullet-list]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_and_reload_keep_text_content[chromium-number-list]` | Text Blocks содержит edit/history/list/link/ARIA/export nodes, но нет поэлементного принятого соответствия всей JSON Doc модели; нельзя засчитать модуль целиком. |
| [TC-TEMPLATE-CREATE-NEW-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Template toolbar locator/API/template fixture не выполняют полный UI lifecycle Dashboard ->template identity ->reload ->Dashboard. Нужен отдельный owned template flow. |
| [TC-TEMPLATE-SAVE-AS-RELOAD-001](../test-cases/test-cases-and-data.md) | P1* | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Template toolbar locator/API/template fixture не выполняют полный UI lifecycle Dashboard ->template identity ->reload ->Dashboard. Нужен отдельный owned template flow. |
| [TC-EXP-012](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Нет UI absence gate в доказанном FREE_NO_TEAM; direct export API намеренно отвергнут и не заменяет сценарий. |
| [TC-FONT-002](../test-cases/test-cases-and-data.md) | P2 | PARTIAL_GAP | `tests/ui/test_editor_custom_fonts.py::test_custom_font_upload_apply_and_persist[chromium]` | UI upload/custom-font tests используют другой вход; нет точного POST /api/v1/fonts с данным TTF/OTF, expected200 и независимым read-back. |
| [TC-FONT-003](../test-cases/test-cases-and-data.md) | P2 | PARTIAL_GAP | `tests/ui/test_editor_custom_fonts.py::test_custom_font_upload_apply_and_persist[chromium]` | UI upload/custom-font tests используют другой вход; нет точного POST /api/v1/fonts с данным TTF/OTF, expected200 и независимым read-back. |
| [TC-EDITOR-INTERNAL-LLM-LOGS-VISIBILITY-001](../test-cases/test-cases-and-data.md) | P3 | ORACLE_GAP | Полного pytest node нет; просмотрены текущие tests/UI, test-basis и case oracle | Конфигурационный internal contract: отсутствие панели может быть допустимо. Нужна матрица build configurations; публичный UI smoke этого не доказывает. |

### Аудит оставшихся 104 кейсов: завершён разбор, покрытие остаётся неполным

Срез: `slider-autotests@6969bb29e25f417c1ae4fc8ed0f48b726664f7da`,
3954 pytest nodes (`framework_tests tests --collect-only -q`). QA-база до
правки: `0e54ebf16c6be34ff4fc7ee58b50c8422cd56d8f`. Для каждого из 59+45
прочитаны шаги/oracle, кандидаты тестов, требования test-basis, knowledge и
применимые переходы каталога диаграмм. Разбор не означает runtime PASS.

После самостоятельной source-сверки трёх технических контрактов из 59 прежних пробелов: **21 AUTOMATION_GAP, 1 DEFECT_RETEST_GAP, 4 MAPPED, 7 ORACLE_GAP, 26 PARTIAL_GAP**. Четыре MAPPED получили точные
ссылки в исходных кейсах; остальные 55 остаются открытыми. Все 45 legacy
кейсов классифицированы как LEGACY_ORACLE_GAP: не подтверждён актуальный
контракт старого входа. Итого из исходных 219: 45 связаны с существующими
тестами, 174 открыты (74 предыдущих + 55 + 45). Сценарии не удалены,
исключения пользователя не созданы; структурный gate ожидаемо красный.

#### Требования, исходники и ограничения

Внешняя Wiki аналитика имеет приоритет. На первом source-аудите требования из неё не получались;
последующая сверка вынесена в реестр аналитика; отсутствие страницы не означает отмену
функции. Противоречия старого кейса и реализации остаются ORACLE_GAP до
versioned решения аналитика/владельца. `test-basis/editor-baseline-renewal.md`
разделяет accepted design и product verdict; collection не усиливает oracle.

Editor и Flask рассмотрены как единое приложение с двумя source snapshots:
`slider-web-editor@38cb6ebf1548ff0fb30e6ee47858aa08ae667b04` и
`flask-slider-webeditor@01974fa8863475fdada9650ae0f49a2e94d83e50`.
Это локальные исходники, не доказательство версии стенда. Graphify актуален
для тестов, product extraction PARTIAL; для notification получен NO_MATCH,
использовано точное чтение `route/api/dashboard/route.py`, `route/api/route.py`,
route scope и tests. Граф QA-базы: refresh-failed (размер source-index JSON),
поэтому использован scoped read документов. Source не заменяет требования.

Commit удаления `slider-autotests@f08bb4a` подтверждает вывод исторических
модулей, а не факт, что функциональность никогда не нужна. Из manifest и сгенерированного каталога диаграмм удалены шесть ссылок на
удалённые duplicate tests. TR-DASHBOARD-PRESENTATION-006 и
TR-EDITOR-PRESENTATION-PERSISTENCE-003 переведены из AUTOMATED в
needs-refresh / TESTABILITY_GAP, поскольку живых nodes у них не осталось.
**GAP-LEGACY-DUPLICATE-AUTOMATION-001** связывает эти переходы с данным
планом. Это исправление automation metadata, а не смена product oracle:
старый endpoint в PUML остаётся NON-CURRENT до решения. Владелец QA/SDET
совместно с аналитиком:
при актуализации duplicate-контракта обновить manifest/PUML и сгенерировать
catalog, затем повторно связать переходы с реально исполняемыми тестами.

#### Проверенные статусы задач (Bitrix, 19.11.2026)

| Задача | Карточка и сообщения | Что это означает для реестра |
| --- | --- | --- |
| [26922](https://tracker.example.internal/workgroups/group/16/tasks/task/view/26922/) | completed; 972864, 10.04.2026: «Проверил, ошибок нет»; связанная 26690 в 971510 | TC-EDIT-023..026 не объявляют задачу незавершённой. Таблицы/groups/crop остаются пробелами смежного регресса; white-screen finding требует нового воспроизводимого render-crash и ретеста |
| [26690](https://tracker.example.internal/workgroups/group/16/tasks/task/view/26690/) | completed; 981016, 24.04: возврат Firefox; 982582, 29.04: исправленные ветки; 986104, 07.05: mr-t_26690_fix | Старый возврат не равен текущему FAIL. Это браузерное предупреждение, не notification API и не React fallback; связь с этими требованиями исключена. Completed не закрывает их автоматизацию |
| [28728](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28728/) | completed; 1039072, 01.10: стадия «Проверено»; 1038762: зависимость обычной генерации от перехода Deepseek; 1038986: на полном прогоне не воспроизводится, предполагается обрыв | TC-DASH-WIZ-001: реализация chart oracle есть, но fixture/cleanup/полнота и свежий runtime не доказаны; TC-DASH-WIZ-002: уточнить режим/провайдер и oracle композиции. Не выдавать общий FAIL задачи или автоматический PASS |

Чат прочитан полностью; у 28728 task files incomplete_task_files, полнота
вложений не заявляется. Для остальных 98 кейсов (53 без этих двух прямых
task provenance + 45 legacy) точная задача-источник в кейсе не задана.
Статус **TASK_NOT_LINKED**, а не «задача открыта/завершена»: не назначать
похожую задачу по имени. На context-review владелец восстанавливает provenance
из внешней Wiki/принятого решения до смены oracle. 26690 — контекст предупреждения браузера,
не источник notification API или React fallback.

#### Порядок устранения

Владелец всех открытых строк — QA/SDET Coverage Owner; review — QA Lead.
Рабочие source/legacy вопросы расследует QA-исполнитель самостоятельно. Явная
продуктовая норма при конфликте не переписывается молча по коду. Приоритет указан в каждой строке, P0 раньше P1/P2.

1. ORACLE_GAP / LEGACY_ORACLE_GAP: восстановить требования и task provenance,
   согласовать versioned вход/данные/исходы. Trigger — context-review области,
   до реализации тестов. Сначала duplicate и Free export/notification, затем
   sharing/slides/analytics. Удаление TC возможно только с явным решением о scope.
2. PARTIAL_GAP: **extend** перечисленные тесты; сохранить исходные assertions,
   добавить недостающий UI шаг/read-back/artifact и cleanup. Для wizard — также
   стабильную template fixture, запрет лишних значений и terminal cleanup.
3. AUTOMATION_GAP: **new** только при отсутствии подходящего сценария;
   использовать существующие fixtures/helpers. Сначала P0 payments с sandbox,
   затем admin/destructive и остальные P1/P2. Нужны разрешённые данные и очистка.
4. DEFECT_RETEST_GAP: воспроизвести старый симптом на точном candidate;
   определить PRODUCT_BUG / TEST_BUG / FIXED / BLOCKED. Нужен постоянный
   regression node; testability blocker не переводится в manual-only исключение.

Для каждого исполнения: white-box Editor+Flask → исследование UI → постоянные
автотесты и verdict; сначала правка, затем смежный регресс по qa-docs. Перед
авторством записать reuse/extend/new; ожидания менять только с источником решения.
Закрытие строки: точный собранный node, полный oracle, текущий runtime, cleanup
и согласованный QA review. Новый deploy/runtime данным планом не запускается.

### Прежние 59 AUTOMATION_GAP: построчная сверка

| Кейс / источник | Приоритет | Классификация | Тесты для reuse/extend (сами по себе не полное покрытие) | Основание и следующее действие |
| --- | --- | --- | --- | --- |
| [TC-DASHUI-002](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_smoke.py` | extend: navigation smoke открывает URL и проверяет меню/body; нет кликов по пяти разделам и проверки соответствующего содержимого. |
| [TC-DASHUI-003](../test-cases/test-cases-and-data.md) | P0 | MAPPED | `tests/ui/test_dashboard_template_presentation_creation.py::test_dashboard_template_presentation_opens_editor[chromium]` | reuse: выбор готового шаблона через UI, переход edit_pres с ID и видимый редактор. Название CTA отличается от общего описания; контракт открытия совпадает, персистирование черновика не требуется. |
| [TC-DASHUI-006](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_dashboard_team_presentation_delete_permission.py`, `tests/test_presentations_api.py` | extend: denial для чужой team-карточки и API lifecycle не проверяют успешное удаление своей карточки через меню с появлением в корзине. |
| [TC-DASHUI-008](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_pptx_import_extended.py` | extend: UI импорт нативного PPTX и текст после reload есть; нет oracle видимого прогресса и появления новой карточки в списке. Прямая ссылка в редактор недостаточна. |
| [TC-EDIT-002](../test-cases/test-cases-and-data.md) | P0 | MAPPED | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_create_all_types_and_enter_initial_edit_mode[chromium-main]` | reuse: main TextBox создаётся публичным UI, вводится различимый текст, проверяются textType и видимое содержимое. Строка fixture эквивалентна «Привет мир». |
| [TC-EDIT-004](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_content_creation.py` | extend: upload smoke проверяет закрытие popover и здоровье Editor; нет проверки изображения на слайде, перемещения и масштабирования. |
| [TC-EDIT-009](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_history_regression.py`, `tests/ui/test_editor_text_blocks.py` | extend: exact identity creation Undo/Redo есть через toolbar; ControlOrMeta+Z/Y проверяет изменение текста, а не удаление/восстановление созданного объекта. Добавить именно keyboard creation round-trip. |
| [TC-EDIT-010](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_text_blocks.py` | extend: blur/save/reload текста и отдельный Ctrl+S pasted URL есть; нет единого сценария создания текста → Ctrl+S → reload; autosave в заголовке требует отдельного trigger/oracle. |
| [TC-EDIT-011](../test-cases/test-cases-and-data.md) | P0 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-EDIT-012](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_release_candidate_features.py` | extend: context delete первого слайда с exact persisted IDs/order и reload есть; тестовые данные кейса требуют удаления последнего. Добавить последний слайд, сохранив существующий тест. |
| [TC-EDIT-016](../test-cases/test-cases-and-data.md) | P0 | ORACLE_GAP | `tests/ui/test_editor_pdf_export_settings.py` | Платность подтверждена 27904/999952 и 26316/941038. Остаётся output flow: 27662 требует отсутствие дополнительных шагов, поздняя QA-база описывает print/save. Free export guard не покрыт тестом настроек; см. RQ-ORACLE-002. |
| [TC-EDIT-017](../test-cases/test-cases-and-data.md) | P0 | PARTIAL_GAP | `tests/ui/test_editor_generation_mvp.py` | extend: Editor generation с сохранением результата есть; нет соответствия всей цепочке AI → предложенный заголовок → слайды о маркетинге и независимой семантической оценки промпта. |
| [TC-LAND-004](../test-cases/test-cases-and-data.md) | P0 | ORACLE_GAP | `tests/ui/test_public_smoke.py` | Установить актуальные названия/число тарифов и периоды по прайсу и render path. Smoke /plans проверяет лишь страницу/body; не подтверждает Free/Pro/Business и смену цен. |
| [TC-NOTIF-004](../test-cases/test-cases-and-data.md) | P0 | MAPPED | `tests/test_notifications.py::test_notifications_unauthorized` | reuse: точный GET notification?page=1 без Authorization, строгий 401. |
| [TC-PAY-003](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | `tests/test_payments_basic.py`, `tests/test_payments_extended.py` | new: платежные тесты проверяют цены/ссылки/отказы, не успешный IPN и read-back лицензии. Нужны sandbox secret, собственный платёж и cleanup; webhook здесь не вызывался. |
| [TC-PAY-006](../test-cases/test-cases-and-data.md) | P0 | AUTOMATION_GAP | `tests/test_payments_basic.py`, `tests/test_payments_extended.py` | extend: есть invalid/empty/long promo, нет детерминированного валидного кода и проверки применённой скидки/лицензии; выделить fixture с очисткой. |
| [TC-DASH-WIZ-001](../test-cases/dashboard-wizard-document-chart.md) | P1 | PARTIAL_GAP | `tests/ui/test_dashboard_wizard_document_chart.py` | extend: точный node существует, реализован oracle 6 слайдов/только слайд 6/ожидаемые пары значений. Нет запрета лишних пар, cleanup errors поглощаются; шаблон ищется по имени с ссылкой на ignored prepare script. Убрать fixture/cleanup blockers и выполнить ретест пикера; исторический timeout не доказывает отсутствия кода oracle. |
| [TC-AI-002](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/test_gigachat_ai.py` | extend: valid prompt не проверяет SSE Content-Type/порции/завершение потока. Нужны строгий streaming oracle и bounded timeout. |
| [TC-AI-003](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/test_gigachat_ai.py` | SOURCE_CONFIRMED: POST /api/v1/gigachat/files, multipart file/purpose, ответ data.id. Старый v2/file_id исправлен; нужен lifecycle upload→info→delete. Источники — реализованные контракты, AQ-AI-01. |
| [TC-AI-007](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/test_ai_basic.py` | extend: запуск/негативные запросы не проверяют terminal polling по task_id и URL результата; нужны fixture, таймаут и проверка готового изображения. |
| [TC-AI-010](../test-cases/test-cases-and-data.md) | P1 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/test_websearch_slider_websearch.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-DASHUI-004](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_dashboard_presentation_contracts.py` | extend: Escape, whitespace и boundary отменяют rename; положительный Enter с persisted новым именем не проверен. |
| [TC-DASHUI-005](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_dashboard_presentation_contracts.py` | extend: duplicate проверяет exact ID/inventory +1 через API POST; UI меню «Дублировать» не нажимается. Переиспользовать oracle/cleanup, добавить публичный клик и карточку. |
| [TC-DASHUI-007](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/test_user_extended.py` | extend: API update_name не проверяет UI settings, toast и имя после reload. |
| [TC-DASHUI-009](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/ui/test_editor_pptx_import_extended.py` | extend: нет UI fixture >60MB и независимой проверки отсутствия созданной презентации. Сначала подтвердить лимит и приготовить безопасный файл. |
| [TC-DASHUI-010](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/ui/test_editor_pptx_import_extended.py` | extend: нет UI >200 slides boundary; fixture с 201 слайдом, согласованный validation message и inventory без новой презентации. |
| [TC-DASHUI-013](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/test_user_extended.py` | new: unauthorized DELETE не покрывает UI подтверждение удаления/деактивации и redirect. Нужен fresh account и независимый отказ последующего входа. |
| [TC-DASHUI-014](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/test_payments_extended.py` | extend: API cancel не проходит четырёхшаговый UI-диалог, не проверяет reload состояния. Нужна sandbox subscription. |
| [TC-DASHUI-015](../test-cases/test-cases-and-data.md) | P1 | ORACLE_GAP | Подходящего текущего теста нет | Ни API analytics, ни графики с period oracle не подтверждены актуальным принятым контрактом; старый test_analytics удалён. Уточнить route/периоды/содержимое, затем new UI на детерминированных просмотрах. |
| [TC-EDIT-003](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_editor_text_blocks.py`, `tests/ui/test_editor_font_save_flow.py` | extend: font persistence, size и inline color проверяются раздельно; нет всей side-panel матрицы Arial/24/#FF0000 с визуальным oracle одного элемента. |
| [TC-EDIT-005](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_editor_content_creation.py`, `tests/ui/test_editor_palette_color_addition.py` | extend: placement smoke и global palette отдельно не проверяют новый прямоугольник с локальной зелёной заливкой #00FF00. |
| [TC-EDIT-007](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_editor_text_blocks.py` | extend: drag текста сохраняет изменённые left/top и контент после reload; нет сверки координат в панели свойств, требуемой кейсом. |
| [TC-EDIT-008](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_editor_tables_resize.py`, `tests/ui/test_editor_rotated_text_resize.py` | extend: resize geometry/read-back покрыты для специальных объектов; нет базового corner +50px с width/height в property panel. |
| [TC-EDIT-013](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_editor_release_candidate_features.py` | extend: context duplicate увеличивает число слайдов и пересчитывает order/numeration; нет полного сравнения исходного и копированного контента. |
| [TC-EDIT-014](../test-cases/test-cases-and-data.md) | P1 | MAPPED | `tests/ui/test_editor_release_candidate_features.py::test_editor_moving_last_slide_to_first_recalculates_global_numeration[chromium]` | reuse: UI drag 3 → 1, exact порядок [(3,1),(1,2),(2,3)], read-back и reload. Дополнительная нумерация не подменяет oracle порядка. |
| [TC-EDIT-015](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_editor_release_candidate_features.py`, `tests/ui/test_editor_preview_link_readonly.py` | extend: preview и последовательность нумерации есть, но не вся комбинация fullscreen + обе стрелки + Escape. Share link — отдельный вход. |
| [TC-EDIT-023](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/ui/test_editor_tables_formatting_persistence.py`, `tests/ui/test_editor_history_regression.py` | extend: table cell Undo и single-text history не доказывают атомарную отмену главного цвета двух таблиц. Задача 26922 completed; нужен отдельный multi-selection transaction oracle. |
| [TC-EDIT-024](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/ui/test_editor_text_blocks.py`, `tests/ui/test_editor_boolean_operations.py` | extend: legacy ungroup и Ctrl-drag не проверяют Ctrl+C/V вложенного msoGroup с parentId и последующим ungroup. 26922 completed; это смежный регресс, а не незакрытый verdict задачи. |
| [TC-EDIT-025](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_editor_boolean_operations.py`, `tests/ui/test_editor_boolean_image_operations.py` | extend: cropped image move/intersection не проверяет оба corner/side resize контейнера с сохранением crop. 26922 completed; добавить пару resize и визуальный oracle. |
| [TC-EDIT-026](../test-cases/test-cases-and-data.md) | P1 | DEFECT_RETEST_GAP | `tests/ui/test_editor_error_modal_behavior.py` | new: white-screen render crash не покрыт network/error modal тестами. throw в Console не вызывает React render-crash сам по себе. Нужен воспроизводимый render seam, fallback и WHITE_SCREEN report; старый BUG не текущий verdict завершённой 26922/связанной 26690. |
| [TC-LAND-002](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/ui/test_public_smoke.py` | extend: /templates smoke не проверяет карточки, пагинацию и переход на детальную страницу. |
| [TC-NOTIF-001](../test-cases/test-cases-and-data.md) | P1 | PARTIAL_GAP | `tests/test_notifications.py` | extend: точный GET/page=1 и success=true есть; нет assertions массива data.items и допустимого пустого списка. Не выдавать envelope check за schema coverage. |
| [TC-PAY-004](../test-cases/test-cases-and-data.md) | P1 | ORACLE_GAP | `tests/test_payments_basic.py`, `tests/test_payments_extended.py` | Уточнить точный status/error для failed/canceled callback: «200/4xx по контракту» не oracle. Затем new sandbox IPN и неизменность лицензии/payment state. |
| [TC-PAY-008](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/test_payments_basic.py` | extend: invalid code не доказывает expiry. Нужен специально истёкший код/clock и точная ошибка без side effect. |
| [TC-PAY-009](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/test_payments_basic.py` | extend: нет lifecycle redeem → redeem повторно. Нужны одноразовый fixture, read-back и cleanup. |
| [TC-ROLE-001](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/test_roles_api.py` | extend: non-admin/nonexistent/empty/no-auth не покрывают admin success. Создать безопасные admin/target fixtures, assignment read-back и восстановление роли. |
| [TC-ROLE-003](../test-cases/test-cases-and-data.md) | P1 | AUTOMATION_GAP | `tests/test_roles_api.py` | extend: нет положительной fixture module role_user.right=0; проверить разрешённую мутацию и cleanup на изолированном пользователе. |
| [TC-DASH-WIZ-002](../test-cases/dashboard-wizard-document-chart.md) | P2 | ORACLE_GAP | `tests/ui/test_dashboard_wizard_document_chart.py` | Согласовать композиционный oracle и связь обычной/дословной генерации/провайдера. В 28728 completed есть замечание 1038762 о зависимости Deepseek; AI image slot не доказывает разнообразие макетов. Нужен versioned template и отдельный composition test. |
| [TC-DASHUI-011](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | Подходящего текущего теста нет | new: нет Dashboard theme visual matrix. Editor theme tests относятся к стилям презентации. Нужны переключатель, contrast oracle и reload. |
| [TC-DASHUI-012](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | `tests/test_notifications.py` | new: API уведомлений не проверяет колокольчик, список и click/read состояние UI. Использовать свою unread fixture; 26690 относится к предупреждению браузера и не источник этого сценария. |
| [TC-EDIT-018](../test-cases/test-cases-and-data.md) | P2 | PARTIAL_GAP | `tests/ui/test_editor_palette_color_addition.py`, `tests/ui/test_editor_theme_settings.py` | extend: global color/style tests есть; нет exact основного #3366FF и изменения всех зависимых объектов из сформулированного кейса. Уточнить UI вход /settings. |
| [TC-LAND-003](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | `tests/ui/test_public_smoke.py` | extend: каталог загружается, но фильтрация по категории с проверкой каждой карточки не автоматизирована. |
| [TC-LAND-008](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | `tests/ui/test_public_smoke.py` | extend: нет неизвестного URL с сообщением 404 и working navigation назад. API 404 не заменяет страницу. |
| [TC-LAND-009](../test-cases/test-cases-and-data.md) | P2 | PARTIAL_GAP | `tests/ui/test_public_smoke.py` | extend: invalid email blocked без submit есть; позитивная B2B форма и success confirmation отсутствуют. Использовать разрешённый sink, не реальную заявку. |
| [TC-NOTIF-002](../test-cases/test-cases-and-data.md) | P2 | PARTIAL_GAP | `tests/test_notifications.py` | SOURCE_CONFIRMED: PUT body id, missing404/чужое403/своё200. Existing test не гарантирует unread fixture и seen read-back; требуется extend. Источники — реализованные контракты, AQ-NOTIFICATION-01. |
| [TC-NOTIF-003](../test-cases/test-cases-and-data.md) | P2 | PARTIAL_GAP | `tests/test_notifications.py` | extend: page=2 и success=true есть; нет списка/страничной информации. Flask ограничивает page total_pages, поэтому literal «вторая страница» на пустых данных требует отдельного boundary oracle. |
| [TC-PAY-005](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | `tests/test_payments_basic.py`, `tests/test_payments_extended.py` | new: нет duplicate IPN с exact неизменностью лицензии/платежа; нужен один sandbox payload и read-back до/после повторения. |
| [TC-TEAM-007](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | `tests/test_team.py` | SOURCE_CONFIRMED: DELETE /api/v1/team/member?user_id; missing user возвращает HTTP200 с success=false/Error deleting team member. Нужны доказанно missing fixture и неизменность inventory. AQ-TEAM-01. |
| [TC-USER-009](../test-cases/test-cases-and-data.md) | P2 | AUTOMATION_GAP | `tests/test_user_extended.py` | extend: только unauthorized delete; нет успешного удаления fresh account и запрета следующего логина. Нужны изолированная регистрация и bounded cleanup. |

### Прежние 45 LEGACY_CONTRACT_REVIEW: построчная сверка

Все строки сохраняют исторический oracle NON-CURRENT; TASK_NOT_LINKED.
Указанные модули — кандидаты покрытия бизнес-пути после согласования новой
версии требований, не эквивалентные узлы старого контракта.

| Кейс / источник | Приоритет | Классификация | Текущая смежная автоматизация | Основание и следующее действие |
| --- | --- | --- | --- | --- |
| [TC-DASH-019](../test-cases/test-cases-and-data.md) | P0 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_dashboard_presentation_contracts.py`, `tests/test_presentation_copy.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-EXP-001](../test-cases/test-cases-and-data.md) | P0 | LEGACY_ORACLE_GAP | `tests/test_export_input_contracts.py`, `tests/ui/test_editor_pdf_export_settings.py`, `tests/ui/test_editor_export_roundtrip.py` | Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. |
| [TC-EXP-002](../test-cases/test-cases-and-data.md) | P0 | LEGACY_ORACLE_GAP | `tests/test_export_input_contracts.py`, `tests/ui/test_editor_pdf_export_settings.py`, `tests/ui/test_editor_export_roundtrip.py` | Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. |
| [TC-EXP-004](../test-cases/test-cases-and-data.md) | P0 | LEGACY_ORACLE_GAP | `tests/test_export_input_contracts.py`, `tests/ui/test_editor_pdf_export_settings.py`, `tests/ui/test_editor_export_roundtrip.py` | Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. |
| [TC-EXP-005](../test-cases/test-cases-and-data.md) | P0 | LEGACY_ORACLE_GAP | `tests/test_export_input_contracts.py`, `tests/ui/test_editor_pdf_export_settings.py`, `tests/ui/test_editor_export_roundtrip.py` | Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. |
| [TC-EXP-009](../test-cases/test-cases-and-data.md) | P0 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/test_export_input_contracts.py`, `tests/ui/test_editor_pdf_export_settings.py`, `tests/ui/test_editor_export_roundtrip.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-SHR-001](../test-cases/test-cases-and-data.md) | P0 | LEGACY_ORACLE_GAP | `tests/ui/test_editor_preview_link_readonly.py` | Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. |
| [TC-SHR-008](../test-cases/test-cases-and-data.md) | P0 | LEGACY_ORACLE_GAP | `tests/ui/test_editor_preview_link_readonly.py` | Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. |
| [TC-SHR-011](../test-cases/test-cases-and-data.md) | P0 | LEGACY_ORACLE_GAP | `tests/ui/test_editor_preview_link_readonly.py` | Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. |
| [TC-SLD-001](../test-cases/test-cases-and-data.md) | P0 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py`, `tests/ui/test_editor_release_candidate_features.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-SLD-004](../test-cases/test-cases-and-data.md) | P0 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py`, `tests/ui/test_editor_release_candidate_features.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-SLD-007](../test-cases/test-cases-and-data.md) | P0 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py`, `tests/ui/test_editor_release_candidate_features.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-SLD-008](../test-cases/test-cases-and-data.md) | P0 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py`, `tests/ui/test_editor_release_candidate_features.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-SLD-010](../test-cases/test-cases-and-data.md) | P0 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py`, `tests/ui/test_editor_release_candidate_features.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-ANLYT-001](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | Подходящего текущего теста нет | Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. |
| [TC-ANLYT-002](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | Подходящего текущего теста нет | Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. |
| [TC-ANLYT-004](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | Подходящего текущего теста нет | Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. |
| [TC-ANLYT-005](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | Подходящего текущего теста нет | Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. |
| [TC-ANLYT-006](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | Подходящего текущего теста нет | Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. Исторический xfail 404 вместо 401 не доказывает auth bug отсутствующего route. |
| [TC-DASH-015](../test-cases/test-cases-and-data.md) | P1 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_dashboard_presentation_contracts.py`, `tests/test_presentation_copy.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-DASH-017](../test-cases/test-cases-and-data.md) | P1 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_dashboard_presentation_contracts.py`, `tests/test_presentation_copy.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-DASH-020](../test-cases/test-cases-and-data.md) | P1 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_dashboard_presentation_contracts.py`, `tests/test_presentation_copy.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-EXP-003](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | `tests/test_export_input_contracts.py`, `tests/ui/test_editor_pdf_export_settings.py`, `tests/ui/test_editor_export_roundtrip.py` | Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. |
| [TC-EXP-007](../test-cases/test-cases-and-data.md) | P1 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/test_export_input_contracts.py`, `tests/ui/test_editor_pdf_export_settings.py`, `tests/ui/test_editor_export_roundtrip.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-EXP-008](../test-cases/test-cases-and-data.md) | P1 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/test_export_input_contracts.py`, `tests/ui/test_editor_pdf_export_settings.py`, `tests/ui/test_editor_export_roundtrip.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-EXP-011](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | `tests/test_export_input_contracts.py`, `tests/ui/test_editor_pdf_export_settings.py`, `tests/ui/test_editor_export_roundtrip.py` | Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. |
| [TC-SHR-002](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | `tests/ui/test_editor_preview_link_readonly.py` | Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. |
| [TC-SHR-003](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | `tests/ui/test_editor_preview_link_readonly.py` | Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. |
| [TC-SHR-004](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | `tests/ui/test_editor_preview_link_readonly.py` | Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. |
| [TC-SHR-005](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | `tests/ui/test_editor_preview_link_readonly.py` | Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. |
| [TC-SHR-006](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | `tests/ui/test_editor_preview_link_readonly.py` | Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. |
| [TC-SHR-009](../test-cases/test-cases-and-data.md) | P1 | LEGACY_ORACLE_GAP | `tests/ui/test_editor_preview_link_readonly.py` | Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. |
| [TC-SLD-002](../test-cases/test-cases-and-data.md) | P1 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py`, `tests/ui/test_editor_release_candidate_features.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-SLD-003](../test-cases/test-cases-and-data.md) | P1 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py`, `tests/ui/test_editor_release_candidate_features.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-SLD-005](../test-cases/test-cases-and-data.md) | P1 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py`, `tests/ui/test_editor_release_candidate_features.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-SLD-006](../test-cases/test-cases-and-data.md) | P1 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py`, `tests/ui/test_editor_release_candidate_features.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-SLD-009](../test-cases/test-cases-and-data.md) | P1 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py`, `tests/ui/test_editor_release_candidate_features.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-ANLYT-003](../test-cases/test-cases-and-data.md) | P2 | LEGACY_ORACLE_GAP | Подходящего текущего теста нет | Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. |
| [TC-DASH-016](../test-cases/test-cases-and-data.md) | P2 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_dashboard_presentation_contracts.py`, `tests/test_presentation_copy.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-DASH-018](../test-cases/test-cases-and-data.md) | P2 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_dashboard_presentation_contracts.py`, `tests/test_presentation_copy.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-EXP-006](../test-cases/test-cases-and-data.md) | P2 | LEGACY_ORACLE_GAP | `tests/test_export_input_contracts.py`, `tests/ui/test_editor_pdf_export_settings.py`, `tests/ui/test_editor_export_roundtrip.py` | Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. |
| [TC-EXP-010](../test-cases/test-cases-and-data.md) | P2 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/test_export_input_contracts.py`, `tests/ui/test_editor_pdf_export_settings.py`, `tests/ui/test_editor_export_roundtrip.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |
| [TC-SHR-007](../test-cases/test-cases-and-data.md) | P2 | LEGACY_ORACLE_GAP | `tests/ui/test_editor_preview_link_readonly.py` | Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. |
| [TC-SHR-010](../test-cases/test-cases-and-data.md) | P2 | LEGACY_ORACLE_GAP | `tests/ui/test_editor_preview_link_readonly.py` | Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. Дополнительно: «ошибка либо допускается» требует отдельного решения по корзине. |
| [TC-SLD-011](../test-cases/test-cases-and-data.md) | P2 | SOURCE_REVIEWED_AUTOMATION_GAP | `tests/ui/test_editor_slide_lifecycle_regression.py`, `tests/ui/test_editor_release_candidate_features.py` | Вход/oracle обновлены по [source-разбору](../test-basis/implemented-functional-contracts.md); переиспользовать подходящие проверки только после сравнения assertions/данных. Для нового v2 seam — new; для UI/save/duplicate/export — extend с негативными ветвями/read-back/cleanup. TC-SLD-011 — characterization больших наборов без выдуманного лимита200. Принадлежность к прежней legacy/oracle выборке историческая, gap автоматизации не закрыт. |

## Проверка выполнения плана

Проверка среза 19.11.2026: 104/104 записи классифицированы; множество TC и
строки шагов/ожиданий/данных сохранены; четыре новых nodeids найдены в
collection. `check-qa-docs.js` и knowledge gate — PASS; automation contract —
174 диагностики отсутствующего полного покрытия, без отсутствующих
файлов/функций. Карта репозитория и generated catalog синхронизированы.
Проверяющие скрипты проверены командами `node --test
scripts/tests/check-qa-docs.test.js scripts/tests/state-machine-catalog.test.js`
и `node --test scripts/tests/codemap-parity.test.js`.

При проверке исправлена рассинхронизация двух CLI fixtures проверяющего
скрипта: они копировали текущий coverage ledger, но задавали lifecycle rules
лишь для семи исторических модулей. Fixture rules теперь выводятся из её же
collection; production gate и отрицательные проверки missing/wrong layer
сохранены. Это tool-health исправление, не добавление product coverage.

Повторить check-test-automation-contract.py по всем docs/test-cases и текущему
slider-autotests; затем check-qa-docs.js с pytest collection. Гейт остаётся
красным до закрытия всех строк или явного решения пользователя по исключению.
Новые пропуски не заменяют старые: изменение набора кейсов требует обоснования.
Статус приёмки продукта этим аудитом не меняется.

## Текущий порядок после шестигруппового source-разбора

1. Для23 обновлённых кейсов SOURCE_REVIEWED_AUTOMATION_GAP — source уже установлен; переход к разрешённому UI-исследованию и постоянной автоматизации. Это23 строки прежних выборок, не23 новых gap. Старые45 legacy записей — историческая популяция;21 из них получили мигрированный source-контракт,24 остаются историческими контрактами других групп.
2. TC-DASH-WIZ-002 — extend исходной библиотеки Bank A/промпта28728; singleton compatibility отдельно. Исторический completed не заменяет current runtime.
3. Coverage ledger: сначала исправить связи для принятых документов с существующими тестами (например28986/28886), затем реальные отсутствующие/частичные assertions. Реестр требований не считать полным по одному зелёному schema gate.
4. P0 auth/save-as/owner/trash и артефакты экспорта: проверить сначала правку, затем смежный регресс. Ожидания меняются только с источником; AS_IMPLEMENTED записан отдельно от нормы. Source-кандидаты доступа/alias не приравниваются к установленным runtime FAIL.
5. Общий structural gate сохраняет174 открытых записи. Для закрытия каждой нужны полный постоянный сценарий и подтверждённое исполнение; никаких новых исключений от пользователя не подразумевается.

## Следующая волна: остаток44 требований

[Сверка всех44](requirements-without-scenarios-reconciliation.md) завершена без
изменения требований и создания дублирующих тестов.30 связей с tests подтверждены
source/collection, но лишь5 требований имеют достаточный source scope.
25 partial и14 без целевого node дают39 открытых требований; это другая
пересекающаяся популяция, её нельзя складывать с174 TC диагностик.

Приоритет — P1 отсутствующие startup/comment/shape-weight/history/AI-terminal
сценарии и exact assertions для нумерации/геометрии/links/persistence. Затем
P2 File/Blob mapping, обратная смена fit и все quick-menu actions.
Oracle normalization и actual server filename — внутренний QA backlog,
а не разрешение выбрать любое ожидание или отказаться от автоматизации.
У каждого SCN указаны reuse/extend/new, confirmed_scope, residual_gap и
отклонённый похожий test. Known defect/strict xfail и historical failed
остаются самостоятельными фактами; нового runtime verdict нет.

Уточнение старых таблиц: MAPPED относится к сформулированному TC,
а полнота расширенного атомарного требования определяется coverage_extent
и residual_gap. Узкие numeration TC могут иметь точные nodes при partial
покрытии Undo/Redo/flicker соответствующего REQ. Два прежних ORACLE_GAP
(initial-loader/AI-comment) переклассифицированы в AUTOMATION_GAP:
атомарный scope уже принят; старые счётчики волн сохранены как история.

## Углублённый разбор39: следующий исполнимый scope

Все39 требований рассмотрены по конкретным assertions, источникам и статусам:
[построчная матрица](requirements-without-scenarios-reconciliation.md).
Подтверждены ранее пропущенные instruction-tests для visibility/persistence/границ;
две записи none→partial. Их новые связи не закрывают CRUD/history/new-template/locked.
Oracle нумерации экспортных файлов подтверждён Вики ФТ.17/КП6; это AUTOMATION_GAP.
Read-back actual filename найден в Flask: прежний TESTABILITY_GAP→AUTOMATION_GAP.
Whitespace strip установлен source; нормативная единица Unicode50 всё ещё
не определена, UI UTF-16 и backend code-point count различаются.

Текущее распределение исходных44:5 complete,27 partial,11 AUTOMATION_GAP,
1 ORACLE_GAP. Открытых требований по-прежнему39; новых runtime/тестов нет.
План каждого SCN содержит fixture, missing_assertions, negative_boundary_recovery,
cleanup, reuse/extend/new и13 прочитанных task contexts. Сначала исправленный
функционал, затем смежные критические пути; все старые expected values сохраняют
provenance и не подменяются реализацией ради PASS.

Порядок реализации: (1) high-risk history/geometry/persistence и shape-font
с отдельным current retest strict xfail; (2) startup/comment matrices и typed AI
terminal; (3) артефакты нумерации/text export и list/link/a11y; (4) library
normalization/filename lifecycle, reverse image-fit и каждое quick-menu действие.
Workflow статусы28804/28886 не отменяют принятую QA-вики и не закрывают gaps.
Реализация и product runtime — следующий этап, не результат source-аудита.

## Текущее покрытие и очередь

Три атомарных требования из исходных39 реализованы в slider-autotests/main52613fc4 и сохраняются в mainc9d02f7 (CI1961 SUCCESS): HTML-first/theme —2PASS, File/Blob mapping —6PASS, physical read-back —1PASS. Шесть модульных проверок выполнены на точных исходниках9adb6c1b48fa311e38aac546f5af249e7762f653, три стендовых — на olddev с тем же frontend; backend stage01974fa8863475fdada9650ae0f49a2e94d83e50 подтверждён пользователем и GitLab. Точные9 node IDs записаны в coverage-ledger и [построчной сверке](requirements-without-scenarios-reconciliation.md). Это не приёмка текущего приложения целиком.

Текущий остаток исходной выборки44: **8 complete,27 partial,8 AUTOMATION_GAP,1 ORACLE_GAP** —36 открытых требований. Геометрия групп, выравнивание и остальные startup-ветви остаются partial/gaps. Сводки волн выше относятся к анализу19 ноября и не заменяют этот текущий остаток.

Очередь: завершить UI-owned выравнивание (повторное действие не выполнено из-за setup failure); затем история/геометрия и остальные сценарии по построчной матрице. Для normalization сначала проверить реальный UI payload после CardName.trim и прямой API отдельно: DTO выполняет strip и сохраняет body.name. Различие JS/Python для исходной строки не доказывает ошибку всей UI→API цепочки. После каждой принятой группы доставлять готовые тесты и QA-связи; не ждать всех36.

Отдельно закрыта связь requirement→node для замены фона слайда через общий
медиа-пикер: [принятые кейсы](../test-cases/editor-slide-background-media-picker.md)
и `TB-EDITOR-024` в [матрице покрытия](../traceability/coverage-matrix.md).
Постоянная автоматизация доставлена в `slider-autotests/main@792ed9a`; 14 узлов
прошли в Chrome и Яндексе после адресных повторов. В план не переносятся
продуктовые FAIL: их не было. Остаются четыре gaps.oracle/данных —
`BG-MEDIA-DESIGN-BASELINE`, `BG-MEDIA-RENDER-VARIANCE`,
`BG-MEDIA-AC12-LIVE-SOURCE` и `BG-MEDIA-CROSS-BROWSER`; они перечислены в
[бэклоге автоматизации](automation-backlog.md#замена-фона-слайда--принятое-покрытие-и-остаточные-gaps)
и требуют отдельного разрешённого scope, а не молчаливого закрытия.

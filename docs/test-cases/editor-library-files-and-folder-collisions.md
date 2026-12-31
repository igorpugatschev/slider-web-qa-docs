# Библиотека: загрузка изображений и коллизии папок

```yaml
document_kind: accepted-test-contract
freshness_status: accepted
freshness_provenance: stage runtime, library API read-back, accepted slider-autotests nodes
owner_role: QA/SDET Test Design Owner
reviewer_role: Product Owner
review_due: NEEDS_OWNER_DECISION
source: slider-web-editor stage runtime and slider-autotests main
last_verified: 2026-10-14
acceptance_gate: пользовательская приёмка после stage-regression
test_surface: Editor library uploads, folder collisions and persistence
```


## Принятый результат

Исправления задачи 28636 приняты пользователем после проверки объединённого stage Редактора `349ff40dc6d78d5782d73f046e92c1dccd9c7637` на olddev. Backend: `1a3d5301874efdc4a1db44b09719d457ffd73a55`; подтверждённая сборка `01a1395b-77a4-7b0a-82ae-b1ed4bfe0e28` завершилась с кодом 0. Тестовый браузер — Chromium, окно 1440×900.

Пять исходных проверок и 31 дополнительная проверка выполнены успешно. Два сценария совместного изменения библиотеки неприменимы: сейчас Команда обменивается презентациями и шаблонами; общая библиотека ещё разрабатывается. Они не считаются PASS.

## Принятые проверки

| ID | Проверка | Ожидаемый результат |
| --- | --- | --- |
| TC-EDITOR-LIBRARY-001 | Загрузить SVG, переименовать и повторно открыть | Файл виден, расширение сохраняется; изображение загружается и вставляется в презентацию  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-LIBRARY-002 | Загрузить два SVG одновременно | Оба файла сразу появляются без обновления страницы  Автоматизация: `tests/ui/test_editor_library_folders.py::test_library_upload_is_visible_and_svg_rename_survives_reopen[chromium-two-files]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-LIBRARY-003 | Переименовать папку в занятое имя и отменить | Исходные папки и содержимое не меняются  Автоматизация: `tests/ui/test_editor_library_folders.py::test_library_folder_collision_requires_explicit_choice_and_preserves_data[chromium-cancel]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-LIBRARY-004 | При коллизии выбрать отдельную папку с новым именем | Содержимое остаётся раздельным; последовательные коллизии получают свободное имя  Автоматизация: `tests/ui/test_editor_library_folders.py::test_library_folder_collision_requires_explicit_choice_and_preserves_data[chromium-separate]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-collision-next-name]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-collision-next-name-sequence]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-LIBRARY-005 | Явно объединить папки | Состав файлов и вложенные пути сохраняются; посторонняя папка не меняется  Автоматизация: `tests/ui/test_editor_library_folders.py::test_library_folder_collision_requires_explicit_choice_and_preserves_data[chromium-merge]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-merged-file-content]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-merged-nested-content]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-nested-merge]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-LIBRARY-006 | Проверить вложенные, глубокие и пустые папки | Переименование и объединение сохраняют точный состав и содержимое  Автоматизация: `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-nested-rename]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-nested-merge]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-nested-deep-merge]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-empty-source]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-empty-target]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-empty-both]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-LIBRARY-007 | Загрузить PNG, JPEG и смешанный набор; переименовать | Файлы видны, исходные байты сохранены, вставка и серверное сохранение подтверждены  Автоматизация: `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-upload-png]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-upload-jpeg]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-upload-mixed]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-rename-png-svg]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-rename-jpeg-svg]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-LIBRARY-008 | Проверить пустые имена, пробелы, символы, разделители и границы 49/50/51 | Соблюдается исследованный контракт поля; отклонённый ввод не изменяет сохранённое имя  Пробел покрытия: **ORACLE_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-LIBRARY-009 | Отказ переименования/объединения, обрыв переименования | Нет ложного сохранённого результата; после восстановления возможен штатный повтор  Автоматизация: `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-error-file-rename-server]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-error-folder-rename-server]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-error-merge-server]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-error-rename-disconnected]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-LIBRARY-010 | Потерять ответ после реального выполнения загрузки/объединения | После повторного открытия виден фактически сохранённый результат  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-LIBRARY-011 | Повторно открыть страницу и войти новой сессией | Состав, имена, пути и байты файлов сохраняются  Автоматизация: `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-persistence-page-reload]`, `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-persistence-new-login]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |

Критерии проверяются через пользовательский интерфейс, независимое серверное чтение и сравнение исходных байтов. Вставка изображений проверяется в собственной одноразовой копии презентации, включая сохранённый серверный JSON. Исходные данные пользователя не изменяются.

## Автоматизация

- `tests/ui/test_editor_library_folders.py` — пять исходных проверок загрузки SVG и коллизий папок.
- `tests/ui/test_editor_library_resilience.py` и `tests/ui/catalogs/editor_library_resilience.yaml` — 31 дополнительная проверка и два явно неприменимых конкурентных сценария. Подробные шаги, исходные указатели и критерии представлены в каталоге.
- Инструкция запуска и изоляции: `slider-autotests/docs/ui/editor-library-resilience-testing.md`.

Каждая проверка владеет отдельной папкой и, когда нужна вставка, отдельной копией презентации. Очистка удаляет только собственные ID и подтверждает отсутствие остатка.

## Отдельные замечания и ограничения

В расширенном исследовании обнаружен ранее существовавший дефект уведомлений: при HTTP 500 и обрыве загрузки нет сообщения об ошибке. Обработчик присутствовал в stage до merge 28636; эти два FAIL не меняют принятый вердикт этой задачи. Воспроизводители сохранены отдельно в `codex/qa-library-upload-errors`, а баг-репорт передан пользователем тим-лиду. Это не принятое корректное поведение и не исключение через xfail.

Исследовательские случаи с пометками `CHARACTERIZATION_ONLY` и `NEEDS_REVIEW` в каталоге фиксируют наблюдения, не создают новое нормативное требование. Для потери ответа загрузки используются исходные байты через API-клиент с последующим обрывом браузерного ответа; побайтовая передача оригинального браузерного multipart и идемпотентность повторной отправки этим не доказаны. Совместное изменение библиотеки потребует отдельной модели прав и двух пользовательских сессий после появления функционала.

# Перенос содержимого слайда при смене макета

```yaml
freshness_status: accepted
freshness_provenance: адресный stage smoke на подтверждённой сборке и прямая приёмка пользователя
source: требования Bitrix 28912; исходные презентации; runtime olddev/stage; приёмка пользователя
last_verified: 2026-10-21
acceptance_gate: пользовательская приёмка 2026-10-21 — «Задача - баг-фикс, достаточно что главный сценарий не воспроизводится и подтвержден, автотесты написаны»
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor / смена макета слайда / перенос текста и изображений / повторное открытие
manual_gap: отсутствует в принятом объёме; полный цикл ИИ-генерации презентации вручную не проверялся, сценарий проверен на подготовленном документе после генерации
requirement_history:
  - source_task: "28912"
    version: 1
    expected: смена совместимого макета меняет расположение объектов слайда, но сохраняет текст и изображения из Библиотеки; изображения не перегенерируются ИИ
```

## Принятые проверки

Постоянная автоматизация: `tests/ui/test_editor_layout_content_transfer.py` в `slider-autotests/main` (коммит `34c03585c43d3954114c03bd36ed135bff0a60f1`). Каждая проверка создаёт собственную одноразовую презентацию, меняет макет в редакторе и удаляет копию после проверки; исходные презентации не изменяются.

| ID проверки | Исходные данные и действия | Ожидаемый и полученный результат |
| --- | --- | --- |
| TC-EDITOR-LAYOUT-CONTENT-01 | Слайд с четырьмя карточками (изображение из Библиотеки, заголовок, текст) и соседним слайдом; применить совместимый макет 11 | Расположение объектов изменилось (новые ID, геометрия шаблона), текст и четыре изображения сохранены, соседний слайд не изменён, после reload содержимое совпадает, запросов ИИ-генерации нет. PASS (Chrome, Яндекс)  `tests/ui/test_editor_layout_content_transfer.py::test_layout_content_survives_change_and_reopen[chromium-four-cards]`, `tests/ui/test_editor_layout_content_transfer.py::test_layout_content_survives_change_and_reopen[chromium-nested-source]`, `tests/ui/test_editor_layout_content_transfer.py::test_layout_content_survives_change_and_reopen[chromium-long-text]` |
| TC-EDITOR-LAYOUT-CONTENT-02 | Тот же документ, применение макета 11 к первому слайду | Первый слайд меняет макет и сохраняет текст и изображения, остальные слайды не затронуты. PASS (Chrome, Яндекс)  `tests/ui/test_editor_layout_content_transfer.py::test_layout_change_on_first_slide_keeps_text_and_images[chromium-first-slide]` |
| TC-EDITOR-LAYOUT-CONTENT-03 | Несовместимые макеты 12 и 13 (меньше и больше слотов, чем на слайде) | Выбор отменяется, исходный макет, текст и изображения сохраняются. PASS (Chrome, Яндекс)  `tests/ui/test_editor_layout_content_transfer.py::test_incompatible_layout_cancel_keeps_source[chromium-fewer-slots]`, `tests/ui/test_editor_layout_content_transfer.py::test_incompatible_layout_cancel_keeps_source[chromium-more-slots]` |
| TC-EDITOR-LAYOUT-CONTENT-04 | Документ с реальным `templateList` стенда, ID живого текстового объекта вне диапазона шаблонов (контроль к TC-EDITOR-LAYOUT-CONTENT-05) | Редактор и галерея макетов открываются, `Item types mismatch` в консоли отсутствует. PASS (Chrome, Яндекс)  `tests/ui/test_editor_layout_content_transfer.py::test_layout_gallery_opens_without_id_collision[chromium-collision_layout_fixture0]` |
| TC-EDITOR-LAYOUT-CONTENT-05 | Тот же документ, но ID текстового объекта совпадает с ID изображения одного из реальных макетов (диапазон 10000+) | Ожидается: галерея макетов открывается без ошибки. Получено: редактор/галерея падают с `Item types mismatch` в `setImageRef` (см. «Подтверждённая находка»). FAIL — дефект подтверждён, зафиксирован xfail-автоматизацией  `tests/ui/test_editor_layout_content_transfer.py::test_layout_gallery_open_collides_with_template_image_id[chromium-collision_layout_fixture0]` |

## Подтверждение и границы

Stage frontend: `1e56658b0921b8658c1c0dce232e01987f474ebf` (merge MR !717 ветки `28912`); backend: `1a3d5301874efdc4a1db44b09719d457ffd73a55`. Stage разворачивается автоматически, отдельного build id нет; подтверждение развёртывания — маркер работающего бандла `1e56658b0`, совпавший с stage head, и `http_read_ok` на всех отсчетах контроля версии стенда.

Принятый объём: 12 PASS на браузер в полном прогоне модуля и адресный stage smoke 3 PASS + 1 XFAIL в Chrome и Яндекс (TC-EDITOR-LAYOUT-CONTENT-01, -02, -04 и -05). Главный сценарий карточки — библиотечные изображения сохраняются при смене макета — на обычном документе не воспроизводится: перегенерации изображений ИИ не зафиксировано, текст и изображения совпадают до и после смены макета.

Границы объёма: полный цикл «создание презентации с выбором изображения из Библиотеки → генерация → смена макета» вручную не повторялся; проверка выполнена на подготовленном документе в состоянии после генерации (`isImagePlaceholder=true`, `isTemp=false`, `media` библиотечной картинки). Проверка порогов переноса изображений (площадь исходного изображения более 2 %, целевого слота более 5 %) и поведения `isTemp` относится к продуктовым правилам и дефектом не является.

## Подтверждённая находка (отдельный дефект, приёмку задачи не блокирует)

`QA-28912-PREVIEW-ID-COLLISION`: превью макета в галерее записывает ссылку на изображение в боевой `ItemStore`. При совпадении ID изображения макета (реальные шаблоны используют item ID 10000+ — например, 10024…10544 в шаблоне 1765) с ID живого текстового объекта слайда редактор падает с `Item types mismatch` → `setImageRef`. Причина в коде: `TemplatesForChange.jsx` → `TemplatePreview` → `ParentItem view='template'` → `MediaParent` не передаёт `view` в `Image` → `Image.jsx` в `useEffect` безусловно вызывает `ItemStore.setImageRef`.

На живом документе условие достижимо, когда счётчик объектов документа перерастает 10000. Детерминированное воспроизведение и пошаговая инструкция — в описании дефекта (`bugs.md`) и standalone-скрипте `repro/prepare_collision_document.py` в отчёте задачи 28912.

## Повторный запуск и приватные данные

Инструкция по модулю: `slider-autotests/docs/ui/editor-layout-content-transfer.md`. Прогоны выполняются только через управляющий runner `scripts/run-slider-qa-task-tests.mjs` после захвата QA-lock и подтверждения версии стенда; браузеры задаются через `SLIDER_QA_CHROMIUM_EXECUTABLE`.

Токены и содержимое презентаций в Git не включаются. Требуются действующий access token QA-роли, подтверждённая версия стенда и разрешённые исходные JSON (для TC-EDITOR-LAYOUT-CONTENT-05 — реальный `templateList` из `data/presentation_requests/create_from_template_1765.json`).

Точные узлы автоматизации:

- `tests/ui/test_editor_layout_content_transfer.py::test_layout_content_survives_change_and_reopen[chromium-four-cards]`
- `tests/ui/test_editor_layout_content_transfer.py::test_layout_change_on_first_slide_keeps_text_and_images[chromium-first-slide]`
- `tests/ui/test_editor_layout_content_transfer.py::test_incompatible_layout_cancel_keeps_source[chromium-fewer-slots]`
- `tests/ui/test_editor_layout_content_transfer.py::test_layout_gallery_opens_without_id_collision[chromium-collision_layout_fixture0]`
- `tests/ui/test_editor_layout_content_transfer.py::test_layout_gallery_open_collides_with_template_image_id[chromium-collision_layout_fixture0]`

Коммит доставки автотестов в main: `34c03585c43d3954114c03bd36ed135bff0a60f1`.

Для смены макета через интерфейс на собственном документе см. [перенос, адаптацию, отмену и восстановление](editor-layout-change.md). Там отдельно описаны совместимый перенос без генерации и путь с подтверждением адаптации.

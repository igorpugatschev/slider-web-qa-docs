# Область видимости исходных слайдов PPTX в генерации

```yaml
freshness_status: accepted
freshness_provenance: stage-merge 73201e9d7 (build 01a16844), официальный прогон на stage, приёмка пользователя 2026-10-23
source: требование Bitrix; исходники slider-web-editor (services/ai/sourceSlideScope, useSourceSlidesUpload); runtime olddev; приёмка пользователя
last_verified: 2026-10-23
acceptance_gate: задача принята пользователем 2026-10-23, автотесты доставлены в slider-autotests/main
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor / генерация по приложенному PPTX / выбор исходного слайда / состав запроса к модели
manual_gap: PPTX с несколькими одноимёнными слайдами; сложные объекты (диаграммы, вложенные таблицы) на выбранном слайде; повторная генерация без повторного прикрепления файла
requirement_history:
  - source_task: "27586"
    version: 1
    expected: в запрос генерации по «слайду N» уходит только содержимое слайда N приложенного PPTX (бинарный файл и прочие слайды не отправляются); по «всей презентации» — все слайды; несуществующий номер исходного слайда — понятная ошибка без отправки запроса
```

## Принятый контракт

В генерации по приложенному PPTX пользователь выбирает, какие исходные слайды
участвуют в запросе:

- «слайд N» — в тело запроса уходит только содержимое слайда N (разбор
  источника), бинарный файл PPTX и содержимое прочих слайдов не отправляются;
- «вся презентация» — в запрос уходят все слайды презентации;
- несуществующий номер исходного слайда — пользователь получает понятную
  ошибку, запрос к модели не отправляется.

Oracle: `src/services/ai/sourceSlideScope.ts` (`resolveSourceSlideScope` и
`select_source_slides` формируют состав исходников по номеру слайда или по
всей презентации) и
`src/components/Editor/AiMenu/stages/InputPrompt/hooks/useSourceSlidesUpload.ts`
(подготовка выбранных исходников к отправке).

## Принятые проверки

Постоянная автоматизация в `slider-autotests/main`:
`tests/ui/test_editor_source_slide_scope.py` (слой `stage_delta`, маркер
`ai`), три теста:

- `tests/ui/test_editor_source_slide_scope.py::test_source_slide_scope_isolates_requested_slide[chromium]` —
  `AI-SOURCE-SLIDE-SCOPE-001`;
- `tests/ui/test_editor_source_slide_scope.py::test_source_slide_scope_all_slides_keeps_full_source[chromium]` —
  `AI-SOURCE-SLIDE-SCOPE-002`;
- `tests/ui/test_editor_source_slide_scope.py::test_source_slide_scope_missing_slide_reports_error[chromium]` —
  `AI-SOURCE-SLIDE-SCOPE-003`.

| ID проверки | Исходные данные и действия | Ожидаемый и полученный результат |
| --- | --- | --- |
| AI-SOURCE-SLIDE-SCOPE-001 | Приложить PPTX-фикстуру (несколько слайдов с различающимися маркерами, таблицей и вложенным содержимым) и запросить генерацию по одному исходному слайду | В теле запроса присутствуют маркер и таблица только целевого слайда; маркеры остальных слайдов и ZIP-сигнатура бинарного файла отсутствуют. PASS |
| AI-SOURCE-SLIDE-SCOPE-002 | В том же файле запросить генерацию по всей презентации | В теле запроса присутствуют маркеры всех слайдов (все 4), состав источников не урезан. PASS |
| AI-SOURCE-SLIDE-SCOPE-003 | В том же файле запросить генерацию по несуществующему номеру исходного слайда | Пользователю показывается понятная ошибка о номере слайда, запрос генерации не отправляется. PASS |

## Подтверждение и границы

Stage frontend: `73201e9d7bab2b8337a5d42125aafa37e08c0f10` (merge ветки задачи
в stage); backend: `01974fa8`. Сборка: `01a16844-dd34-7bf3-ba5c-6aaffe3837de`
(код завершения 0, 552 с). Маркер развёрнутого бандла
`Last hash: 73201e9d7` совпал со stage head.

Официальный прогон на stage: `3 passed in 148.62s`. На ветке задачи тот же
набор давал `3 passed in 99.66s`. Коммит доставки автотестов в main:
`6c5cf15`.

Расхождений между требованием и наблюдаемым поведением не осталось.
Вне принятого объёма: PPTX с несколькими одноимёнными слайдами; сложные
объекты (диаграммы, вложенные таблицы) на выбранном слайде; повторная
генерация без повторного прикрепления файла; полный регресс Редактора на
stage.

## Повторный запуск и данные

Запуск: `TEST_ENV=stage`, `pytest tests/ui/test_editor_source_slide_scope.py`
в task-worktree через официальный раннер `scripts/run-slider-qa-task-tests.mjs`
(нужны QA-lock, подтверждённая версия стенда и evidence-файл). Фикстура
PPTX генерируется скриптом `scripts/build_source_slide_fixture.py`; тест
создаёт и удаляет собственные данные, чужие шаблоны и презентации не
изменяются. Токены и содержимое исходных файлов в Git не включаются.

## Трассировка текущего требования

### TC-EDITOR-AI-SOURCE-SLIDE-SCOPE-001

Требование: `REQ-EDITOR-AI-SOURCE-SLIDE-SCOPE-001`; сценарий: `SCN-EDITOR-AI-SOURCE-SLIDE-SCOPE-001`.
Сверка source/collection 2026-11-19: **подтверждённое покрытие требования в указанном объёме**; нового runtime PASS нет.

Проверяется: Изолированный N/все четыре слайда, отсутствие binary ZIP и чужих маркеров, missing N даёт ошибку без generation request; модели подменены для контроля transport scope.

Точные nodes: `tests/ui/test_editor_source_slide_scope.py::test_source_slide_scope_all_slides_keeps_full_source[chromium]`, `tests/ui/test_editor_source_slide_scope.py::test_source_slide_scope_isolates_requested_slide[chromium]`, `tests/ui/test_editor_source_slide_scope.py::test_source_slide_scope_missing_slide_reports_error[chromium]`.

[Подробный разбор и план](../gaps/requirements-without-scenarios-reconciliation.md#req-editor-ai-source-slide-scope-001).

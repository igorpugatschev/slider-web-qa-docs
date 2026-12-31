# Сохранение текстовых блоков при добавлении макета в редакторе шаблона

```yaml
freshness_status: accepted
freshness_provenance: stage-merge e7dc4309f, официальный прогон на stage и ручная проверка сценария карточки пользователем, приёмка пользователя 2026-10-26
source: требование Bitrix; исходники slider-web-editor (TextParent, ItemStore, LoadSlidesStore, TemplateStore); runtime olddev; приёмка пользователя
last_verified: 2026-10-26
acceptance_gate: задача принята пользователем 2026-10-26 после ручной проверки сценария карточки на stage
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor / редактирование шаблона / добавление макета слайда / отрисовка текстовых блоков исходного слайда
manual_gap: точный creation-flow шаблона из макета с текстовыми плейсхолдерами недостижим в headless (в каталоге макетов на стенде один пустой макет); добавление второго/третьего макета с текстом в creation-mode; полный регресс редактора шаблонов
requirement_history:
  - source_task: "28888"
    version: 1
    expected: при добавлении макета слайда в режиме редактирования шаблона текстовые блоки исходного слайда остаются отрисованными, остальные слайды корректно отрисовываются
```

## Принятый контракт

В режиме редактирования шаблона пользователь создаёт шаблон с текстовыми
слайдами, выходит из режима создания, возвращается в редактирование и
добавляет макет слайда:

- текстовые блоки слайда, к которому применён макет (и остальных слайдов),
  продолжают отрисовываться — в том числе в превью слайдов;
- добавление макета не приводит к исчезновению текста исходного слайда.

Oracle: кандидат разработчика `t_28888_to_stage@5130e09b` («28888 fix
original slide text disappearing after adding slides from templates») —
`src/components/Items/types/TextTypes/TextParent.tsx` и его юнит-тест
`TextParent.test.tsx`, `src/store/ItemStore.ts`,
`src/store/ItemStore/TextStore.ts`, `src/store/LoadSlidesStore.ts`,
`src/store/TemplateStore.ts` и новый юнит-тест
`src/store/TemplateStore.editorOwnership.test.tsx` (владение редактором при
переключении шаблона).

## Принятые проверки

Постоянная автоматизация в `slider-autotests/main`:
`tests/ui/test_editor_template_layout_text_blocks.py` (слой `stage_delta`,
`issue_id` 28888), один тест:
`tests/ui/test_editor_template_layout_text_blocks.py::test_editor_template_layout_add_keeps_text_blocks_rendered[chromium]`.

Ручная проверка сценария карточки на stage выполнена пользователем: шаблон с
2–3 текстовыми слайдами → выход из режима создания → вход в редактирование →
добавление макета; текстовые блоки остаются на месте.

| ID проверки | Исходные данные и действия | Ожидаемый и полученный результат |
| --- | --- | --- |
| EDITOR-TEMPLATE-LAYOUT-TEXT-BLOCKS-001 | Открыть редактирование шаблона, добавить макет слайда и проверить отрисовку текстовых блоков исходного слайда (автотест: disposable-копия шаблона, свободный текстовый блок, клик по макету с текстовыми элементами) | Текстовые блоки остаются отрисованными после добавления макета, исходные слайды целы, повторный вход сохраняет состояние. PASS (`1 passed in 14.04s` на stage) |
| EDITOR-TEMPLATE-LAYOUT-TEXT-BLOCKS-002 | Сценарий карточки целиком на stage: шаблон с 2–3 текстовыми слайдами → выход из режима создания → вход в редактирование → добавление макета | Текстовые блоки не исчезают на слайде, к которому добавлен макет. PASS — ручная проверка пользователя на stage (автоматизация сценария недостижима в headless) |

## Подтверждение и границы

Stage frontend: `e7dc4309fd74f6f78cc4d4e518bf2764f026f29f` (merge ветки
разработчика `t_28888_to_stage` в stage); backend: `01974fa8`. Маркер
развёрнутого бандла `Last hash: e7dc4309f` совпал со stage head; терминальный
build receipt к сборке stage пользователем не приложен, поэтому подтверждение
развёртывания сделано по runtime-маркеру.

Официальный прогон на stage: `1 passed in 14.04s`. Приёмка пользователя:
2026-10-26 после ручной проверки сценария карточки.

Автотест задачи находится в `slider-autotests/main` (коммит `47d194c`
«test: 28888 — макет в редакторе шаблонов сохраняет текстовые блоки»);
уникальных коммитов task-ветки не осталось.

Вне принятого объёма: точный creation-flow шаблона из макета с текстовыми
плейсхолдерами (в headless каталог макетов на стенде содержит один пустой
макет, плейсхолдеры не создаются); добавление второго/третьего макета с
текстом в creation-mode; репро на dev (в наших данных дефект подтверждался
разработчиками на dev-ветке `df505b25`); полный регресс редактора шаблонов.

## Повторный запуск и данные

Запуск: `TEST_ENV=stage`, `pytest tests/ui/test_editor_template_layout_text_blocks.py`
в task-worktree через официальный раннер `scripts/run-slider-qa-task-tests.mjs`
(нужны QA-lock, подтверждённая версия стенда и evidence-файл). Тест создаёт
и удаляет собственные данные, чужие шаблоны и презентации не изменяются.
Токены и содержимое исходных файлов в Git не включаются.

## Дополнительное принятое покрытие

Адресные проверки повторного добавления, удаления макета, reload и повторного
входа описаны в [актуальном test basis](../test-basis/editor-template-layout-add.md).
Они дополняют этот кейс; непроверенный ввод текста после работы с шаблоном
сохраняется отдельной строкой бэклога, а не становится PASS по приёмке задачи.

## Трассировка текущего требования

### TC-EDITOR-TEMPLATE-LAYOUT-TEXT-BLOCKS-001

Требование: `REQ-EDITOR-TEMPLATE-LAYOUT-TEXT-BLOCKS-001`; сценарий: `SCN-EDITOR-TEMPLATE-LAYOUT-TEXT-BLOCKS-001`.
Сверка source/collection 2026-11-19: **подтверждённое покрытие требования в указанном объёме**; нового runtime PASS нет.

Проверяется: Disposable template edit: добавленный текстовый layout отрисован, возврат на исходный слайд сохраняет seed text.

Точные nodes: `tests/ui/test_editor_template_layout_text_blocks.py::test_editor_template_layout_add_keeps_text_blocks_rendered[chromium]`.

[Подробный разбор и план](../gaps/requirements-without-scenarios-reconciliation.md#req-editor-template-layout-text-blocks-001).

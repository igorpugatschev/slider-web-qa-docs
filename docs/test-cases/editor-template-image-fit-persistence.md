# Режим вставки изображения в шаблоне

```yaml
freshness_status: accepted
freshness_provenance: stage-merge 97bf4e56d (build 01a1673c), целевой smoke и официальный прогон на stage, приёмка пользователя 2026-10-23
source: требование Bitrix; исходники slider-web-editor (ItemStore, ImageReplace); runtime olddev; приёмка пользователя
last_verified: 2026-10-23
acceptance_gate: задача принята пользователем 2026-10-23, автотесты доставлены в slider-autotests/main
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor / режим редактирования шаблона / изображение / параметр вставки / сохранение и повторный вход
manual_gap: обратное направление «Вмещение» → «Обычная вставка» на stage отдельным прогоном не проверялось; наследование режима новыми изображениями вне принятого объёма
requirement_history:
  - source_task: "28886"
    version: 1
    expected: изменение параметра вставки изображения в шаблоне сохраняется после выхода из режима редактирования и видно при повторном входе
```

## Принятый контракт

В режиме редактирования шаблона параметр вставки изображения относится к
выделенному элементу и имеет два состояния переключателя «Режим вставки
изображения»:

- «Обычная вставка» — `fitType = cover` (изображение заполняет область с обрезкой);
- «Вмещение» — `fitType = contain` (изображение вписывается целиком).

Выбранное значение сохраняется в данных шаблона при выходе из редактора и
отображается активным при повторном входе. Значение по умолчанию для
изображения — «Обычная вставка».

Oracle: `src/store/ItemStore.ts` (`updateFitType` пишет изменение в action
register как `cropImage`) и
`src/components/Editor/SideEditMenu/Items/ImageReplace.tsx`
(`COVER_TEXT = 'Обычная вставка'`, `CONTAIN_TEXT = 'Вмещение'`,
`activeValue = item.fitType`, `onChange → ItemStore.updateFitType`).

## Принятые проверки

Постоянная автоматизация в `slider-autotests/main`:
`tests/ui/test_editor_template_image_fit_persistence.py` (слой `stage_delta`,
маркер `ui`), два теста:

- `tests/ui/test_editor_template_image_fit_persistence.py::test_image_fit_option_persists_after_leaving_template[chromium]` —
  `TC-EDITOR-TEMPLATE-IMAGE-FIT-PERSIST`;
- `tests/ui/test_editor_template_image_fit_persistence.py::test_image_fit_option_is_visible_after_reentering_template[chromium]` —
  `TC-EDITOR-TEMPLATE-IMAGE-FIT-REENTER`.

| ID проверки | Исходные данные и действия | Ожидаемый и полученный результат |
| --- | --- | --- |
| TC-EDITOR-TEMPLATE-IMAGE-FIT-PERSIST | Собственная копия шаблона с изображением: открыть шаблон в редакторе, выделить изображение, раскрыть «...», убедиться, что активна «Обычная вставка», переключить на «Вмещение», выйти из редактора | Переключатель показывает «Вмещение»; серверные данные шаблона содержат `fitType = contain` для этого элемента. PASS |
| TC-EDITOR-TEMPLATE-IMAGE-FIT-REENTER | После предыдущего шага снова открыть тот же шаблон и выделить то же изображение | В панели «Изображение» активна «Вмещение» (`aria-pressed = true`); значение не откатилось к «Обычной вставке». PASS |

## Подтверждение и границы

Stage frontend: `97bf4e56d846d078692b458126025005c5747dad` (merge ветки задачи
в stage); backend: `01974fa8`. Сборка: `01a1673c-77ae-7cbc-8dd8-27d2f3703acc`
(код завершения 0). Маркер развёрнутого бандла `Last hash: 97bf4e56d` совпал с
stage head.

Официальный прогон на stage: `2 passed in 161.27s`. Дополнительно тот же
сценарий проверен ручным пробником до официального прогона; результаты
совпали. Коммит доставки автотестов в main: `a501f3a`.

Расхождений между требованием и наблюдаемым поведением не осталось.
Вне принятого объёма: обратное переключение «Вмещение» → «Обычная вставка»
на stage отдельным прогоном не выполнялось; наследование режима вставки
новыми изображениями и элементами шаблона не проверялось, норма в требовании
не зафиксирована.

## Повторный запуск и данные

Запуск: `TEST_ENV=stage`, `pytest tests/ui/test_editor_template_image_fit_persistence.py`
в task-worktree через официальный раннер `scripts/run-slider-qa-task-tests.mjs`
(нужны QA-lock, подтверждённая версия стенда и evidence-файл). Тест создаёт
копию реального шаблона и удаляет её после проверки; оригиналы не меняются.
Токены и содержимое шаблонов в Git не включаются.

## Трассировка текущего требования

### TC-EDITOR-TEMPLATE-IMAGE-FIT-PERSISTENCE-001

Требование: `REQ-EDITOR-TEMPLATE-IMAGE-FIT-PERSISTENCE-001`; сценарий: `SCN-EDITOR-TEMPLATE-IMAGE-FIT-PERSISTENCE-001`.
Сверка source/collection 2026-11-19: **частичное покрытие требования**; нового runtime PASS нет.

Проверяется: Исходный cover control, смена на contain, persisted contain после выхода и UI после повторного входа.

Остаток: Обратное contain→cover с exit/read-back/re-entry отсутствует; fixture может skip при отсутствии исходного шаблона.

Точные nodes: `tests/ui/test_editor_template_image_fit_persistence.py::test_image_fit_option_is_visible_after_reentering_template[chromium]`, `tests/ui/test_editor_template_image_fit_persistence.py::test_image_fit_option_persists_after_leaving_template[chromium]`.

[Подробный разбор и план](../gaps/requirements-without-scenarios-reconciliation.md#req-editor-template-image-fit-persistence-001).

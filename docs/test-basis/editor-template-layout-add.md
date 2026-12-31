# Добавление макета в редакторе шаблона: сохранность текстов

```yaml
freshness_status: accepted
freshness_provenance: целевой stage-regression и явная приёмка пользователем
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: ТЗ Bitrix 28888, критерии приёмки; UI и независимый API read-back; исходники как supporting evidence
last_verified: 2026-10-26
acceptance_gate: пользователь принял 28888 после stage-regression 4/4 PASS
test_surface: editor / режим редактирования шаблона / добавление и удаление макета / сохранность текстов / reload
manual_gap: ввод текста в обычной презентации после работы с шаблоном; точный UI creation-flow шаблона и полный регресс Редактора
```

## Требование и границы

[Карточка 28888](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28888/)
требует: после добавления макета слайда в редакторе шаблона текстовые блоки
исходного слайда продолжают отображаться; остальные слайды отображаются корректно.
Источник ожидаемого результата — ТЗ, а не текущее поведение исходников.

Четыре принятые проверки дополняют
[ранее принятый кейс](../test-cases/editor-template-layout-text-blocks.md),
не переписывая его фактическую историю. Тесты создают собственный шаблон из
трёх слайдов с двумя текстовыми блоками на каждом через API, затем выполняют
операции в UI редактора шаблона. Это не доказательство UI creation-flow шаблона
из карточки; такой flow ранее проверялся пользователем отдельно.

## Принятая автоматизация

Файл в `slider-autotests/main`: `tests/ui/test_editor_template_layout_add.py`.
Первичный слой UI с API read-back сохранения; классификация `stage_delta`.

| Проверяемое поведение | Постоянный узел |
| --- | --- |
| Добавление макета сохраняет текст исходного слайда и отображает текст нового | `tests/ui/test_editor_template_layout_add.py::test_template_layout_add_keeps_original_slide_text[chromium]` |
| Повторное добавление макета не скрывает тексты исходных и новых слайдов | `tests/ui/test_editor_template_layout_add.py::test_template_layout_add_twice_keeps_slide_texts[chromium]` |
| Удаление добавленного слайда сохраняет состав, порядок, нумерацию и тексты оставшихся слайдов | `tests/ui/test_editor_template_layout_add.py::test_template_layout_delete_keeps_remaining_slide_texts[chromium]` |
| Reload и повторный вход в редактор шаблона сохраняют добавленный слайд и его текст | `tests/ui/test_editor_template_layout_add.py::test_template_layout_survives_reload_and_reentry[chromium]` |

Изменения сохраняются в JSON презентации и проверяются независимым чтением
`POST /api/rest_presentation` с `mode: get`. Собственные фикстуры удаляются
штатным teardown. Отдельный exact-ID read-back удаления в run evidence не собран;
полное отсутствие оставшихся тестовых данных не заявляется.

## Подтверждение приёмки

Последний HEAD ветки разработчика `t_28888_to_stage` —
`5130e09bb9745b0526729544b55071b07b0e835f` — включён в stage
`3d165cc2d4b4c19a28b3228b96f32b5a14f16022`. Backend:
`01974fa8863475fdada9650ae0f49a2e94d83e50`.
Terminal build: `01a17725-ffce-7365-91de-c97a0d048242`.
На подтверждённой версии выполнены 4/4 проверки, 270,29 с,
Playwright Chromium headless; runtime marker до и после — `3d165cc2d`.
Пользователь принял результат, не закрывая непроверенные сценарии.

Ввод текста в обычной презентации после операции с шаблоном остаётся OPEN:
`TEMPLATE-POST-LAYOUT-TEXT-INPUT` в
[бэклоге](../gaps/automation-backlog.md#редактор-шаблонов--ввод-текста-после-добавления-макета).
Принятый результат не означает полный регресс всех режимов и браузеров.

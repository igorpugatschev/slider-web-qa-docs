# Сохранение старых текстовых блоков и восстановление локальных правок

```yaml
freshness_status: accepted
freshness_provenance: stage c9f1bb6f1; legacy matrix 8 PASS; clipboard sanitizer 3 PASS; automation main ab94a2d
source: Bitrix requirement and reproduction attachments; independent runtime readback
last_verified: 2026-09-08
acceptance_gate: accepted; BUG-28564-LEGACY-TITLE-DIV-SAVE исправлен и переведён в обязательный PASS
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor-text / save / reload / local recovery
manual_gap: none within this scope
requirement_history:
  - source_task: "28560"
    version: 1
    expected: старая презентация сохраняется и позволяет выйти без ошибки сериализации
  - source_task: "28564"
    version: 2
    expected: legacy HTML нормализуется и сохраняется; многострочный title не теряет строки после редактирования и reload
```

## Принятый функциональный контракт

Ретест задач 28564/28568/28596 на Editor
`a3b820eb59e92775cea30d60d6e9313a22db3198`: aggregate
**14 PASS / 1 strict XFAIL** за 277.30с, без ошибок авторизации и cleanup.
Семь классов legacy HTML корректно отображаются, нормализуются и сохраняются.
Исправление многострочного legacy title повторно проверено на Editor
`c593f6cd8cc110fd0ea2859e13c37d160c25dcbb`: product unit **24/24 PASS**,
legacy HTML matrix **7/7 PASS**, точечный UI-регресс и соседняя миграция
**2/2 PASS**.

Ретест хотфикса07.09: **11/11 PASS за262.75с** на Editor
`05d80881751b231640b50550de946c362683e21d`. Постоянные тесты не менялись.
Результат относится к указанным ниже пяти функциям, не ко всему Editor.
Прежние сведения об исправлении подготовки и baseline ниже — исторические.

Editor открывает старые презентации с пустыми текстовыми подсказками, позволяет
выйти без изменений и сохранить отредактированный текст. После повторного
открытия и перезагрузки сохраняются текст, соседние подсказки, состав объектов
и макеты презентации. Внутренние ссылки на DOM не попадают в сериализуемые
данные; пользовательские гиперссылки не теряются.

Rich-text вставка из Word/HTML проверяется на пользовательской границе clipboard:
Редактор получает одновременно `text/html` и `text/plain`, нормализует `&nbsp;`
и служебную Word-разметку, не выполняет `script`/event handlers и сохраняет
безопасную модель после reload. Строка `&nbsp;`, специально записанная напрямую
в presentation JSON, является обычным literal test data и не доказывает ошибку
санитизации.

Незавершённая правка, которую Editor успел сохранить локально, восстанавливается
после reload и синхронизируется с сервером. Успешное серверное сохранение очищает
локальную копию: повторная синхронизация при каждом reload не обязательна.

## Исполняемое покрытие

Все функции находятся в `slider-autotests/tests/ui/test_editor_text_blocks.py`.

| Кейс | Условия и ожидаемый результат | Автотест |
| --- | --- | --- |
| TEXT-SAVE-01 | Выход без изменения старых пустых title/main блоков доступен | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-array-title-plain]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-array-main-html]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-json-string-title-plain]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-json-string-main-html]` |
| TEXT-SAVE-02 | Изменение title с plain-подсказкой сохраняется | та же функция: `title-plain` |
| TEXT-SAVE-03 | Изменение main с HTML-подсказкой сохраняется | та же функция: `main-html` |
| TEXT-SAVE-04 | templateList массив/JSON-строка сохраняется | та же функция: 4 комбинации |
| TEXT-SAVE-05 | Legacy HTML восстанавливается и сохраняется после редактирования | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_value_migrates_on_edit_and_save[chromium]` |
| TEXT-SAVE-06 | Старый doc со строковым content восстанавливается; вход проверяется в контексте без старого IDB draft | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_doc_string_content_is_repaired[chromium]` |
| TEXT-SAVE-07 | HTTPS, mailto, tel, FTP сохраняются после server readback и reload | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_link_popover_saves_link_for_selected_text[chromium-https]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_link_popover_saves_link_for_selected_text[chromium-mailto]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_link_popover_saves_link_for_selected_text[chromium-tel]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_link_popover_saves_link_for_selected_text[chromium-ftp]` |
| TEXT-SAVE-08 | Созданная через UI локальная правка восстанавливается из IDB и синхронизируется с сервером | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_pending_local_edit_recovers_and_syncs[chromium]` |
| TEXT-SAVE-09 | Неизменённая соседняя подсказка не теряется | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-array-title-plain]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-array-main-html]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-json-string-title-plain]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_placeholders_save_exit_and_reload[chromium-json-string-main-html]` |
| TEXT-SAVE-10 | Состав объектов и их IDs не меняются | та же функция |
| TEXT-SAVE-11 | После выхода презентация открывается повторно | та же функция |
| TEXT-SAVE-12 | Синхронизированный черновик переживает вторую перезагрузку | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_pending_local_edit_recovers_and_syncs[chromium]` |
| TEXT-SAVE-13 | Legacy HTML: trailing/internal `br`, `div`, пустые блоки и inline-начертания нормализуются и сохраняются | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-trailing-br]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-internal-br]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-div-wrapper]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-prefix-div]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-empty-div-br]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-inline-marks]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-nested-title-div]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_legacy_html_matrix_is_normalized_and_persists[chromium-literal-nbsp-text]` — 6 PASS |
| TEXT-SAVE-14 | Legacy title `<div>Top</div><div>Bottom</div>` не теряет вторую строку после входа в редактирование, blur, save и reload | та же функция, `nested-title-div` — PASS; регресс `BUG-28564-LEGACY-TITLE-DIV-SAVE` |
| TEXT-SAVE-15 | Word/HTML clipboard payload очищается от Mso metadata и active content; текст сохраняется и остаётся безопасным после reload | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_rich_clipboard_html_is_sanitized_and_persists[chromium-word-nbsp-and-mso-markup]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_rich_clipboard_html_is_sanitized_and_persists[chromium-html-inline-formatting]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_rich_clipboard_html_is_sanitized_and_persists[chromium-active-content]` — 3 PASS |

Пятнадцать строк выделяют проверяемые утверждения. Модель контрольного прогона
содержит 8 состояний и 9 переходов. Число запусков не является количеством переходов.
Методы: классы эквивалентности, состояния clean/dirty/pending/persisted,
граница пустого текста, неизменность соседних данных, отрицательная проверка
циклических ошибок, независимое серверное чтение.

Восстановление IDB проверяется без прямой записи тестом в локальную БД:
текст вводится через UI, запрос сохранения временно ограничен тестовым браузером,
локальная запись читается, затем ограничение снимается. Кейс не доказывает все
варианты offline/conflict/HTTP-error UX.

Подготовка ждёт ответ исходного сохранения и завершение очистки локальной БД.
Разрешение сохранения возвращается после начала загрузки нового документа:
ожидается ответ именно с восстановленной правкой, а не соседний autosave.
Исправленная проверка выдержала 10 последовательных запусков, затем общий
прогон 11/11. Первоначальный aggregate 10 PASS / 1 timeout сохранён как
невалидный из-за гонки подготовки теста, а не как дефект Editor.

## Границы результата

Тестовый стенд: olddev, headless Chromium, один worker, отдельные disposable
презентации с обязательным cleanup. Product stage:
`4e6dc37f24f38c9732fe8bba2611f7fb15c6b6a4`; Flask stage
`88270e94b3ac3d89ec6c9b6428fc50ff75c2658e`.

Полный исходный набор из HAR/JSON дополнительно проверен временной пробой:
1 слайд, 4 объекта и 25 макетов, включая пустой. В постоянных тестах используются
синтетические данные без пользовательских файлов и секретов.

Контрольная проба исходного JSON прошла за 53.51s. Прочитаны 26 комментариев,
HAR/LOG и просмотрены оба видео воспроизведения. Новых подтверждённых дефектов
в этом scope нет. Два сообщения 404 при открытии исходного JSON повторяют
прежнее наблюдение; адрес ресурса не установлен, отсутствие всех ошибок консоли
не заявляется. Циклическая ошибка сериализации не воспроизводится.

Figma не задаёт критерии этой правки: ссылка была ошибочно унаследована из другой
задачи и исключена по уточнению пользователя. Полный функционал текстового
редактора, конфликт устройств, экспорт и браузерная матрица здесь не заявляются.

## Исправленный регрессионный дефект

`BUG-28564-LEGACY-TITLE-DIV-SAVE` ранее приводил к потере строки `Bottom` у
старого заголовка `<div>Top</div><div>Bottom</div>`. На stage `c593f6cd` обе
строки сохраняются после входа в редактирование, добавления текста,
обязательного blur, серверного сохранения, повторного открытия и reload.
Строгий `XFAIL` и временная ветка обработки дефекта удалены: возврат потери
строки теперь является обычным падением обязательного regression-теста.

Актуальная автоматизация интегрирована в `slider-autotests/main`, merge commit
`ab94a2d`.
Технический порядок воспроизведения проверки:
`slider-autotests/docs/ui/editor-text-persistence-testing.md`.

# Окно ошибки при вставке изображения неподдерживаемого формата

```yaml
document_kind: accepted-test-contract
freshness_status: accepted
freshness_provenance: принятый stage, UI-прогон на задеплоенной сборке, независимое серверное чтение состава слайда
owner_role: QA/SDET Test Design Owner
reviewer_role: Product Owner
review_due: NEEDS_OWNER_DECISION
source: карточка и комментарии Bitrix, макет Figma, runtime stage
last_verified: 2026-10-28
acceptance_gate: пользовательская приёмка 2026-10-28 и команда доставки тестов в main
test_surface: Editor / медиа / обычная вставка изображения и загрузка через библиотеку
manual_gap: перетаскивание файла в пустую папку библиотеки без системного диалога файлов в принятый объём не входило
requirement_history:
  - source_task: "28394"
    version: 1
    expected: окно ошибки соответствует макету Figma, появляется при обычной вставке и при загрузке в библиотеку неподдерживаемого или повреждённого изображения
```

## Принятый контракт и автоматизация

| Requirement / Test case | Проверка и ожидаемый результат | Автоматизация в slider-autotests/main |
| --- | --- | --- |
| REQ-EDITOR-IMAGE-UPLOAD-ERROR-LOCAL-001 / TC-EDITOR-IMAGE-UPLOAD-ERROR-LOCAL-001 | Обычная вставка неподдерживаемого файла и повреждённого изображения показывает окно ошибки загрузки с перечнем поддерживаемых форматов; после закрытия окна содержимое слайда не меняется. | `tests/ui/test_editor_image_upload_error_modal.py::test_local_image_upload_shows_error_modal[chromium-unsupported_qa.txt]` |
| REQ-EDITOR-IMAGE-UPLOAD-ERROR-LIBRARY-001 / TC-EDITOR-IMAGE-UPLOAD-ERROR-LIBRARY-001 | Загрузка неподдерживаемого файла через облако в шапке библиотеки показывает то же окно ошибки; файл не добавляется, состав элементов слайда не меняется. | `tests/ui/test_editor_image_upload_error_modal.py::test_library_image_upload_shows_error_modal[chromium]` |

Принятая версия автотестов: [slider-autotests/main, 7f58daa8ad05b986ab9d78bd4d6bce16ace60bed](https://gitlab.example.internal/pugachevigor/slider-autotests/-/commit/7f58daa8ad05b986ab9d78bd4d6bce16ace60bed). Покрытие остаётся в слое stage_delta; production/release verification этой приёмкой не заявляется.

## Тестовые данные и шаги

Для обычной вставки используется текстовый файл с расширением, не входящим в поддерживаемые, и повреждённое изображение с расширением png. Для библиотеки — тот же неподдерживаемый файл, выбираемый через системный диалог, который открывает облачный элемент в шапке библиотеки.

Ожидаемое окно содержит заголовок об ошибке загрузки, перечень поддерживаемых форматов изображений и кнопку подтверждения. Проверяется появление окна, читаемость перечня форматов и закрытие окна; отдельно сравнивается состав элементов слайда до и после неудачной загрузки — он должен остаться неизменным.

Для обеих точек входа предусмотрены негативные ожидания: отсутствие окна ошибки и появление изображения на слайде считаются нарушением контракта.

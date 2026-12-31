# Настройки стиля презентации: принятый регресс 28490

```yaml
document_kind: feature-test-basis
freshness_status: accepted
freshness_provenance: Bitrix 28490, Editor source, olddev runtime and explicit user acceptance
owner_role: QA/SDET Feature Owner
reviewer_role: QA Lead
review_due: 2026-12-07
source: Bitrix 28490; slider-web-editor; olddev
last_verified: 2026-09-07
acceptance_gate: explicit user acceptance
product_stage_sha: 6fb15bb38a7af49ae6f4c00af82b40e7abb9d489
snapshot_role: accepted-stage
slider_autotests_main_sha: 60e0145
test_surface: presentation style settings, global typography, template outline and theme palette persistence
manual_gap: exhaustive palette coverage across every style category is not claimed
```

Задача 28490 принята пользователем 07.09.2026. Исправления автотестов
интегрированы в `slider-autotests/main`, commit `60e0145`.
Проверяемое окружение: olddev, Editor stage
`6fb15bb38a7af49ae6f4c00af82b40e7abb9d489`, Google Chrome, один worker.

## Проверенное покрытие

Один итоговый запуск четырёх сценариев: **4 PASS за 103.14 с**, без
FAIL, XFAIL, пропусков и ошибок завершения. Отчёт запуска в рабочей копии
фреймворка: `.reports/28490-working-tests.xml` (локальный технический артефакт).

| Проверка | Постоянный тест в `tests/ui/` |
| --- | --- |
| Открытие настроек не изменяет данные уже открытой презентации и не запускает сохранение | `tests/ui/test_editor_theme_settings.py::test_global_style_settings_opens_virtual_page_without_presentation_mutation[chromium]` |
| Размер шрифта таблицы меняется через глобальные настройки и сохраняется | `tests/ui/test_editor_tables_formatting_persistence.py::test_editor_global_table_font_size_updates_existing_table_and_persists[chromium]` |
| Пунктирная рамка шаблонного текста сохраняется после изменения глобального шрифта и перезагрузки | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_global_font_update_preserves_template_dashed_outline[chromium]` |
| Изменение цвета палитры обновляет связанный цвет текста и сохраняется после перезагрузки | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_theme_palette_color_updates_inline_color_and_persists[chromium]` |

## Уточнения к воспроизводимости

- Снимок для проверки открытия настроек делается после первоначальной загрузки
  Editor: обработка исходной презентации не относится к открытию настроек.
- После подготовки шаблонного объекта через API проверяется серверное состояние.
  Editor открывается в свежем контексте без прежней IndexedDB: локальная копия
  иначе может перекрыть подготовленные серверные данные.
- Пункт меню выбирается по точному видимому тексту, без принудительного клика.
- Проверки рамки и изменений данных обязательны. Ссылки Allure на замечания
  не заменяют утверждения теста и не являются доказательством PASS.

## Границы результата

Четыре сценария не доказывают перебор всех цветов и добавление нового цвета
во всех категориях настроек: заголовок, основной текст, списки, таблицы,
диаграммы и остальные пункты. Такая полная автоматизация в этом результате
не заявляется. Приёмка пользователем и объём автоматизированного покрытия
учитываются раздельно.

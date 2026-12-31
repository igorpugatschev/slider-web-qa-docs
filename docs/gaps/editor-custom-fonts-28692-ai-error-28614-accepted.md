# Шрифты редактора (28692) и окно ошибки генерации (28614): задачи приняты

```yaml
freshness_status: accepted
freshness_provenance: пользовательская приёмка 18.09.2026; targeted runtime PASS на olddev; ручные проверки пользователя пройдены без ошибок
normative_oracle: true
owner_role: QA/SDET Feature Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: Bitrix 28692 и 28614; чаты задач; Figma 14512-98114; уточнения пользователя
last_verified: 2026-09-18
product_stage_sha: aa325f32a (slider-web-editor stage, merge t_28614 и hotfix/t_28692)
flask_stage_sha: fc737e825
acceptance: ACCEPTED
product_verdict: PASS
automation_integration: merged-and-pushed
slider_autotests_main_sha: c92ce96
```

## Что приyнято

Пользователь принял обе задачи и подтвердил, что ручные проверки прошли без
ошибок. Продуктовый вердикт — PASS по обеим.

## 28692 — некорректная прогрузка шрифтов

Фикс: если шрифт не загрузился из IndexedDB, запись удаляется и шрифт
перечитывается с сервера (`FileStore.recoverUserFont`, вызов из
`loadRemainingFonts`).

Проверено на stage автоматизацией:

| Сценарий | Node | Результат |
| --- | --- | --- |
| Загрузка своего шрифта в настройках стиля презентации | `tests/ui/test_editor_custom_fonts.py::test_custom_font_upload_apply_and_persist[chromium]` | PASS |
| Применение к стилю «Основной текст» и отражение в превью | там же | PASS |
| Сохранение (read-back через приложение) | там же | PASS |
| Удаление шрифта из настроек | там же | PASS |
| Регресс фикса: повреждённый в IDB шрифт (548 байт) восстанавливается после перезагрузки | `tests/ui/test_editor_custom_fonts.py::test_custom_font_broken_idb_is_recovered_after_reload[chromium]` | PASS |

Известный дефект: ошибки консоли при загрузке OTF-шрифта и последующей «Отмене»
настроек. Причина — обновление API, исправление вынесено в другую задачу.
Зафиксирован как strict XFAIL:
`tests/ui/test_editor_custom_fonts.py::test_otf_font_console_is_clean_after_cancel[chromium]`,
`issue_id: BUG-28692-OTF-CONSOLE-AFTER-CANCEL`, severity P3,
`release_decision: awaiting-fix`. Дефект не блокирует выпуск.

## 28614 — окно ошибки при генерации изображения

Фикс: модель отклонила сам промпт (`invalid_request_error`) — клиент показывает
окно ошибки и блокирует отправку до правки промпта.

Проверено на stage автоматизацией:

| Сценарий | Node | Результат |
| --- | --- | --- |
| Окно с точным текстом «Произошла ошибка генерации. Пожалуйста, измените промпт» | `tests/ui/test_ai_contracts.py::test_editor_image_ai_prompt_rejection_locks_submit[chromium]` | PASS |
| Кнопка отправки disabled до правки промпта, после правки активна | там же | PASS |
| Соответствие макету 14512-98114: Manrope 12/400, заливка `#1A1A1B` c opacity 0.6 | там же (computed styles) | PASS |

Ручная проверка реального отклонения промпта моделью (цензурный текст в автотестах
не используется) вынесена в пакет ручного контроля.

## Непокрытые сценарии

Записаны в очередь автоматизации: [automation-backlog.md](automation-backlog.md).

- шаблон: кастомный шрифт сохраняется в шаблоне и наследуется новыми
  презентациями (шаблон открывается по `/dashboard/edit_web_template`);
- PPTX с кастомным шрифтом: при импорте шрифт не подменяется системным, в
  настройках доступны изменение и удаление;
- кросс-браузерность: Яндекс и EDGE (Chromium-каналы) и Windows — отдельный
  раннер;
- расширение регресса IDB: недоступный на сервере шрифт и несколько семейств.

## Ручные проверки

Пользователь выполнил ручные проверки по обеим задачам без ошибок. Пакеты
ручного контроля остаются в рабочей области агента (ignored `.reports/`) и в
командную базу не переносятся.

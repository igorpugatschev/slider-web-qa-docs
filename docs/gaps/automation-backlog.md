# Бэклог автоматизации

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: normalized accepted automation backlog
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: automation backlog and hardening roadmap
manual_gap: priorities require regular sync after accepted tasks and product decisions
```

> **Итоговая reconciliation:** текущий Controller arbitration принял product
> behavior для `55/61` baseline rows. Все wave-local границы `product
> acceptance = 0/61` ниже сохранены как исторические
> `SUPERSEDED_FOR_CURRENT_TOTAL`. Закрытие product acceptance не закрывает
> automation backlog без точного permanent pytest node; automation credit
> учитывается отдельно.

> Обновлено: 2026-07-02. Приоритизация построена на Socraticode, runtime-доказательствах и карте покрытия.

## Сверка текущих ссылок и открытый реестр

[План устранения пробелов автоматизации](automation-reconciliation-plan.md)
содержит построчную классификацию всех 219 кейсов (115 + 59 + 45):
45 подтверждённых связей с тестами, 174 открытых записи. В последних 104
подтверждены 4 связи; 55 пробелов уточнены, 45 устаревших контрактов требуют
решения по oracle. Статусы связанных 26922/26690/28728 — completed; это
не закрывает пробелы автоматизации или исторический дефект без ретеста. Различаются неполная трассировка/частичное покрытие,
явный пробел автоматизации и устаревший контракт удалённого API. План не
закрывает пробелы и не создаёт product PASS.

[Внутренние расследования QA](analyst-questions.md) связывают 10 oracle gaps и 45 legacy
контрактов с проверенными внешними источниками: 16 объединённых обращений
по 10 областям, все 55 исходных спорных частей остаются OPEN; платность экспорта подтверждена отдельно. Тесты не подгоняются под source.

## Конверсия диаграмм — спорный соседний xfail

- **ID:** CHART-CONVERSION-ROUNDTRIP-TRIAGE; статус **OPEN**, приоритет P1.
- **Владелец:** QA/SDET; review — QA Lead, при подтверждении дефекта — Editor.
- **Связь:** [принятый основной объём 26714](../test-basis/editor-chart-conversion-axes.md).
- **Основание:** `BUG-26714-2` из комментария 1046654; пользователь не воспроизвёл
  симптом вручную (1046856, 1046888). Исторический `known_issues`/strict xfail
  сохранён; основной PASS задачи этот сигнал не закрывает.
- **Доработка:** независимо пройти «гистограмма → круговая → гистограмма»
  на собственной презентации и подтверждённом SHA. Проверить корректность
  выбора категории/варианта и реальное применение типа, исключить ошибку
  локатора/данных и клик по ещё не обновлённой категории; сравнить числа,
  подписи, видимый результат и сохранённый JSON до/после и после reload.
- **Критерий закрытия:** воспроизводимый ручной сценарий и классификация
  `PRODUCT_BUG`, `TEST_BUG`, `FIXED` либо явный blocker с evidence. Для изменения
  xfail нужен адресный retest; отсутствие воспроизведения в старом комментарии
  само по себе не доказывает исправление. Реализация/запуск triage здесь не назначены.

## Редактор шаблонов — ввод текста после добавления макета

- **ID:** TEMPLATE-POST-LAYOUT-TEXT-INPUT.
- **Статус:** OPEN, приоритет P1; владелец QA/SDET, review — QA Lead.
- **Связь:** задача 28888, [принятый объём](../test-basis/editor-template-layout-add.md).
- **Пробел:** добавление/удаление макета и сохранность текстов проверены, но
  ввод текста в обычной презентации именно после работы с шаблоном не проверялся.
  Приёмка задачи этот сценарий в PASS не переводит; продуктовый дефект не заявлен.
- **Доработка:** создать собственный шаблон с текстом, добавить макет штатным UI,
  выйти и открыть собственную обычную презентацию; установить каретку, ввести
  отличимый текст и проверить фокус, отсутствие исчезновения/дублирования текста,
  сохранение, независимый read-back и reload. Фикстуры изолировать, удалить
  только созданные копии и подтвердить cleanup.
- **Критерий закрытия:** сценарий воспроизводим вручную, oracle связан с
  требованием сохранности/редактируемости текста; выполнен на подтверждённом
  candidate без подмены UI вызовами обработчиков, результат и точный тестовый
  узел либо обоснованный manual-only статус приняты QA Lead. До исполнения
  статус не менять; реализация и запуск здесь не разрешаются автоматически.

## Массовое редактирование фигур — открытые пробелы покрытия

Связь: задача 28590, [принятый объём и автоматизация](../test-basis/editor-bulk-shape-editing.md).
Пользователь принял результат целевого stage-regression с сохранением этих
пробелов в бэклоге. Все строки ниже имеют статус **OPEN**: это недостаток
проверок, а не подтверждённый дефект продукта. Владелец — QA/SDET;
очередность выполнения согласуется с QA Lead. Новые проверки этим документом
не запускаются. Для мутаций нужны собственные копии презентаций и cleanup.

| ID | Приоритет | Что доработать | Критерий закрытия |
| --- | --- | --- | --- |
| BULK-GROUP-BOOLEAN | P1 | Группировка и boolean-операции из быстрого меню двух фигур с текстом | UI-действие достижимо; группировка сохраняет оба объекта; вычитание и исключение дают ожидаемый геометрический результат; сохранение и повторное открытие подтверждены. Переиспользовать существующее boolean-покрытие, не дублировать его без отдельного риска. |
| BULK-MENU-ANCHORS | P1 | Выравнивание объектов, «…» и привязка поповеров к кнопкам при мультивыборе | Поповеры открываются у соответствующих кнопок и не перекрывают целевые действия; выравнивание применяется к выбранным объектам; «…» открывает нужные свойства. Проверить типовой viewport и положение у края холста. |
| BULK-SIDE-TITLES | P2 | Заголовки бокового меню при одиночном и множественном выборе | Адресно проверить «Фигура», «Фигуры», «Текстовые блоки» и смешанный выбор по актуальному принятому требованию; source использовать только для локализации. |
| BULK-VARIANTS | P2 | Другие сочетания объектов и типографики | Минимальные представительные сочетания: 3+ объекта, разное исходное форматирование, фигуры с текстом/без текста, текстовые объекты; изменения только выбранных целей, сохранение/reload и неизменность контрольного объекта. Дополнить Manrope regular другим семейством/начертанием; не раздувать полный декартов набор. |
| BULK-VISUAL | P2 | Полная визуальная сверка меню с актуальным макетом карточки | Сверить порядок, состав и существенную геометрию контролов с изображением в ТЗ и уточняющим комментарием; сохранить visual evidence отдельно от функциональных assertions. Противоречия источников согласовать до verdict. |

## Закрытые conversion gaps — Wave1 2026-08-10

Эти пять строк удалены из missing-node очереди, но не из product/readiness
ограничений. Закрыт только разрыв между принятой runtime-характеризацией и
постоянным `stage_delta` node.

| Baseline row | Закрывающий node | Статус backlog | Незакрытая граница |
| --- | --- | --- | --- |
| `BE-T02` | `tests/test_export_input_contracts.py::test_export_malformed_bearer_returns_typed_401_without_attachment` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `BE-T03` | `tests/test_export_input_contracts.py::test_export_authenticated_get_without_id_returns_404_without_attachment_or_mutation` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `BE-T13` | `tests/test_export_input_contracts.py::test_export_post_returns_explicit_outdated_403_without_artifact_or_source_mutation` | `CLOSED_PERMANENT_CHARACTERIZATION` | `403` не current product contract |
| `BE-T16` | `tests/test_export_input_contracts.py::test_convertor_rejects_wrong_extension_before_parser_and_creation` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `DASH-AUTH-T02` | `tests/test_dashboard_session_identity.py::test_valid_session_returns_same_sanitized_identity_once` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |

`BE-T10` не относится к Wave1: он остаётся `RETRACTED / INVALID_EXPECTED_BEHAVIOR`,
а число подтверждённых дефектов остаётся `0`.

## Закрытые conversion gaps — Wave2 2026-08-10

| Baseline row | Закрывающий node | Статус backlog | Незакрытая граница |
| --- | --- | --- | --- |
| `DASH-PRES-T10` | `tests/ui/test_dashboard_presentation_contracts.py::test_open_exact_owned_presentation_card[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `DASH-PRES-T12` | `tests/ui/test_dashboard_presentation_contracts.py::test_escape_cancels_owned_card_rename_without_persistence[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `DASH-PRES-T13` | `tests/ui/test_dashboard_presentation_contracts.py::test_whitespace_blur_restores_owned_card_without_rename[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `DASH-PRES-T14` | `tests/ui/test_dashboard_presentation_contracts.py::test_utf16_title_boundaries_cancel_without_rename[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `DASH-PRES-T16` | `tests/ui/test_dashboard_presentation_contracts.py::test_owned_presentation_duplicate_has_exact_identity_and_inventory_delta[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |

Wave2 не меняет runtime terminal ledger и не добавляет product acceptance или
подтверждённые дефекты.

## Закрытые conversion gaps — Wave3 2026-08-10

| Baseline row | Закрывающий node | Статус backlog | Незакрытая граница |
| --- | --- | --- | --- |
| `HIST-T02` | `tests/ui/test_editor_history_regression.py::test_public_text_creation_registers_one_reversible_history_action[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `HIST-T04` | `tests/ui/test_editor_history_regression.py::test_new_public_edit_after_undo_truncates_redo_branch[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `HIST-T07` | `tests/ui/test_editor_history_regression.py::test_undo_removes_exact_created_text_identity[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `HIST-T09` | `tests/ui/test_editor_history_regression.py::test_redo_restores_exact_pre_undo_text_identity[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `HIST-T16` | `tests/ui/test_editor_history_regression.py::test_undo_redo_preserves_exact_text_item_snapshot[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |

Wave3 не меняет runtime terminal ledger, product acceptance или число
подтверждённых дефектов.

## Закрытые conversion gaps — Wave4 2026-08-10

| Baseline row | Закрывающий node | Статус backlog | Незакрытая граница |
| --- | --- | --- | --- |
| `HIST-T01` | `tests/ui/test_editor_history_regression.py::test_hydrated_editor_has_exact_disabled_history_baseline[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `HIST-T08` | `tests/ui/test_editor_history_regression.py::test_disabled_undo_has_no_activation_or_persistence_effect[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `HIST-T10` | `tests/ui/test_editor_history_regression.py::test_one_text_transaction_round_trips_without_api_mutation[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `HIST-T40` | `tests/test_editor_history_cleanup_contract.py::test_owned_history_presentation_cleanup_is_exact_and_fail_closed` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61`; core `POST /api/rest_presentation` |

Wave4 не меняет runtime terminal ledger, product acceptance или число
подтверждённых дефектов.

## Закрытые conversion gaps — Wave5 2026-08-10

| Baseline row | Закрывающий node | Статус backlog | Незакрытая граница |
| --- | --- | --- | --- |
| `AIP-T01` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_presentation_entry_opens_exact_idle_form_without_generation[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61`; superseded literal `Ai` остаётся `NON_CURRENT_ATTRIBUTION_GAP`, не bug |
| `AIS-T01` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_slide_entry_opens_exact_idle_form_without_generation[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `AIS-T02` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_slide_multiline_whitespace_click_is_suppressed_without_generation[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |

Wave5 не меняет runtime terminal ledger, product acceptance или число
подтверждённых дефектов. Закрыты только три conversion gaps до постоянных
`stage_delta` nodes; cumulative permanent transition nodes — `22`.

## Conversion status — Wave6 2026-08-10

| Baseline row | Закрывающий node / blocker | Статус backlog | Незакрытая граница |
| --- | --- | --- | --- |
| `BE-T21` | `tests/test_export_input_contracts.py::test_pptx_to_pdf_get_exposes_exact_required_multipart_form` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61`; conversion/download не входят в oracle |
| `DL-T07` | `tests/ui/test_dashboard_plan_role_guards.py::test_free_no_team_public_templates_match_api_multiset_or_empty_terminal[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61`; покрыт только exact Free + NO_TEAM context |
| `DL-T13` | `tests/ui/test_auth_flow.py::test_test_account_login_profile_dashboard_and_public_logout[chromium]` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61` |
| `DL-T06` | permanent selector отсутствует | `NON_CURRENT_FIXTURE_TEST_DATA_BLOCKER` | credit `0`; не current contract и не product finding; требуется отдельный доказанный fixture unlock |

Wave6 не меняет runtime terminal ledger, product acceptance или число
подтверждённых дефектов. Закрыты три conversion gaps; cumulative permanent
transition nodes — `25`. `DL-T06` остаётся non-current backlog evidence.

## Conversion status — Wave7 2026-08-10

| Baseline row | Закрывающий node / blocker | Статус backlog | Незакрытая граница |
| --- | --- | --- | --- |
| `AUTH-T03` | `tests/test_auth_extended.py::test_protected_resource_without_auth_returns_typed_401_without_payload` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61`; покрыта только exact missing-credentials ветка |
| `BL-T01` | `tests/test_library_api.py::test_library_upload_without_auth_has_typed_401_and_zero_storage_side_effect` | `CLOSED_PERMANENT_STAGE_DELTA` | product acceptance `0/61`; storage oracle ограничен exact task prefix |
| `LIB-T03` | response-substitution runtime branch | `NON_CURRENT_BOUNDARY_EXCLUSION` | credit `0`; не current contract и не product finding; нужен natural public response seam |

Wave7 не меняет runtime terminal ledger, product acceptance или число
подтверждённых дефектов. Закрыты два conversion gaps; cumulative permanent
transition nodes — `27`. `LIB-T03` остаётся non-current backlog evidence.

| ID | Сценарий | Уровень | Приоритет | Причина / риск | Нужные фикстуры / моки | Зависимости | Сложность | Инструменты |
|----|----------|---------|-----------|----------------|-------------------------|-------------|-----------|-------------|
| AUTO-001 | Gate для заголовков безопасности olddev или явное release exception | security | P1 | На olddev отсутствуют CSP/HSTS/XFO/XCTO/Referrer-Policy/Permissions-Policy | Нет | Решение product/security | S | `scripts/security_headers_check.py`, pytest wrapper |
| AUTO-002 | Положительный сценарий OAuth callback для Google/VK/Yandex | API/UI | P1 | OAuth init покрыт, callback success остаётся только ручным | Mock OAuth provider или test apps | Dev/security credentials | M | pytest + Playwright |
| AUTO-003 | Контракт Tinkoff IPN/callback | API/contract | P0 | Payment — P0; callbacks не покрыты end-to-end | Tinkoff sandbox, callback receiver | Payment sandbox | M | pytest/httpx |
| AUTO-004 | Авторизованный dashboard runtime CDP smoke | MCP/UI | P0 | CDP доступен; текущее runtime-доказательство покрывает только public landing | Валидный тестовый аккаунт, стабильные данные | Chrome 9222 | S | Chrome DevTools MCP |
| AUTO-005 | Авторизованный editor open/save smoke на olddev | UI/API | P0 | Editor save/copy/paste — зона высокого риска и мутаций | Стабильный presentation ID + cleanup | Владелец test data | M | Playwright + API client |
| AUTO-006 | Read-back артефакта после успешной конвертации PPTX | API/file | P1 | Strict проверка serialized `data.content.slides` добавлена в `test_pptx_convert_valid`; остаётся недоказанным read-back созданного dashboard artifact и безопасная cleanup strategy | Маленький валидный PPTX fixture, dashboard read API, expected minimal slide/content schema | Cleanup strategy | M | pytest/httpx |
| AUTO-007 | Граница auth в Web Search v2 | API/security | P1 | Socraticode показывает закомментированную JWT dependency в v2 endpoint | Auth token fixture, invalid/valid bodies | Product decision по auth requirement | S | pytest/httpx |
| AUTO-008 | Строгий logout invalidation gate | API/security | P0 | Сейчас `test_auth_logout` допускает, что verify старого token после logout всё ещё успешен; нужен product contract | Валидный тестовый аккаунт, решение по stateless JWT/Redis session | Product/Auth decision | S | pytest/httpx |
| AUTO-009 | Закрыть xfail обновления имени пользователя | API/contract | P1 | `PUT /api/v1/user` возвращает `200`, но повторный `GET /api/v1/user` не показывает новое имя | Валидный тестовый аккаунт, cleanup старого имени | Product/User Profile fix | S | pytest/httpx |
| AUTO-010 | Строгий validation contract для `PUT /api/v1/user` | API/contract | P1 | Пустой `name`, невалидный `email` и avatar URL сейчас проверяются как no-500 characterization, не как единый gate | Валидный тестовый аккаунт, согласованный error schema/status | Product/User Profile decision | S | pytest/httpx |
| AUTO-011 | Строгий gate успешного переименования шаблона | API/contract | P1 | Текущий тест допускает `200/403/422` и не доказывает изменение имени | Личный шаблон QA, cleanup старого имени | Product/Templates decision | S | pytest/httpx |
| AUTO-012 | Мутирующие сценарии шаблонов: delete и send-to-team | API/contract | P1 | `TMPL-007/008` не автоматизированы из-за риска изменения данных | Безопасный template fixture, team fixture, cleanup | Product/Templates + test data owner | M | pytest/httpx |
| AUTO-013 | Canonical no-auth gates для PPTX status/confirm | API/security | P1 | Закрыто: добавлены strict gates `test_pptx_status_no_auth` и `test_pptx_confirm_no_auth`, оба требуют `400` + invalid `Authorization` при наличии `x-upload-uid` без Bearer token | Валидные/пустые UID headers | Нет | S | pytest/httpx |
| AUTO-014 | Устойчивый polling helper для PPTX conversion gate | API/reliability | P1 | Частично закрыто: `wait_for_conversion_complete` получил настраиваемые `PPTX_POLL_MAX_RETRIES`/`PPTX_POLL_DELAY_SECONDS` и skip-style обработку 429/timeout; 5-минутный olddev performance budget всё ещё требует отдельного согласования | Настраиваемые attempts/interval, olddev baseline | Product/PPTX performance budget | M | pytest/httpx |
| AUTO-015 | UI absence gate export controls для Free + NO_TEAM | UI | P2 | `EXP-012` требует связать personal plan, accepted membership и effective context; retracted bodyless API observation не заменяет UI oracle | TEST Free + NO_TEAM, source-backed semantic regions/actions | Product/Export + Frontend QA | M | Playwright |
| AUTO-016 | Устойчивый polling helper для export status/download | API/reliability | P1 | Export-тесты используют фиксированные `sleep`, что создаёт flaky completed/download signal | Настраиваемые attempts/interval, export fixture | Product/Export performance budget | M | pytest/httpx |
| AUTO-017 | UI-доступ по share-link | UI/API | P0 | `SHR-003` сейчас покрыт только HTTP-доступом по ссылке; отображение презентации в UI не доказано | Стабильная презентация, share link fixture, UI locator | Product/Sharing + Frontend QA | M | Playwright + API setup |
| AUTO-018 | Post-revoke gate для share-link | API/contract | P0 | `SHR-004` проверяет успешный DELETE, но не доказывает, что ссылка после отзыва перестала работать | Share link fixture, повторный доступ без токена | Product/Sharing contract | S | pytest/httpx |
| AUTO-019 | Строгий invite/read-back collaborator contract | API/contract | P1 | `SHR-005/007/008` допускают `422` или проверяют только статус, без подтверждения доступа второго аккаунта и прав | Второй аккаунт, cleanup collaborator state | Product/Sharing + test data owner | M | pytest/httpx |
| AUTO-020 | Строгий контракт шеринга презентации из корзины | API/contract | P1 | `SHR-011` допускает `200` как возможную реализацию, но checklist ожидает запрет `403/422` | Безопасная презентация-fixture, delete/restore cleanup | Product/Sharing decision | S | pytest/httpx |
| AUTO-021 | Read-back элементов созданного слайда | API/contract | P1 | `SLD-002` создаёт слайд с elements, но не читает его обратно и не доказывает сохранение text/image/shape | Slide fixture, `GET /slides` или detail endpoint, cleanup | Product/Slides API contract | M | pytest/httpx |
| AUTO-022 | Проверка порядка слайдов после reload | API/contract | P1 | `SLD-003/006` проверяют только ответ create/move, но не фактический порядок в списке после повторного чтения | Презентация с несколькими слайдами, cleanup | Product/Slides API contract | M | pytest/httpx |
| AUTO-023 | Безопасные fixtures для delete/duplicate slides | API/contract | P0 | `SLD-004/005/010` зависят от создания слайда и уходят в skip, если create endpoint недоступен | Изолированная презентация, created slide cleanup, second-account ownership | Test data owner | M | pytest/httpx |
| AUTO-024 | No-auth coverage для всех slide operations | API/security | P1 | Сейчас no-auth есть только для add; нет отдельных gates для list/delete/duplicate/move | ID презентации/слайда, no-token client | Product/Slides security contract | S | pytest/httpx |
| AUTO-025 | Реальный лимит 201+ слайдов | API/boundary | P2 | `SLD-011` делает 50 попыток и не доказывает заявленный лимит 201+ | Низкое окружение или отдельная презентация с cleanup, performance budget | Product/Slides limit decision | M | pytest/httpx |
| AUTO-026 | Business-ready Teams test account | API/env | P0 | `TEAM-001..004/008/011` на текущем stage уходят в skip из-за `Available for businesses` | Business account credentials, stable license/team state | QA env owner | S | pytest fixtures |
| AUTO-027 | Строгий invite success и read-back участника | API/contract | P0 | `TEAM-002` сейчас не доказывает успешное приглашение или появление участника в списке | Второй аккаунт, cleanup participant state | Product/Teams + test data owner | M | pytest/httpx |
| AUTO-028 | Existing-member и invalid-email contracts без license gate | API/contract | P1 | `TEAM-003/005` частичные: нужна проверка validation/existing-member после прохождения Business-gate | Business account, existing member fixture | Product/Teams contract | M | pytest/httpx |
| AUTO-029 | Удаление участника и удаление missing member | API/contract | P1 | `TEAM-006/007` не автоматизированы в основном наборе из-за риска мутировать команду | Временный участник, delete cleanup, missing user id | Test data owner | M | pytest/httpx |
| AUTO-030 | Team pagination contract | API/contract | P1 | `TEAM-008` проверяет `limit=1`, но не доказывает pagination/meta и непересечение страниц | Команда с 2+ участниками | Product/Teams contract | S | pytest/httpx |
| AUTO-031 | Tinkoff payment link artifact gate | API/contract | P0 | `PAY-002` сейчас допускает `422/502` и не доказывает redirect/payment URL | Tinkoff sandbox, deterministic license, expected URL schema | Payment sandbox | M | pytest/httpx |
| AUTO-032 | Промокод fixtures: valid/expired/used | API/contract | P0 | `PAY-006/008/009` не автоматизированы без управляемых промокодов и cleanup state | Active, expired, one-time promo codes | Product/Payment test data | M | pytest/httpx |
| AUTO-033 | Безопасная отмена подписки | API/contract | P1 | `PAY-011` частичный: тест допускает отсутствие подписки и не доказывает отмену активной подписки | Аккаунт с тестовой подпиской, restore strategy | Product/Payment test data | M | pytest/httpx |
| AUTO-034 | Строгая схема ошибок промокода | API/contract | P1 | `PAY-007/010` допускают `200 success=false`; нужен согласованный статус и error schema | Product decision по error contract | Product/Payment contract | S | pytest/httpx |
| AUTO-035 | Accessibility public smoke | UI/a11y | P2 | Public pages имеют headings, но нет a11y scanner | Нет | Добавить axe dependency или browser script | M | Playwright + axe |
| AUTO-036 | Guard карты покрытия для domain classification | unit/tooling | P1 | В этом аудите исправлен drift payment/PPTX mapper | Нет | Закрыто для текущего gap | S | `tests/test_build_impact_mapping.py` |
| AUTO-037 | Suite поведения rate-limit | API/reliability | P2 | Текущие тесты skip на 429; сам механизм не проверяется | Настраиваемый threshold или fixture нижнего окружения | DevOps/product limits | M | pytest markers |
| AUTO-038 | Закрыть `xfail` для `/api/slider_ai` empty body и XSS | API/security | P0 | `AI-024/025` сейчас возвращают `500`; тесты переведены в `xfail strict`, чтобы не скрывать backend-дефект | Валидный JWT, согласованный validation/error contract | Product/Editor AI fix | S | pytest/httpx |
| AUTO-039 | Закрыть `xfail` deprecated `/api/gigachat*` | API/contract | P1 | `BUG-020/022` сейчас возвращают `500`; нужен управляемый `403`, stub `200` или документированный `404` после удаления | Валидный JWT, решение удалить или оставить deprecated routes | Product/Backend fix | S | pytest/httpx |
| AUTO-040 | Строгий AI generation contract | API/contract | P0 | GigaChat/LLM/Yandex.Art smoke не проверяют текст, `choices`, URL изображения, task status и списание токенов | AI test account с балансом, budget guard, моки внешних провайдеров | Product/AI + тестовые credentials | L | pytest/httpx + mock сервисы |
| AUTO-041 | GigaChat file lifecycle | API/file | P1 | `AI-004..006` не покрыты end-to-end: нет upload `file_id`, read-back и delete cleanup | Маленький безопасный файл, cleanup по `file_id` | Product/AI file API | M | pytest/httpx |
| AUTO-042 | Нормализация AI ID в QA чек-листах | docs/tooling | P1 | В [функциональном чек-листе](../checklists/functional-checklist.md) дублируются `AI-007..AI-012`, из-за чего трассировка с `TC-AI-*` неоднозначна | Решение о canonical ID диапазонах | QA docs owner | S | docs + coverage map guard |
| AUTO-043 | Строгий mark-read уведомления с read-back `seen=true` | API/contract | P1 | `NOTIF-003` сейчас skip-prone partial: POST с пустым body даёт `405`, PUT boundary допускает `422`, нет проверки фактического изменения `seen` | Fixture с непрочитанным notification id, cleanup/read-back strategy | Product/Notifications + test data owner | M | pytest/httpx |
| AUTO-044 | Закрыть P0 role escalation на `/api/v1/roles/user` | API/security | P0 | `ROLE-002` возвращает `200` обычному пользователю при валидном `email + role=marceting`; тест переведён в `xfail strict` | Backend fix, проверка порядка auth/RBAC до мутации | Product/Security | S | pytest/httpx |
| AUTO-045 | Fixtures для `role_user.right=0/2` | API/contract | P1 | `ROLE-001/003/004` не доказаны без изолированных admin/right accounts и cleanup | Admin/right=0, right=2 аккаунты, безопасный target user | QA env owner + Product/Roles | M | pytest/httpx |
| AUTO-046 | Контракт загрузки пользовательских шрифтов multipart vs raw-body | API/file | P1 | `FONT-002/003` xfail-prone на raw-body TTF/OTF upload; `FONT-004` skip-prone на невалидном файле; read-back artifact отсутствует | TTF/OTF fixtures, multipart schema, cleanup загруженного шрифта, error schema | Product/Fonts | M | pytest/httpx |
| AUTO-047 | Read-back удаления пользовательского шрифта | API/contract | P2 | `FONT-007` допускает `404/422` и не доказывает, что конкретный загруженный шрифт удалён из списка | Загруженный font fixture, идентификатор шрифта, cleanup | Product/Fonts + test data owner | M | pytest/httpx |
| AUTO-048 | Строгая изоляция пользовательских шрифтов между аккаунтами | API/security | P1 | `FONT-010` сейчас проверяет только статусы двух аккаунтов, а не отсутствие шрифта аккаунта A в данных аккаунта B | Два аккаунта, уникальный uploaded font name, cleanup | Product/Fonts + test data owner | M | pytest/httpx |
| AUTO-049 | Service-secret/IP-gate для Cron endpoints | API/security | P0 | `CRON-001..004` возвращают `200` без авторизации и без service-secret; тесты сейчас фиксируют уязвимость как characterization | Согласованный service-secret, негативные no-secret запросы, allowlist/IP policy | Product/Security + DevOps | S | pytest/httpx |
| AUTO-050 | Строгий контракт `GET /api/v1/history/user` | API/contract | P1 | `HIST-001` возвращает `422` с требованием `email`, хотя checklist ожидает историю текущего пользователя по JWT | Решение: JWT-only или обязательный `email`, ожидаемый CSV/JSON schema | Product/History | S | pytest/httpx |
| AUTO-051 | Audit trail login/rename/delete | API/contract | P1 | `HIST-003` не доказывает, что реальные действия пользователя появляются в истории | Изолированная презентация, действия login/rename/delete, read-back history query | Product/History + QA data owner | M | pytest/httpx |
| AUTO-052 | Library happy-path add/delete с cleanup | API/file | P1 | `LIB-001/003` сейчас представлены только empty-body validation-smoke, полноценный add/delete flow отсутствует | Безопасный файл/URL fixture, created file id, cleanup delete/read-back | Product/Library + QA data owner | M | pytest/httpx |
| AUTO-053 | Admin happy-path fixtures и строгие success assertions | API/contract | P1 | Admin positives часто допускают `400/422/500` или skip на `404`; нет устойчивых admin test data для полной проверки | Admin account, target user, presentation/version/subscription fixtures, cleanup | QA env owner + Product/Admin | M | pytest/httpx |
| AUTO-054 | Utils strict validation contract | API/contract | P2 | `UTILS-003/007/008/009` допускают `200` там, где checklist ожидает `422` или конкретный optional contract | Product decision по optional `id_pres` и invalid `action/service` status schema | Product/Utils | S | pytest/httpx |
| AUTO-055 | GigaChat upload/read/delete lifecycle | API/file | P1 | `GIGA-004/006` не покрывают upload `file_id`, read-back и delete cleanup; текущий delete проверяет только отсутствие id | Маленький безопасный файл, AI account, cleanup по `file_id` | Product/AI + QA data owner | M | pytest/httpx |
| AUTO-056 | Реализованный Analytics API contract на stage | API/contract | P1 | `ANLYT-001..004` skip-prone: `/api/v1/analytics/presentation/{id}` и `/api/v1/analytics/slide/{id}` возвращают `404`; no-auth возвращает `404` вместо `401` | Валидная презентация с просмотрами, валидный slide id, ожидаемая response schema, no-auth gate | Product/Analytics + QA data owner | M | pytest/httpx |
| AUTO-057 | Валидация обязательных полей support form | API/contract | P1 | `SUP-002` возвращает `200` для пустых `category/message/title`; тест переведён в `xfail strict` | Product decision по required fields и error schema | Product/Support | S | pytest/httpx |
| AUTO-058 | Strict rate-limit gate `429 + Retry-After` | API/security | P1 | `SEC-012` сейчас покрыт только weak characterization: тесты проходят и без `429`, объём 10/20/15 запросов вместо 50/10s | Согласованный endpoint/лимит, контролируемая тестовая квота, expected headers | Product/Security + DevOps | M | pytest/httpx |
| AUTO-059 | CSRF policy и автотест | API/security | P2 | `SEC-013` не автоматизирован, policy по CSRF для JWT/API не зафиксирована | Product/security decision: нужен ли CSRF для cookie/browser flows | Product/Security | M | pytest/httpx или Playwright |
| AUTO-060 | Валидно подписанный expired JWT fixture | API/security | P1 | `SEC-011` использует токен с истёкшим `exp`, но невалидной подписью; тест не отделяет expiration от invalid signature | Signing secret test fixture или backend test token endpoint | Product/Auth + QA env owner | S | pytest/httpx |
| AUTO-061 | IDOR read-back и anti-leak расширение | API/security | P0 | `SEC-009` runtime даёт 4 skipped, notification isolation проверяет только `200`, нет read-back после rename/delete/duplicate/share/export/slides | Два аккаунта, чужие resource fixtures, cleanup/read-back endpoints | Product/Security + QA data owner | M | pytest/httpx |
| AUTO-062 | Strict no-auth для POST/DELETE protected endpoints | API/security | P1 | `SEC-014` strict покрывает только 4 GET; `test_session.py` расширяет POST/DELETE, но допускает `422` | Согласованный auth-first contract, valid minimal bodies для protected POST/DELETE | Product/Auth + QA | S | pytest/httpx |
| AUTO-063 | Landing templates catalog/detail UI gate | UI | P0 | `LAND-003/006` не автоматизированы: нет проверки карточек `/templates`, обложек и перехода в детали | Стабильные шаблоны, устойчивые locators или `data-testid` | Frontend/Landing + QA | M | Playwright |
| AUTO-064 | Landing templates filter/search UI gate | UI | P1 | `LAND-004/005` остаются manual; релевантность фильтра и поиска не доказана | Категории/поисковые запросы с ожидаемыми результатами | Frontend/Landing + QA data | M | Playwright |
| AUTO-065 | Landing plans UI gate | UI/payment | P0 | `LAND-007` не автоматизирован: планы, цены, переключение периода и CTA оплаты не проверяются | Стабильная тарифная матрица, sandbox redirect policy | Product/Payment + Frontend | M | Playwright |
| AUTO-066 | Landing 404 strict UI gate | UI | P1 | `LAND-011` не автоматизирован и ранее имел битую ссылку на старый login test | Согласованный 404 route/content | Frontend/Landing | S | Playwright |
| AUTO-067 | B2B ConnectModal sandbox gate | UI/integration | P2 | `LAND-013` требует отправку в Bitrix24; без sandbox/mock опасно мутировать реальные лиды | Bitrix24 sandbox или mock endpoint, cleanup | Product/Sales integration | M | Playwright + mock |
| AUTO-068 | Landing payment pages UI gate | UI/payment | P0 | `LAND-017..019` не автоматизированы: `/payment`, `/payment/subscribed`, `/payment/error` | Payment sandbox state, безопасные URL/fixtures | Product/Payment + QA | M | Playwright |
| AUTO-069 | Blog и public presentations gallery UI gate | UI/content | P2 | `LAND-012/020` не автоматизированы: список, фильтры, пагинация и карточки не проверяются | Стабильные demo content fixtures | Content/Frontend | M | Playwright |
| AUTO-070 | Усиленный responsive nav/clickability gate | UI/responsive | P1 | `LAND-014..016` сейчас partial: есть HTTP 200/headings/no-overflow, но нет проверки burger/nav и кликабельности CTA на всех viewport | Устойчивые nav/CTA locators | Frontend/Landing | M | Playwright |
| AUTO-071 | Lighthouse/Web Vitals public landing job | UI/performance | P1 | Performance не входит в текущий pytest gate | Lighthouse CI или browser performance job | Frontend/DevOps | M | Lighthouse/Playwright |
| AUTO-072 | Strict dashboard list/infinite-scroll UI gate | UI/dashboard | P0 | `DASHUI-001` покрыт только baseline: HTTP 200, первая карточка и no 5xx/console; infinite scroll, title/cover и отсутствие дублей не проверяются | Аккаунт с 13+ презентациями или controlled seeded data | Frontend/Dashboard + QA data | M | Playwright |
| AUTO-073 | Dashboard section navigation UI gate | UI/dashboard | P0 | `DASHUI-002` не автоматизирован: переходы Presentation/Templates/Team/Settings/Trash не проверяются | Устойчивые nav locators, account state для всех разделов | Frontend/Dashboard | M | Playwright |
| AUTO-074 | Dashboard create/context-menu CRUD UI gate | UI/dashboard | P0 | `DASHUI-003..006` не покрыты через UI; API-only тесты не доказывают клики, диалоги, toast и read-back | Изолированная презентация, template fixture, cleanup rename/duplicate/delete | Frontend/Dashboard + QA data | L | Playwright + API cleanup |
| AUTO-075 | Dashboard settings/profile UI save gate | UI/dashboard | P1 | `DASHUI-007` не автоматизирован; нужен UI save + reload/read-back без поломки тестового аккаунта | Sandbox user или reversible profile fixture | Frontend/Profile + QA data | M | Playwright + API cleanup |
| AUTO-076 | Dashboard PPTX import UI and boundary gates | UI/PPTX | P0 | `DASHUI-008..010` не автоматизированы; API PPTX tests не доказывают drag/drop, progress и dashboard artifact | small.pptx, >60MB fixture, >200 slides fixture, cleanup created presentation | Product/PPTX + Frontend | L | Playwright + API cleanup |
| AUTO-077 | Dashboard theme/notifications/account/subscription/analytics UI gates | UI/dashboard | P1 | `DASHUI-011..015` не автоматизированы; нужны sandbox states и read-back для опасных действий | Notification fixture, disposable account, sandbox subscription, analytics fixture | Product + Frontend + QA data | L | Playwright + API setup |
| AUTO-078 | Нормализация `TC-EDIT` к canonical `EDIT-001..061` | docs/tooling | P1 | `TC-EDIT-*` исторически короче и сдвинут относительно functional checklist; нужно либо развернуть 61 one-to-one кейс, либо закрепить отдельную traceability matrix | Решение QA owner по canonical numbering | QA docs owner | M | Markdown + coverage guard |
| AUTO-079 | Strict editor open/layout UI gate | UI/editor | P0 | `EDIT-001/056` покрыты только baseline: HTTP 200, editor root, no 5xx/critical console; нет strict assert на slides pane, canvas, toolbar, properties panel | Стабильные `data-testid`/ARIA для editor root, slide thumbnails, toolbar, side panel | Frontend/Editor + QA | M | Playwright |
| AUTO-080 | Editor content creation UI gates | UI/editor | P0 | 2026-06-11 добавлены `tests/ui/test_editor_content_creation.py` и `test_editor_stable_contracts.py`: disposable-презентация, меню `text/media/shape/table/chart/3d`, создание текста/таблицы/диаграммы/фигуры, локальная загрузка изображения, CSS/XPath контракты; остаются gaps по strict read-back, видео/3D positive и визуальной корректности | Stable canvas/editor item selectors, read-back API/debug oracle, safe video/3D fixtures | Frontend/Editor + QA data | M | Playwright + API cleanup |
| AUTO-080A | Отдельный AI слой Редактора и дашборда | UI/AI | P0 | `tests/ui/test_ai_contracts.py` покрывает UI-контракты, `tests/ui/test_editor_dashboard_ai_layer.py` запускает реальные Dashboard/Editor AI transport smoke; quality evaluation пока placeholder, нужна методика оценки ответов | Rubric, prompt fixtures, evaluator/manual oracle, dashboard/editor artifact capture | Product/AI + QA | L | Playwright + API/eval assertions |
| AUTO-081 | Editor manipulation/save UI gates | UI/editor | P0 | Double-click edit для text/shape-with-text, leaf-кнопка format painter, scoped cursor и one-shot deactivation покрыты в `tests/ui/test_editor_format_painter.py`; `EDIT-011..017/033/041..052` всё ещё не имеют strict UI checks для drag/resize/rotate/undo/redo/save/autosave/group/multi-action undo/copy-paste/read-back | Editor element locators, resize/rotate handles, controlled presentation state, save/read-back API, visual style oracle для format painter | Frontend/Editor + Product | XL | Playwright + API assertions |
| AUTO-082 | Editor slide/export/share/AI/settings UI gates | UI/editor | P0/P1 | `EDIT-018..032/034/035` не автоматизированы через UI: slide CRUD, preview, export, sharing, AI generation, global palette/fonts, zoom, background | QA Pro account, export/download fixtures, share cleanup, AI budget guard, stable controls | Product/Editor + QA env owner | XL | Playwright + API cleanup |
| AUTO-083 | Editor resiliency/offline/error-boundary gates | UI/editor | P1 | Частично закрыто: `test_editor_offline_connection_warning_allows_continuing_work` и существующий `test_editor_error_modal_behavior.py` покрывают offline warning, continue-offline, file-size/network/support/layer paths. Остаются online sync/reload, health polling/header и три устаревших automation path для Library/Sketchfab | Browser network emulation, persisted-state read-back, `/health` header contract, актуальные `/api/v3/library/tree` mocks | Frontend/Editor + DevOps + QA | M | Playwright + network assertions + API read-back |
| AUTO-084 | Восстановить positive Blog API на stage | API/blog | P1 | `BLOG-001..003` возвращают `404`; тесты переведены в `xfail`, чтобы недоступность не скрывалась skip-ами | Рабочий Blog API route на stage, fixture существующей статьи | Product/Blog + DevOps | S | pytest/httpx |
| AUTO-085 | Strict Blog API schema/read-back contract | API/blog | P2 | После восстановления `200` нужны проверки структуры списка, типов и статьи, а не только `success/data`; `BLOG-003` не должен зависеть от hard-coded `item/1` | Согласованная schema, стабильный article id или seed data | Product/Blog + QA data | M | pytest/httpx |
| AUTO-086 | Editor assets/source-map baseline gate | source-map/UI/editor | P0 | `editor-assets-qa-scan` 2026-06-11 автоматизирован в `slider-autotests`: `scripts/editor_assets_audit.py` проверяет allowlist, SHA-256, sourcemap summary, worker contract и runtime deploy-match; `tests/test_editor_assets_audit.py` фиксирует контракт helper | Доступ к `BUILD_OUT_DIR`, olddev URL, redaction rules, stable report schema; live runtime gate требует сеть вне sandbox | QA/SDET | Done | Python helper + pytest wrapper |
| AUTO-087 | Figma-derived Editor summary backlog | docs/UI/editor | P1 | CodexCLI владеет summary/backlog/plans по Figma states; `slider-autotests/docs/ui/Figma_Editor_Test_Cases.md` фиксирует текущее pytest-состояние, а AI transport/quality остаются слоями автотестов Slider AI | Stable locators, fixtures, visual oracle and frontend hooks listed in `FIGMA_EDITOR_SUMMARY.md` | QA docs owner + Frontend/Editor | M | Markdown + Playwright follow-up |
| AUTO-088 | Format painter strict visual/read-back gates | UI/editor | P2 | Behavior automation и ручной проход M01-M16 приняты; strict visual/read-back automation остаётся future-hardening | Stable style read-back API/debug oracle, reusable style fixtures, Figma expected matrix, hotkey contract | Frontend/Editor + QA | M | Playwright + API/debug oracle |
| AUTO-089 | Crop/resize live oracle для editor image и shape-image | UI/editor | P1 | Unit/olddev smoke и ручная проверка crop/fill приняты, но отсутствуют стабильные контракты выбранного объекта и handles | `selected-object`, `element-{id}`, `resize-handle-*`, `crop-handle-*`, debug read-back item geometry/crop before-after, disposable presentation fixture | Frontend/Editor + QA | L | Playwright + DevTools/debug oracle |
| AUTO-090 | SVG color editor persistent UI gate | UI/editor | Done | Постоянный pytest принят: открытая/закрытая палитра, четыре изменения цвета, смешанные действия над SVG, независимой фигурой, вторым SVG и слайдами; проверяются visual SVG, presentation JSON, reload и cleanup | Future hardening: `svg-color-button`, `svg-color-bubble-{index}`, `svg-color-swatch-{value}`, `svg-color-panel` | Frontend/Editor + QA | S | Playwright + API/read-back oracle |
| AUTO-091 | Gradient type switch persistent UI gate | UI/editor | P1 | Accepted runtime evidence подтверждает linear/radial/angular/diamond и правила угла; постоянный pytest требует стабильный selected-object/gradient read-back | `gradient-type-select`, `gradient-type-option-*`, `gradient-angle-input`, `gradient-color-stop-*`, selected shape/item debug read-back, disposable presentation fixture с cleanup | Frontend/Editor + QA | M | Playwright + API/debug oracle |
| AUTO-092 | Editor tables regression gate | UI/editor/table | P0 | Постоянный product-level package покрывает create/edit, structure, resize, data integrity, clipboard и text boundaries. 2026-07-22 принят task-neutral keyboard contract: Tab/Shift+Tab переводят соседнюю ячейку в selection-mode до Enter; ArrowLeft/Right/Up/Down переходят между ячейками только на границах текста. Объединённый table package: `24 passed` на Chromium. | Remaining: save/reload, undo/redo, TSV range paste, middle delete target, strict rowspan/colspan, row/column resize handles, table range/object copy-paste, PPTX/DOCX import/export и formatting/style coverage | Frontend/Editor + QA | L | Playwright + API/debug read-back + PPTX/DOCX fixtures |
| AUTO-093 | PDF export settings regular regression gate | UI/editor/export | P0 | 2026-06-29 реализован постоянный pytest `/home/qa/slider/slider-autotests/tests/ui/test_editor_pdf_export_settings.py`: меню `Скачать`, модалка `Настройки экспорта`, дефолт 150 DPI, все presets `1200/330/220/150/96/Infinity`, save/reopen/reload, cancel/close без сохранения draft, print-flow через `window.print()` для vector/bitmap/source-quality, повторный export, no 5xx/critical console errors и zoom-smoke. Runtime olddev Chromium после scope correction: `9 passed`; повтор 2026-07-01 после rework: `9 passed in 70.71s`. Per-presentation scope проверка снята из acceptance по product decision и не входит в regression gate. `BUG-27904-03` закрыт: добавлен `PDF-SET-011` assertion на новую copy-текстовку про применение настроек для всех презентаций и отсутствие старой фразы `только для этой презентации`; добавлен `PDF-VIS-001` на primary blue button, checked checkbox blue, radius `8px` и label opacity `1`. | Remaining: ручной/отдельный harness для OS print/save dialog, сохранённого PDF artifact, selectable text в vector, bitmap text в safety, размера/качества 96 vs 1200 DPI, сложной и многостраничной презентации | Frontend/Editor + QA | M | Playwright + disposable presentations + `window.print` spy + manual artifact oracle |
| AUTO-094 | Video insert/embed positive regression gate | UI/editor/media | P1 | Video-source audit 2026-07-02 подтвердил source support `local/youtube/rutube/vimeo`, `autoplay`, `loop`, `startTimeVideo`; текущий `test_editor_video_radius.py` закрывает radius/controls, но не весь positive insert/embed/preview flow | Small local MP4 fixture outside git, safe YouTube/Rutube/Vimeo URLs, disposable presentation, selected-video/debug read-back | Frontend/Editor + QA data | M | Playwright + API cleanup + media oracle |
| AUTO-095 | Chart variants и data links regression gate | UI/editor/chart | P1 | Video-source audit 2026-07-02 подтвердил source list chart variants и data-link/update strings; текущий editor content smoke доказывает basic chart creation, но не variant-by-variant flow и Excel-like linked data update | `.xlsx` fixture, disposable presentation, stable chart menu/data table locators, chart item debug/read-back | Frontend/Editor + QA data | L | Playwright + file fixture + debug/read-back oracle |
| AUTO-096 | Voice/offline/AI video-derived review pack | UI/editor/AI/resilience | P1 | Видео дают сценарии voice assistant, offline editing, AI charts from PPTX/Excel/voice и custom-template generation, но они имеют `VIDEO_ONLY_REVIEW_REQUIRED` или runtime/manual gaps; без review нельзя превращать их в зелёный pytest | Browser permission fixture, network emulation, AI budget guard, small PPTX/XLSX, controlled custom template, generated artifact read-back | Product/AI + Frontend/Editor + DevOps + QA | XL | Playwright + API cleanup + AI transport/eval/manual oracle |
| AUTO-097 | Shape text font persistence/group regression | UI/editor/shape-font | P0 | Целевой контракт условно принят, но постоянная автоматизация отложена до полного merge доработки и нового runtime-ретеста | Disposable presentation, stable shape/group locators, sidebar/DOM/presentation JSON read-back, autosave wait, reload, Undo/Redo | Frontend/Editor + QA | M | Playwright + API read-back; после green retest добавить task-neutral `stage_delta` |

## Baseline renewal 2026-08-13

Приоритет: сначала закрыть Product oracle/testability для `PPTX-IMP-006`, `EF-NUM-001`, `EF-NUM-002`, затем материализовать reviewed automation. Текущие 10 cases не automation eligible; runtime credit не выдаётся.

## Открытые сценарии — 2026-09-18 (28692 шрифты, 28614 AI-окно)

| ID | Название | Слой | Приоритет | Почему не покрыто | Что нужно | Владелец | Оценка | Инструменты |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| AUTO-28692-01 | Шаблон: кастомный шрифт сохраняется в шаблоне и наследуется новыми презентациями | UI/editor/fonts | P2 | Приёмка 28692 закрыта без сценария шаблона; шаблон открывается по `/dashboard/edit_web_template?presentation_id=…` | Создать шаблон, применить кастомный шрифт, открыть как шаблон, изменить/удалить, создать презентацию из шаблона и проверить наследование | QA/SDET fonts | M | Playwright + disposable template + read-back |
| AUTO-28692-02 | PPTX с кастомным шрифтом: шрифт не подменяется системным при импорте | UI+API/pptx | P2 | Нет фикстуры PPTX с нестандартным шрифтом | Подготовить PPTX с кастомным family, импортировать через `/pptx_to_web/api/convert`, проверить family в документе и доступность изменения/удаления в настройках | QA/SDET | M | Playwright + PPTX fixture |
| AUTO-28692-03 | Кросс-браузерный прогон шрифтов: Яндекс и EDGE, ОС Windows | UI/editor/fonts | P2 | Автоматизация только chromium/macOS | EDGE через `channel="msedge"`, Яндекс через `executable_path`; Windows требует отдельного раннера | QA/SDET + инфраструктура | L | Playwright channels + Windows runner |
| AUTO-28692-04 | Регресс IDB: недоступный на сервере шрифт и несколько семейств | UI/editor/fonts | P3 | Покрыто одно семейство и один вид повреждения (548 байт) | Добавить кейсы: сервер не отдаёт шрифт (typed gap), несколько семейств, повторное повреждение | QA/SDET fonts | S | Playwright + IDB probe |
| AUTO-28614-01 | Реальное отклонение промпта моделью (цензура) | manual/API+UI | P3 | В автотестах цензурный текст не используется | Ручной кейс: реальный отклоняемый промпт → окно ошибки, состояние кнопки, network-ответ `invalid_request_error` | QA/SDET | S | Ручной прогон + DevTools network |

Известный дефект OTF (ошибки консоли после «Отмены» настроек) вынесен в
`BUG-28692-OTF-CONSOLE-AFTER-CANCEL` и закрывается другой задачей.

## Долг документации — 2026-09-18

| ID | Название | Слой | Приоритет | Почему не покрыто | Что нужно | Владелец | Оценка | Инструменты |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DOC-HYGIENE-02 | ~~116 STALE_NODE в командной базе~~ **Закрыт 2026-09-19** | docs/test-cases, docs/checklists, docs/models | P2 | ~~`node scripts/check-qa-docs.js --slider-autotests-path …` находит ссылки на переименованные/удалённые узлы автoteстов (`test_slide_management.py`, `test_analytics.py`, `test_presentation_sharing.py` и др.)~~ | Выполнено: 115 ссылок в 101 строке помечены `**NON-CURRENT**` (узлы удалены из фреймворка, кандидатов на переименование нет — проверено сопоставлением с `pytest --collect-only`); чекер пропускает помеченные ссылки и считает их в `nonCurrentReferences` | QA/SDET покрытие | M | `scripts/check-qa-docs.js` — `QA DOCS CHECK: PASS` |

## Замена фона слайда — принятое покрытие и остаточные gaps

Принятые проверки замены фона через общий медиа-пикер зафиксированы в
[отдельном документе](../test-cases/editor-slide-background-media-picker.md).
Неперечисленные ниже ограничения не превращают функциональный PASS в полное
покрытие области. Все строки остаются **OPEN**: это пробелы oracle/данных, а не
подтверждённые продуктовые дефекты. Владелец — QA/SDET, приоритет согласуется
с QA Lead; новые прогоны этим разделом не запускаются.

| ID | Приоритет | Что остаётся непокрытым | Критерий закрытия |
| --- | --- | --- | --- |
| BG-MEDIA-DESIGN-BASELINE | P2 | Нет human-reviewed baseline и номера версии макета Figma 505:34691; визуальный узел фиксирует FACT геометрии, цветов и атрибутов, но не pixel-perfect oracle (`DESIGN_BASELINE_UNKNOWN`). | Получить согласованную версию макета и human-reviewed baseline; решить, какие пропорции/цвета/атрибуты становятся строгим oracle, затем добавить адресную визуальную проверку. |
| BG-MEDIA-RENDER-VARIANCE | P3 | Абсолютные размеры пикера расходятся с макетом; пользователь подтвердил `ACCEPTABLE_RENDERING_VARIANCE`, макет не вписан в браузер. | Расхождение зафиксировано как принятая диспансация, а не дефект. Закрытие требуется только при появлении строки бэклога product по геометрии. |
| BG-MEDIA-AC12-LIVE-SOURCE | P2 | Эталон «живой документ до деплоя» недоступен; используются legacy-source-763071, legacy-source-767427 и legacy-source-768996 (для 767427 слайд 27, RGB 0/14/59). | Получить согласованный живой документ до деплоя, подтвердить происхождение и выполнить адресный ретест на нём, не подменяя legacy-данные. |
| BG-MEDIA-CROSS-BROWSER | P3 | Постоянные узлы параметризованы профилем `chromium`; прогон в Яндекс Браузере выполнен как stage-regression evidence, но отдельного профиля в фреймворке нет. | Добавить устойчивый профиль второго браузера и зафиксировать повторяемый прогон без ручного выбора окружения. |

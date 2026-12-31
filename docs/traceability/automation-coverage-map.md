# Карта автоматизированного покрытия

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Traceability Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: normalized coverage; accepted all-7 frozen inventory/checkpoint; slider-autotests main@b8e0ef63
last_verified: 2026-12-10
acceptance_gate: Controller-authorized durable transfer; design/linkage states only, NOT_A_PRODUCT_VERDICT
socraticode_baseline: "SKIP(manual refresh not authorized; accepted immutable artifacts used)"
test_surface: pytest node ids -> checklist/test-case -> сила покрытия
manual_gap: node ids требуют регулярного пересчёта из slider-autotests на согласованной ветке
```

## Актуальность ссылок агрегированных кейсов

Сверка 10.12.2026: все pytest node-ссылки реестров покрытия (65 уникальных на
`slider-autotests main@b8e0ef63`) существуют в текущем `main`. Проверялись
только существование файла и функции; агрегированные счётчики ниже не
пересчитывались и остаются значениями своего checkpoint-а.

Сверка 19.11.2026 всех 219 проблемных кейсов: 45 подтверждённых связей,
174 открытых записи; [построчный план](../gaps/automation-reconciliation-plan.md).
Ссылки на удалённые `test_presentation_duplicate`, `test_presentation_export`,
`test_presentation_sharing`, `test_sharing_cross_account`, `test_slide_management`
и `test_analytics` в исторических разделах/каталоге диаграмм не дают automation
credit. 45 legacy-кейсов требуют согласования актуального контракта, затем
постоянного теста. Эти числа относятся к очереди аудита, а не всему inventory
и не заменяют знаменатели baseline renewal ниже. Новый runtime не выполнялся.

Внешние источники и точные вопросы для снятия 55 oracle/legacy неопределённостей:
[реестр аналитика](../gaps/analyst-questions.md). Подтверждение части требования
не добавляет automation/runtime credit.

## Current exact successors: EF-AUTH-001 exact2 и EF-AUTH-002 exact3

| Case | Permanent node | Result | Credit boundary |
| --- | --- | --- | --- |
| `B1-CASE-EF-AUTH-001-01` | `tests/test_auth_ef_auth_001_case01.py::test_valid_credentials_return_same_identity_on_protected_readback` | `OBSERVATIONAL_TERMINAL_PASS` | runtime `+1`; parent automation считается один раз |
| `B1-CASE-EF-AUTH-001-02` | `tests/test_auth_ef_auth_001_case02.py::test_invalid_credentials_return_access_denied_without_identity_or_protected_payload` | `OBSERVATIONAL_TERMINAL_PASS` | runtime `+1`; Product credit `0` |

Текущие счётчики: automation `3/12`, runtime terminal `5/29`; inventory `171/171`, oracle `103/171`, PowerPoint QA `52/52`, Product parity `0/52`, Product verdict `NOT_ISSUED`. Exact-case oracle не наследуется родительским поведением; historical sections ниже сохраняют значения своих checkpoint-ов.

### EF-AUTH-002 exact3

| Case | Permanent node | Result | Credit boundary |
| --- | --- | --- | --- |
| `B1-CASE-EF-AUTH-002-01` | `tests/test_auth_ef_auth_002_case01.py::test_valid_token_is_verified_and_reads_same_identity` | `OBSERVATIONAL_TERMINAL_PASS` | runtime `+1`; parent automation считается один раз; Product credit `0` |
| `B1-CASE-EF-AUTH-002-02` | `tests/test_auth_ef_auth_002_case02.py::test_invalid_token_is_denied_without_identity_or_protected_payload` | `OBSERVATIONAL_TERMINAL_PASS` | runtime `+1`; parent automation считается один раз; Product credit `0` |
| `B1-CASE-EF-AUTH-002-03` | `tests/test_auth_ef_auth_002_case03.py::test_refresh_rotates_access_and_preserves_identity` | `OBSERVATIONAL_TERMINAL_PASS` | runtime `+1`; parent automation считается один раз; Product credit `0` |

## Current all-7 design и linkage

> **NOT_A_PRODUCT_VERDICT.** Closed design population равен `127/127`, но
> inventory classification и runtime terminal coverage этим не закрываются.

| Связь | Current значение | Состояние |
| --- | ---: | --- |
| Behavior → scenario parent | `127/127` | accepted design |
| Scenario → test cases | `225` cases | accepted population |
| Source → behavior | `127/127` | `CONFIRMED`, не normative oracle |
| Requirement → behavior | `127/127` | `INFERRED` |
| Oracle provenance | `59/127` | `8 PROVEN_EXPECTED`, `51 ORACLE_REQUIRED`, `68 UNKNOWN` |
| Inventory/transition classification | `0/127` | `UNCLASSIFIED` сохранён |
| Batch7 linkage | `11 partial`, `45 gap` | owner review required |
| Legacy docs ownership sync | `0/123` | `NOT_MATERIALIZED` в frozen checkpoint |
| Runtime terminal coverage | `0/29` | `NOT_RUN`; product credit `0` |

PowerPoint parity ведётся отдельно: `0/30` mapping complete,
`ORACLE_REQUIRED 30/30`. Эти строки нельзя включать в знаменатель behavior
coverage. Открытые владельческие действия находятся в
[coverage gaps](../gaps/coverage-gaps.md); полный row/scenario/case ID-set и
владельческие поля находятся в [all-7 knowledge ledger](../knowledge/baseline-renewal-ledger.json),
а пояснение знаменателей — в
[current baseline](../test-basis/editor-baseline-renewal.md#current-baseline-renewal-closed-design-population-127).

Framework blocker из frozen checkpoint разрешён в
`slider-autotests main@21c11af7daee720db537db95832ae48c3ad56e0a`.
Это framework readiness evidence, не automation credit и не product verdict.

> **Итоговая reconciliation:** текущий Controller arbitration принял product
> behavior для `55/61` baseline rows (`PARTIAL_ACCEPTANCE`). Все значения
> `product acceptance = 0/61` ниже относятся к историческим wave-local
> snapshots до итогового арбитража и имеют статус
> `SUPERSEDED_FOR_CURRENT_TOTAL`. Они сохранены для аудита и не означают, что
> соответствующие pytest nodes автоматически получили permanent automation
> credit.

Эта карта показывает силу покрытия. Она не заменяет `pytest --collect-only`:
при изменении автотестов node ids нужно пересчитать в `slider-autotests`, затем
обновить эту карту.

## Delivery 27102, 28396, 28556 и 27856 — обновлено 2026-09-24

| Scope | Permanent automation | Результат и граница доказательства |
| --- | --- | --- |
| Нативные таблицы, задачи `27102`, `28396`, `28556` | `tests/ui/test_editor_tables_*.py`, `tests/ui/test_html_table_paste.py`, `framework_tests/test_editor_chart_table_parity.py` | Принятое покрытие дополнено повторным shrink/grow, дробной геометрией, Shift-resize из угла, минимальной шириной для `W`/`漢`/`🧩`, Undo/Redo/reload, разными размерами шрифта ячеек и parity main/worker bundle. Поворот таблицы намеренно недоступен и не входит в тестовый контракт. Format Painter прошёл три последовательных итоговых прогона; ранее наблюдавшийся единичный сбой повторно не воспроизведён |
| Legacy/границы таблиц | source/component tests + `tests/ui/test_editor_tables_formatting_persistence.py` | migration и BorderOption contracts `5/5 PASS`; реальный legacy payload и стабильный UI-вход прозрачности остаются testability gaps |
| Календарь Gantt, задача `27856` | `tests/ui/test_editor_gantt_calendar.py` | функциональные ветви автоматизированы; исправление сохранения принято на `slider-web-editor/stage@ae037f8f`; ручная persistence-приёмка `3/3 PASS` (период, существующий промежуток, ручная длина диапазона), product verdict `PASS`; прежние strict XFAIL требуют только технического lifecycle cleanup и не являются current product defects |

Источник исходного delivery: `slider-autotests/main@c678c106c481a166acede5327971db01bdfc331d`.
Расширение 28556 принято в `slider-autotests/main@5d1c81b16c3217f521b451c50515b2181c5fb68b`;
pre-push коллекция — `2078` pytest nodes. Targeted проверки нового риска и framework/codemap gates — PASS.

## Delivery текстовых блоков — 2026-09-02

Актуализация статуса 2026-09-04: доработки текстовых блоков и таблиц приняты тимлидом,
выпущены и завершены в Bitrix. Это решение владельца релиза, а не утверждение
о новом полном автоматизированном PASS. Финальный Editor stage:
`369d61156be829c8c6432c51553d380b1fb74f81`.

После предыдущего покрытия добавлены исправления: для текста — исключение
ссылки из копируемого оформления, синхронизация индикатора цвета при вставке
URL и цвет `background2` для новой ссылки; для таблиц — минимальная общая
высота с учётом 50 px на строку. Замечания к уменьшению ширины и расчёту
размеров перенесены из 27102 в [28556](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28556/).
Перенос текстовой палитры вверх отложен тимлидом в отдельную задачу
(комментарий 02.09 в 21:58); это не исправленное Figma-отклонение.

Ниже сохранены результаты предыдущего delivery. Они не описывают автоматически
состояние исправлений от 02–03 сентября.

Актуализация опубликована в `slider-autotests/main@5898a2b` по отдельному
разрешению пользователя на commit/merge/push. Контрольный набор: **7 PASS / 1 FAIL
за 233.33 секунды**, Editor `369d61156be829c8c6432c51553d380b1fb74f81`.
PASS: рост строк и нижняя граница высоты при смене шрифта, два сценария каретки,
цвет ссылки через форму, вставка URL с сохранением после reload, уменьшение
таблицы с одной и тремя строками. Добавлены отдельные проверки вставки URL и
минимальной высоты таблицы; сняты устаревшие XFAIL цвета ссылки и переноса адреса.
FAIL: оформление выбранного фрагмента применяется без адреса ссылки, но
исчезает после сохранения и reload. API-подготовка данных ещё требует
независимой проверки через UI; это не подтверждение прежнего link-transfer.
Полный регресс обоих доменов этим targeted-набором не заявляется.

| Scope | Permanent automation | Результат и граница доказательства |
| --- | --- | --- |
| Текстовые блоки | `tests/ui/test_editor_text_blocks.py` | создание и редактирование типов, списки, keyboard-flow, toolbar, ссылки, Undo/Redo, persistence/reload и legacy migration; пустые list-блоки проверяются как ожидаемые placeholders |
| Форматирование по образцу для текста | `tests/ui/test_editor_format_painter.py` | основной flow выделенный диапазон → выделенный диапазон PASS с API readback/reload; `__SLIDER_QA__.getFormatPainterSnapshot()` подтверждает состав скопированных marks |
| Figma visual-oracle форматной кисти | `tests/ui/test_editor_format_painter_visual.py` | 14/14 exact Figma frames автоматизированы: 6 shape и 8 text states, light/dark, default/active/applied, rendered geometry, cursor asset и contrast; targeted source/shape/text `5 PASS`, visual aggregate `19 PASS / 4 strict XFAIL` |
| Известный regression gap | strict XFAIL format-painter link-transfer | вместе с визуальными стилями переносится hyperlink/href; межзадачный конфликт требований не блокирует принятую доработку и ожидает архитектурного решения тимлида и аналитика |
| Известный accessibility gap | 4 strict XFAIL в Figma visual aggregate | кнопка форматной кисти имеет доступное имя и достаточный контраст, но `DIV role=menuitem` не получает клавиатурный фокус; одинаково для shape/text в light/dark |

Источник delivery: `slider-autotests/main@b820e297da5fece1b974878ef01f7651714e4922`;
Editor accepted `stage@2d1948b7c36653afcc036b9fab25335e3174de03`.
Функциональный verdict основан на targeted runtime, unit `63 PASS`, source и
независимом persisted readback. Дополнительный Figma gate подтверждён
targeted-прогоном `5 PASS` и валидным serial aggregate `19 PASS / 4 strict
XFAIL`; XFAIL относятся только к известному отсутствию keyboard focus.

## Accepted permanent stage_delta Wave1 — 2026-08-10

Источник исполнения: `slider-autotests develop@4f008db13e05ddacea777da6e2ec29741e2cc374`.

| Baseline row | Точный node | Layer | Сила покрытия | Product-contract boundary |
| --- | --- | --- | --- | --- |
| `BE-T02` | `tests/test_export_input_contracts.py::test_export_malformed_bearer_returns_typed_401_without_attachment` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `BE-T03` | `tests/test_export_input_contracts.py::test_export_authenticated_get_without_id_returns_404_without_attachment_or_mutation` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `BE-T13` | `tests/test_export_input_contracts.py::test_export_post_returns_explicit_outdated_403_without_artifact_or_source_mutation` | `stage_delta` | permanent characterization | `403` не является current product contract |
| `BE-T16` | `tests/test_export_input_contracts.py::test_convertor_rejects_wrong_extension_before_parser_and_creation` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `DASH-AUTH-T02` | `tests/test_dashboard_session_identity.py::test_valid_session_returns_same_sanitized_identity_once` | `stage_delta` | strict permanent transition | product acceptance не выдан |

Итог Wave1: `5` permanent transition nodes; `0/61` permanent behavior
automation; `0/61` product acceptance.

## Accepted permanent stage_delta Wave2 — 2026-08-10

Источник исполнения: `slider-autotests develop@78193ebd185f5da9afb9755f404145d905698d80`.

| Baseline row | Точный node | Layer | Сила покрытия | Product-contract boundary |
| --- | --- | --- | --- | --- |
| `DASH-PRES-T10` | `tests/ui/test_dashboard_presentation_contracts.py::test_open_exact_owned_presentation_card[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `DASH-PRES-T12` | `tests/ui/test_dashboard_presentation_contracts.py::test_escape_cancels_owned_card_rename_without_persistence[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `DASH-PRES-T13` | `tests/ui/test_dashboard_presentation_contracts.py::test_whitespace_blur_restores_owned_card_without_rename[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `DASH-PRES-T14` | `tests/ui/test_dashboard_presentation_contracts.py::test_utf16_title_boundaries_cancel_without_rename[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `DASH-PRES-T16` | `tests/ui/test_dashboard_presentation_contracts.py::test_owned_presentation_duplicate_has_exact_identity_and_inventory_delta[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |

Итог Wave2: `5` permanent transition nodes; runtime truth не изменён;
`0/61` permanent behavior automation; `0/61` product acceptance.

## Accepted permanent stage_delta Wave3 — 2026-08-10

Источник исполнения: `slider-autotests develop@fb9f0927a49ee23c59c9a7cb8edae8a5df0655df`.

| Baseline row | Точный node | Layer | Сила покрытия | Product-contract boundary |
| --- | --- | --- | --- | --- |
| `HIST-T02` | `tests/ui/test_editor_history_regression.py::test_public_text_creation_registers_one_reversible_history_action[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `HIST-T04` | `tests/ui/test_editor_history_regression.py::test_new_public_edit_after_undo_truncates_redo_branch[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `HIST-T07` | `tests/ui/test_editor_history_regression.py::test_undo_removes_exact_created_text_identity[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `HIST-T09` | `tests/ui/test_editor_history_regression.py::test_redo_restores_exact_pre_undo_text_identity[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `HIST-T16` | `tests/ui/test_editor_history_regression.py::test_undo_redo_preserves_exact_text_item_snapshot[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |

Итог Wave3: `5` permanent transition nodes; runtime truth не изменён;
`0/61` permanent behavior automation; `0/61` product acceptance; confirmed bugs `0`.

## Accepted permanent stage_delta Wave4 — 2026-08-10

Источник исполнения: `slider-autotests develop@40a43d4514030bb494ba05c2dd68e877b3f60b86`.

| Baseline row | Точный node | Layer | Сила покрытия | Product-contract boundary |
| --- | --- | --- | --- | --- |
| `HIST-T01` | `tests/ui/test_editor_history_regression.py::test_hydrated_editor_has_exact_disabled_history_baseline[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `HIST-T08` | `tests/ui/test_editor_history_regression.py::test_disabled_undo_has_no_activation_or_persistence_effect[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `HIST-T10` | `tests/ui/test_editor_history_regression.py::test_one_text_transaction_round_trips_without_api_mutation[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `HIST-T40` | `tests/test_editor_history_cleanup_contract.py::test_owned_history_presentation_cleanup_is_exact_and_fail_closed` | `stage_delta` | strict permanent transition; core `POST /api/rest_presentation` | product acceptance не выдан |

Итог Wave4: `4` permanent transition nodes; runtime truth не изменён;
`0/61` permanent behavior automation; `0/61` product acceptance; confirmed bugs `0`.

## Accepted permanent stage_delta Wave5 — 2026-08-10

Источник исполнения: `slider-autotests develop@ef804176fac0184b79debd938bf7f6296da98433`.

| Baseline row | Точный node | Layer | Сила покрытия | Product-contract boundary |
| --- | --- | --- | --- | --- |
| `AIP-T01` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_presentation_entry_opens_exact_idle_form_without_generation[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан; superseded literal `Ai` — non-current attribution gap, не bug |
| `AIS-T01` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_slide_entry_opens_exact_idle_form_without_generation[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |
| `AIS-T02` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_slide_multiline_whitespace_click_is_suppressed_without_generation[chromium]` | `stage_delta` | strict permanent transition | product acceptance не выдан |

Итог Wave5: `3` permanent transition nodes; cumulative permanent transition
nodes — `22`; runtime truth не изменён; `0/61` permanent behavior automation;
`0/61` product acceptance; confirmed bugs `0`.

## Accepted permanent stage_delta Wave6 — 2026-08-10

Источник исполнения: `slider-autotests develop@346a777dec1333c74f2f517025d0b143a26f03f5`.

| Baseline row | Точный node | Layer | Сила покрытия | Product-contract boundary |
| --- | --- | --- | --- | --- |
| `BE-T21` | `tests/test_export_input_contracts.py::test_pptx_to_pdf_get_exposes_exact_required_multipart_form` | `stage_delta` | strict permanent transition | form-readiness characterization; product acceptance не выдан |
| `DL-T07` | `tests/ui/test_dashboard_plan_role_guards.py::test_free_no_team_public_templates_match_api_multiset_or_empty_terminal[chromium]` | `stage_delta` | strict permanent transition | exact Free + NO_TEAM context; product acceptance не выдан |
| `DL-T13` | `tests/ui/test_auth_flow.py::test_test_account_login_profile_dashboard_and_public_logout[chromium]` | `stage_delta` | strict permanent transition | session-flow transition only; product acceptance не выдан |

`DL-T06` остаётся `NON_CURRENT_FIXTURE_TEST_DATA_BLOCKER`: permanent node и
credit отсутствуют, product finding не выдан. Итог Wave6: `3` permanent
transition nodes; cumulative permanent transition nodes — `25`; runtime truth
не изменён; `0/61` permanent behavior automation; `0/61` product acceptance;
confirmed bugs `0`.

## Accepted permanent stage_delta Wave7 — 2026-08-10

Источник исполнения: `slider-autotests develop@815fb96b11792a6d2636829fb9e2ef8e7216424c`.

| Baseline row | Точный node | Layer | Сила покрытия | Product-contract boundary |
| --- | --- | --- | --- | --- |
| `AUTH-T03` | `tests/test_auth_extended.py::test_protected_resource_without_auth_returns_typed_401_without_payload` | `stage_delta` | strict permanent transition | product acceptance не выдан; покрыта только missing-credentials ветка exact endpoint |
| `BL-T01` | `tests/test_library_api.py::test_library_upload_without_auth_has_typed_401_and_zero_storage_side_effect` | `stage_delta` | strict permanent transition | product acceptance не выдан; owner-visible prefix equality доказывает zero storage side effect |

`LIB-T03` остаётся `NON_CURRENT_BOUNDARY_EXCLUSION`: response substitution не
является естественным runtime-контрактом, permanent node и credit отсутствуют,
product finding не выдан. Итог Wave7: `2` permanent transition nodes;
cumulative permanent transition nodes — `27`; runtime truth не пересчитан;
`0/61` permanent behavior automation; `0/61` product acceptance; confirmed
bugs `0`.

| Область | Основные автотесты / node ids | Связанные требования | Сила покрытия | Оставшийся пробел |
| --- | --- | --- | --- | --- |
| Auth/login/profile | `tests/test_stage_actualization_flow.py`, `tests/test_auth*.py`, `tests/test_user*.py` | TB-AUTH, TB-USER | strict/partial | OAuth callback, logout invalidation, avatar cleanup |
| Dashboard presentations | `tests/test_dashboard*.py` | TB-DASH | partial | опасные UI-действия без sandbox |
| Templates | `tests/test_templates*.py` | TB-TMPL | partial | mutable cleanup |
| PPTX | `tests/test_pptx_convert*.py`, `tests/test_team_pptx_health_new.py` | TB-PPTX | partial | artifact read-back and cleanup |
| Export | `tests/test_export*.py`, `tests/ui/test_editor_pdf_export_settings.py` | TB-EXP, TB-EDITOR-007 | pass with manual gate | OS print/save and PDF artifact oracle |
| Payments | `tests/test_payments_basic.py`, `tests/test_payments_extended.py` | TB-PAY | partial | IPN/callback sandbox |
| AI UI/API | `tests/ui/test_ai_contracts.py`, `tests/ui/test_editor_dashboard_ai_layer.py`, `tests/test_ai_prompt_decode_contract.py` | TB-AI | partial | semantic quality evaluator |
| Security | `tests/test_security_xss.py`, `tests/test_security_sql_injection.py`, `tests/test_idor.py`, protected endpoint tests | TB-SEC | partial | CSP/HSTS/XFO/XCTO, CSRF, strict rate-limit, signed expired JWT |
| Landing UI | `tests/ui/test_public_smoke.py`, responsive/auth UI tests | TB-LANDING | partial | templates/plans/payment/blog/gallery/B2B/404 |
| Editor baseline | `tests/ui/test_editor_content_creation.py`, `tests/ui/test_editor_stable_contracts.py`, `tests/ui/test_editor_smoke.py` | TB-EDITOR-001..003 | partial | strict read-back, visual oracle |
| Editor Baseline Renewal | `tests/ui/test_editor_web_contract.py`, `test_editor_slide_lifecycle_regression.py`, `test_editor_history_regression.py` (включая `T28360-HISTORY-001`: template text → undo → redo → print + read-only `__SLIDER_QA__` snapshot), `test_editor_overlay_lifecycle.py`, `test_editor_table_picker_contract.py`, `test_editor_library_regression.py`, `test_editor_export_roundtrip.py`; API/auth/redaction companion tests | TB-EDITOR, TB-AUTH, TB-LIB, TB-EXP, task 28360 | current-framework-confirmed / mixed strict and partial | product deployment gate, artifact export, converter/reimport, online resync; historical data `9155` unavailable, покрыто disposable equivalent |
| Editor assets | `scripts/editor_assets_audit.py`, `tests/test_editor_assets_audit.py` | TB-EDITOR-004 | strict helper + manual runtime | live network gate |
| Format painter | `tests/ui/test_editor_format_painter.py` | TB-EDITOR-005 | accepted with gaps | strict visual/read-back hardening |
| Editor SVG color history | `tests/ui/test_editor_shape_style_transitions.py` | REQ-EDITOR-SVG-COLOR-HISTORY-001 | accepted / 7 permanent nodes plus extended sequence passed | stable `data-testid` hardening |
| PDF settings | `tests/ui/test_editor_pdf_export_settings.py` | TB-EDITOR-007 | pass with manual gate | saved PDF artifact inspection |
| Text blocks | `tests/ui/test_editor_text_blocks.py` | TB-EDITOR-010 | accepted with gaps | save/reload/export/import JSON, template/lorem/AI и полный visual oracle |
| Editor group line resize | 4 exact nodes in `tests/ui/test_editor_group_line_resize.py` | REQ-EDITOR-GROUP-RESIZE-LINES-001 | oracle v2 / UI not_run | ретест v2 |
| Editor slide size | fit/no-scale nodes plus `test_editor_slide_fit_centers_item_with_zero_coordinate[chromium]` | REQ-EDITOR-SLIDE-SIZE-001..009 | mixed / strict xfail | centering product fix; preview/export/dependent features |
| Editor group gradients | permanent node отсутствует | REQ-EDITOR-GROUP-GRADIENT-READONLY-001 | manual accepted / characterization passed | добавить observable SVG + reload regression |
| Editor ErrorModal | exact nodes in `tests/ui/test_editor_error_modal_behavior.py` | REQ-EDITOR-ERROR-LAYER-001..007 | product accepted / 12 passed + 1 locator drift | modal-scoped locator; dark-theme oracle |
| Template creation | Template API regression + manual UI | REQ-TEMPLATE-CREATION-FLOW-001 | accepted / partial | добавить Editor → URL → reload → Dashboard UI regression |
| Editor offline media | `test_editor_offline_image_persists_after_reconnect[chromium-drop]` | REQ-EDITOR-OFFLINE-MEDIA-001 | known issue / failed | исправить server src persistence и выполнить обязательный boundary retest |
| Blog/analytics/history/library/roles/fonts | domain API tests | TB-BLOG/TB-ANLYT/TB-HIST/TB-LIB/TB-ROLE/TB-FONT | xfail/partial/mixed | product decisions and fixtures |

## Обязательные статусы

| Статус | Значение |
| --- | --- |
| `strict` | Автотест проверяет заявленный контракт и падает при нарушении. |
| `partial` | Есть полезное покрытие, но assertion слабый, skip-prone или не закрывает весь контракт. |
| `skip-prone` | Покрытие зависит от окружения/данных; не считать зелёным release proof. |
| `xfail-known-bug` | Известный дефект зафиксирован `xfail strict`; это не pass. |
| `manual-only` | Проверка остаётся ручной из-за внешнего flow, артефакта или отсутствия testability hooks. |
| `product-decision` | Нужен контракт product/dev/security до ужесточения теста. |
| `env-blocked` | Проверка заблокирована окружением, а не доказанным дефектом продукта. |

## Принятая QA-база 2026-08-13: source rebind и stage delta

> **NOT_A_PRODUCT_VERDICT.** Пользователь принял тестовые сценарии и подтверждённые пробелы как текущую QA-базу, но не выдавал product PASS.

- source: Editor `3cbc20fd5aa3187378766b2b59793a8793de8358`, PPTX `5a0be3ce11d8a01fe9b0fa6a33606226214243ed`; остальные source bindings не изменены;
- design: `130/130` scenarios, `235` cases; новые `EF-NUM-001`, `EF-NUM-002`, `PPTX-IMP-006` дают 3 scenarios и 10 non-normative cases;
- oracle provenance: `62/130` (8 PROVEN_EXPECTED, 54 ORACLE_REQUIRED, 68 UNKNOWN);
- inventory: `50/130`; P0 `15/37`, P1 `29/86`, P2 `4/5`, P3 `2/2`;
- PowerPoint mapping: `0/33`; automation `1/12`; runtime `0/29`; docs ownership `161/161`; product credit `0`.

`docs_ownership_sync=161/161` получен отдельной закрытой сверкой: исходные 123
knowledge parents закрыты Product-решением, а 38 атомарных требований из
принятых SPLIT-рекомендаций добавлены как новые requirement parents. Физический
реестр содержит 84 требования, из них 73 current; 10 широких исходников
сохранены как superseded, один — как merged. Это не меняет замороженные
130 scenarios/235 cases и не выдаёт implementation PASS или runtime credit.

LAND-BASE-003-01 сохраняет исторические pre-product framework failures и
последующий `PROBE_BUG / CAPTCHA_VARIANT_NOT_BOUND`: probe безусловно ожидал
`e-captcha`, хотя source допускает две CAPTCHA-ветви. Активная runtime-ветвь
осталась `UNOBSERVED`; это не product bug, не Product PASS и не runtime credit.

### Методология PowerPoint-сопоставления

Принят QA-контракт нормализации идентичности, текста, геометрии, цвета,
отношений и intentional differences. Он не принимает ни одну строку
сопоставления автоматически: 8 строк остаются candidate, 25 — unknown,
`mapped=0/33`. Каноническая машинная запись:
[`powerpoint-normalization-methodology.json`](../knowledge/powerpoint-normalization-methodology.json).

## Accepted43 reconciliation

Behavior/scenario: `171/171`; cases: `315`; inventory: `50/171`; oracle: `103/171`; PowerPoint QA mapping: `25/53`; Product parity: `0/53`; automation `1/12`, runtime `0/29`. Product verdict `NOT_ISSUED`, credit `0`.

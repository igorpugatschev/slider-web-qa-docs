# Baseline Renewal редактора и базовых API-контрактов

```yaml
freshness_status: current
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Test Basis Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: accepted Wave1-Wave7 evidence; accepted all-7 frozen inventory/checkpoint; slider-autotests main@21c11af7daee720db537db95832ae48c3ad56e0a
last_verified: 2026-08-12
acceptance_gate: Controller-authorized durable transfer; all-7 design accepted, framework blocker resolved; NOT_A_PRODUCT_VERDICT
socraticode_baseline: "passport valid; Editor/Flask snapshots remain deployed-stage-under-test candidates"
test_surface: Editor lifecycle, history, overlays, table picker, Library, export, auth boundaries and runtime-output redaction
manual_gap: product release verdict и перевод Editor/Flask snapshot в accepted-stage требуют отдельного актуального deployment/runtime gate
```

## Current baseline renewal: closed design population 127

> **NOT_A_PRODUCT_VERDICT.** Этот раздел фиксирует принятую полноту test design,
> oracle provenance и открытые linkage/testability states нового цикла. Он не
> заменяет исторический product arbitration `55/61`, не выдаёт runtime credit и
> не означает product `PASS`.

Принятый frozen inventory содержит `127` behavior rows и `127` scenario parents
с `225` test cases. Распределение: Dashboard — `12`, Editor — `40`, Flask —
`41`, Landing — `12`, PPTX — `13`, Web Search — `9`. Design completeness:
`127/127`; source provenance: `CONFIRMED 127/127`, но source не является
нормативным oracle. Requirement provenance остаётся `INFERRED 127/127`.

Oracle provenance намеренно не усилен: `PROVEN_EXPECTED = 8`, полностью
владельческие `ORACLE_REQUIRED = 51`, `UNKNOWN = 68`; всего адресуемых oracle
rows `59/127`. Inventory и transitions сохраняют `UNCLASSIFIED 127/127`;
scenario design имеет `unclassified_scenarios = 0`. Статусы `UNKNOWN`,
`ORACLE_REQUIRED` и `TESTABILITY_GAP` запрещено интерпретировать как pass.

PowerPoint reference mapping имеет отдельный знаменатель `30`: mapping complete
`0/30`, normalization authority `0/30`, `ORACLE_REQUIRED 30/30`, accepted parity
`0/30`. Этот знаменатель не складывается со `127` behaviors и не является
automation/runtime coverage.

Framework security blocker frozen checkpoint закрыт техническим владельцем в
`slider-autotests main@21c11af7daee720db537db95832ae48c3ad56e0a`.
Это снимает только framework blocker и не меняет product credit (`0`) или
product status (`NOT_RUN`) frozen baseline.

### Immutable provenance

- frozen inventory SHA-256:
  `147a3160d8ce7718af638a9a2ad6b0ec3047eb238edff3aad1bf827fc22cf033`;
- accepted all-7 checkpoint SHA-256:
  `6caac779e6983bddef0da1104f81deb89ca3e5ee3b6e2bbe1889a3f37392cdf9`;
- checkpoint manifest SHA-256:
  `3be81d123427beb972fcd45be1eec2deabef4cb6af3d1161c643d5aaee06a792`;
- durable full row/case ID-set: [all-7 knowledge ledger](../knowledge/baseline-renewal-ledger.json);
- framework resolution: `slider-autotests main@21c11af7daee720db537db95832ae48c3ad56e0a`;
- coverage/backlog owner: [карта автоматизации](../traceability/automation-coverage-map.md)
  и [актуальные пробелы](../gaps/coverage-gaps.md).

`docs_ownership_sync`: `slider-qa-docs` хранит этот current team-facing
baseline; `slider-autotests` хранит исполняемый framework и mutation/security
gate; `CodexCLI` сохраняет ignored immutable source artifacts и governance.
Raw runtime bodies, session reports и previous-cycle credit сюда не перенесены.

`qa_control_baseline_check`: `slider-qa-docs main@8911f23eedb1e5615598957ae25edbd75cbb3ff6`
до этой правки; `slider-autotests main@21c11af7daee720db537db95832ae48c3ad56e0a`;
`CodexCLI@48c4c2853000646df710fb1b80036e1bbe0a993a` как владелец frozen artifacts.
SocratiCode: `SKIP(manual refresh not authorized; accepted immutable artifacts
used)`. Product deployment/runtime verdict: `NOT_RUN`, product `PASS` не
выводится.

## Назначение

Этот документ фиксирует принятую версию исполняемого regression surface, а не
объявляет новый product release принятым. Каноническая реализация находится в
`slider-autotests`; здесь хранится командная модель покрытия, сила oracle и
оставшиеся ограничения.

## Текущий итог пилота

Финальный Controller arbitration пересмотрел накопленные terminal evidence по
ограниченному product oracle и принял поведение в `55` из `61` baseline rows.
Текущий итог: `product acceptance = 55/61` (`90,16%`), статус
`PARTIAL_ACCEPTANCE`; для P0/P1: `52/57` (`91,23%`). Оставшиеся `6` rows не наследуют acceptance из
технически успешного preflight, HTTP-ответа или pytest exit code.

Это не `BASELINE_RENEWAL_READY_98` и не conformance/release `PASS`: порог
`98%` не достигнут, а deployment identity и release gate остаются отдельными
условиями. Значения `product acceptance = 0/61` внутри описаний Wave1-Wave7 —
исторические wave-local snapshots, показывающие состояние до финального
арбитража. Они `SUPERSEDED_FOR_CURRENT_TOTAL`, но сохраняются как история и не
переписывают силу соответствующего permanent transition evidence.

`Permanent behavior automation` — отдельная метрика. Финальный product
arbitration не превращает runtime evidence автоматически в постоянные pytest
nodes и не присваивает automation credit без точной ссылки на собранный node.

## Соответствие фреймворка пирамиде тестирования

Актуальный локальный inventory `slider-autotests`
`develop@38ec72a0351656f5880027891b5d82e5e9973adf` содержит:

| Инвентарная группа | Pytest nodes | Доля |
| --- | ---: | ---: |
| API/helper | 1808 | 88,07% |
| UI | 239 | 11,64% |
| UI-MCP | 6 | 0,29% |
| Всего | 2053 | 100% |

Тонкая UI-вершина относительно API/helper surface подтверждена. Формальный
verdict: `PARTIAL / CLASSIFICATION_GAP`. Группа `API/helper` объединяет
продуктовые API, framework и helper tests; текущий inventory не разделяет все
nodes на `unit`, `component`, `service/API` и `UI/E2E`. Поэтому эти числа не
доказывают полное соответствие классической пирамиде и не позволяют выдумать
unit/component coverage. Для полного verdict требуется ортогональная
машиночитаемая `test_level`-классификация каждого node, отдельная от lifecycle
layers `prod_regression`, `stage_delta`, `known_issues` и `quarantine`, с
`unclassified = 0`.

## Принятый test surface

| Область | Проверяемый контракт | Исполняемое покрытие | Приоритет |
| --- | --- | --- | --- |
| Editor shell | desktop shell видим, доступен для действия и не деградирует в нерабочее состояние | `tests/ui/test_editor_web_contract.py` | P0 |
| Slide lifecycle | новый слайд сохраняет identity, order и background после reload | `tests/ui/test_editor_slide_lifecycle_regression.py` | P0 |
| History | Undo/Redo восстанавливают точную identity и обрезают redo branch после нового действия | `tests/ui/test_editor_history_regression.py` | P0 |
| Overlay lifecycle | закрытый media overlay не перехватывает следующее действие toolbar | `tests/ui/test_editor_overlay_lifecycle.py` | P1 |
| Table picker | одно действие открывает один picker без скрытой мутации презентации | `tests/ui/test_editor_table_picker_contract.py` | P1 |
| Library UI/API | `null` tree восстанавливается как пустое состояние; unauth upload даёт типизированный `401` без storage side effect | `tests/ui/test_editor_library_regression.py`, `tests/test_library_api.py` | P0/P1 |
| Export boundary | Editor export сохраняет marker structure/editability; converter/reimport остаются вне scope | `tests/ui/test_editor_export_roundtrip.py` | P1 |
| Auth boundary | отсутствие/повреждение/истечение токена и boundary email имеют типизированный oracle | `tests/test_auth_extended.py` | P0 |
| Evidence safety | fixture values, failure rendering и Allure channels редактируются до публикации | `tests/test_runtime_output_redaction.py`, `utils/runtime_output_redaction.py` | P0 |

## Принятый permanent stage_delta Wave1

| Baseline row | Точный pytest node | Принятый oracle | Статус |
| --- | --- | --- | --- |
| `BE-T02` | `tests/test_export_input_contracts.py::test_export_malformed_bearer_returns_typed_401_without_attachment` | malformed Bearer получает типизированный `401`, attachment отсутствует, task-owned model hash не меняется | permanent transition coverage |
| `BE-T03` | `tests/test_export_input_contracts.py::test_export_authenticated_get_without_id_returns_404_without_attachment_or_mutation` | authenticated GET без `id` получает `404`, attachment отсутствует, task-owned model hash не меняется | permanent transition coverage |
| `BE-T13` | `tests/test_export_input_contracts.py::test_export_post_returns_explicit_outdated_403_without_artifact_or_source_mutation` | явная устаревшая POST-ветка сохраняет принятый `403` fingerprint, не создаёт artifact и не меняет source model | permanent characterization coverage; не current product contract |
| `BE-T16` | `tests/test_export_input_contracts.py::test_convertor_rejects_wrong_extension_before_parser_and_creation` | `.txt` отклоняется как `422` до parser, без attachment и изменения owner-scoped DB aggregate | permanent transition coverage |
| `DASH-AUTH-T02` | `tests/test_dashboard_session_identity.py::test_valid_session_returns_same_sanitized_identity_once` | две независимые пары profile/team reads дают одну sanitized Business TEAM_ADMIN identity | permanent transition coverage |

Пять узлов дают пять permanent transition credits. Они не закрывают целиком ни
один из 61 behavior rows: `permanent behavior automation = 0/61`,
`product acceptance = 0/61`. `BE-T13` остаётся только характеристикой принятой
runtime-ветки и не публикуется как нормативное поведение продукта.

## Принятый permanent stage_delta Wave2

| Baseline row | Точный pytest node | Принятый oracle | Статус |
| --- | --- | --- | --- |
| `DASH-PRES-T10` | `tests/ui/test_dashboard_presentation_contracts.py::test_open_exact_owned_presentation_card[chromium]` | exact task-owned card открывает `/dashboard/edit_pres` с единственным `presentation_id`, совпадающим с API read-back | permanent transition coverage |
| `DASH-PRES-T12` | `tests/ui/test_dashboard_presentation_contracts.py::test_escape_cancels_owned_card_rename_without_persistence[chromium]` | Escape отменяет draft; rename request отсутствует, API model и reload card не меняются | permanent transition coverage |
| `DASH-PRES-T13` | `tests/ui/test_dashboard_presentation_contracts.py::test_whitespace_blur_restores_owned_card_without_rename[chromium]` | whitespace blur восстанавливает исходный title; rename request отсутствует, API model и reload card не меняются | permanent transition coverage |
| `DASH-PRES-T14` | `tests/ui/test_dashboard_presentation_contracts.py::test_utf16_title_boundaries_cancel_without_rename[chromium]` | `maxlength=50` соблюдает UTF-16 boundary datasets; каждый draft отменяется без rename и persistence | permanent transition coverage |
| `DASH-PRES-T16` | `tests/ui/test_dashboard_presentation_contracts.py::test_owned_presentation_duplicate_has_exact_identity_and_inventory_delta[chromium]` | duplicate получает новый exact ID, inventory delta равен `+1`, source fingerprint неизменен, оба owned ID очищены | permanent transition coverage |

Wave2 добавляет пять permanent transition nodes. Runtime classification не
пересчитывается этой docs-синхронизацией; `permanent behavior automation = 0/61`
и `product acceptance = 0/61` сохраняются.

## Принятый permanent stage_delta Wave3

| Baseline row | Точный pytest node | Принятый oracle | Статус |
| --- | --- | --- | --- |
| `HIST-T02` | `tests/ui/test_editor_history_regression.py::test_public_text_creation_registers_one_reversible_history_action[chromium]` | создание exact text ID регистрирует одно обратимое действие: Undo удаляет ID, Undo становится disabled, Redo — enabled | permanent transition coverage |
| `HIST-T04` | `tests/ui/test_editor_history_regression.py::test_new_public_edit_after_undo_truncates_redo_branch[chromium]` | новое exact text ID после Undo заменяет отменённую ветку; Redo disabled, visible identity set содержит только новый ID | permanent transition coverage |
| `HIST-T07` | `tests/ui/test_editor_history_regression.py::test_undo_removes_exact_created_text_identity[chromium]` | Undo удаляет exact созданный text ID и оставляет пустой identity set при доступном Redo | permanent transition coverage |
| `HIST-T09` | `tests/ui/test_editor_history_regression.py::test_redo_restores_exact_pre_undo_text_identity[chromium]` | Redo восстанавливает тот же exact text ID, удалённый предыдущим Undo | permanent transition coverage |
| `HIST-T16` | `tests/ui/test_editor_history_regression.py::test_undo_redo_preserves_exact_text_item_snapshot[chromium]` | после Undo/Redo exact text ID и безопасный type/content-hash/cardinality snapshot совпадают с pre-Undo | permanent transition coverage |

Wave3 добавляет пять permanent transition nodes с отдельным task-owned
presentation lifecycle и fail-closed cleanup. Runtime classification не
пересчитывается; `permanent behavior automation = 0/61`, `product acceptance =
0/61` и `confirmed bugs = 0` сохраняются.

## Принятый permanent stage_delta Wave4

| Baseline row | Точный pytest node | Принятый oracle | Статус |
| --- | --- | --- | --- |
| `HIST-T01` | `tests/ui/test_editor_history_regression.py::test_hydrated_editor_has_exact_disabled_history_baseline[chromium]` | task-owned Editor гидратирует exact slide/board identity при пустом text set; Undo/Redo disabled, canonical presentation hash неизменен | permanent transition coverage |
| `HIST-T08` | `tests/ui/test_editor_history_regression.py::test_disabled_undo_has_no_activation_or_persistence_effect[chromium]` | disabled Undo/Redo сохраняют exact hydrated baseline; `POST /api/rest_presentation` с `mode=set` отсутствует, canonical API hash неизменен | permanent transition coverage |
| `HIST-T10` | `tests/ui/test_editor_history_regression.py::test_one_text_transaction_round_trips_without_api_mutation[chromium]` | один text transaction проходит Undo/Redo с exact snapshot equality, а canonical API hash остаётся pre-transaction | permanent transition coverage |
| `HIST-T40` | `tests/test_editor_history_cleanup_contract.py::test_owned_history_presentation_cleanup_is_exact_and_fail_closed` | exact-ID delete подтверждается core endpoint `POST /api/rest_presentation` (`mode=get`) как `404` либо exact legacy absent envelope; cleanup fail-closed | permanent transition coverage |

Для `HIST-T40` supporting lifecycle endpoints — `GET /api/v1/user` и
`DELETE /api/v1/dashboard/presentation/{presentation_id}`; core endpoint
атрибуции и независимого absence oracle — `POST /api/rest_presentation`.
Wave4 добавляет четыре permanent transition nodes, не пересчитывая runtime
truth: `permanent behavior automation = 0/61`, `product acceptance = 0/61`,
`confirmed bugs = 0`.

## Принятый ретест задачи 28360 — история действий и рендер

Источник: Editor `stage@b017366b8cacbd9dd1890be2bcff17907eaef8af`,
`slider-autotests main@cb59c19`. Runtime gate olddev: полный модуль истории
`10/10 PASS`, `0` failures/errors/skips, 2026-08-31.

| Task case | Точный pytest node | Принятый oracle | Итог |
| --- | --- | --- | --- |
| `T28360-HISTORY-001` | `tests/ui/test_editor_history_regression.py::test_template_text_undo_redo_then_print_keeps_editor_renderable[chromium]` | Пользователь добавляет доступный шаблон с текстом, выполняет Undo и Redo, затем открывает печать. Слайдбар восстанавливает тот же набор слайдов; DOM содержит текст; read-only `__SLIDER_QA__.getTextAriaSnapshot()` подтверждает одинаковую модель text items до Undo и после Redo; печать не разрушает current board. | accepted / automated PASS |

Регресс непосредственно покрывает root cause из MR 423: после Redo текст
шаблона обязан быть корректно размонтирован/восстановлен до обращения к старому
`editorRef`. Старый сценарий из первого сообщения использовал презентацию `9155`,
которая больше недоступна как полезные test data; это `TEST_DATA_LIMITATION`,
а не product bug. HAR-вложение карточки использовано для подтверждения исходного
контекста, но его содержимое не извлекалось через обход авторизованной Bitrix
сессии.

## Принятый permanent stage_delta Wave5

| Baseline row | Точный pytest node | Принятый oracle | Статус |
| --- | --- | --- | --- |
| `AIP-T01` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_presentation_entry_opens_exact_idle_form_without_generation[chromium]` | публичный вход открывает точную idle-форму презентации; submit disabled, AI/upload requests отсутствуют, model/balance/child inventory неизменны | permanent transition coverage |
| `AIS-T01` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_slide_entry_opens_exact_idle_form_without_generation[chromium]` | публичный вход открывает точную idle-форму одного слайда; submit disabled, AI/upload requests отсутствуют, model/balance/child inventory неизменны | permanent transition coverage |
| `AIS-T02` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_slide_multiline_whitespace_click_is_suppressed_without_generation[chromium]` | whitespace prompt разрешает публичный click, но trimmed handler не запускает generation/upload; форма остаётся открыта, model/balance/child inventory неизменны | permanent transition coverage |

Во всех трёх узлах browser/API identity совпадает и имеет effective role
`Business TEAM_ADMIN`; task-owned presentation удаляется fail-closed. Ранее
использованный literal title-label `Ai` для AIP superseded текущим source-bound
вариантом `ИИ`: это `NON_CURRENT_ATTRIBUTION_GAP`, а не product bug и не
отдельный acceptance oracle. Wave5 добавляет три permanent transition nodes;
runtime truth не пересчитывается, `permanent behavior automation = 0/61`,
`product acceptance = 0/61`, `confirmed bugs = 0`.

## Принятый permanent stage_delta Wave6

| Baseline row | Точный pytest node | Принятый oracle | Статус |
| --- | --- | --- | --- |
| `BE-T21` | `tests/test_export_input_contracts.py::test_pptx_to_pdf_get_exposes_exact_required_multipart_form` | один публичный `GET /api/pptx_to_pdf` возвращает ровно одну semantic multipart POST-форму с required `template_file`, без upload/download/mutation | permanent transition coverage |
| `DL-T07` | `tests/ui/test_dashboard_plan_role_guards.py::test_free_no_team_public_templates_match_api_multiset_or_empty_terminal[chromium]` | exact Free + NO_TEAM fixture открывает публичные шаблоны; API/UI multiset имён совпадает либо виден exact empty terminal, mutation requests отсутствуют | permanent transition coverage |
| `DL-T13` | `tests/ui/test_auth_flow.py::test_test_account_login_profile_dashboard_and_public_logout[chromium]` | один public login связывает browser/API identity, приводит в Dashboard, а один public logout возвращает guest login surface без product-data mutation | permanent transition coverage |

`DL-T06` не получил permanent selector: попытка конверсии остановлена как
`NON_CURRENT_FIXTURE_TEST_DATA_BLOCKER`. Это не current product contract, не
product finding и не automation credit. Wave6 добавляет три permanent
transition nodes; runtime truth не пересчитывается, `permanent behavior
automation = 0/61`, `product acceptance = 0/61`, `confirmed bugs = 0`.

## Принятый permanent stage_delta Wave7

| Baseline row | Точный pytest node | Принятый oracle | Статус |
| --- | --- | --- | --- |
| `AUTH-T03` | `tests/test_auth_extended.py::test_protected_resource_without_auth_returns_typed_401_without_payload` | один unauthenticated `GET /api/v1/auth/token/verify` возвращает typed `401` с единственным полем `detail`; protected payload и token fields отсутствуют | permanent transition coverage |
| `BL-T01` | `tests/test_library_api.py::test_library_upload_without_auth_has_typed_401_and_zero_storage_side_effect` | один unauthenticated small multipart upload получает typed `401` без `data`; owner-visible library prefix до и после запроса имеет cardinality `0` | permanent transition coverage |

`LIB-T03` не входит в accepted permanent set: его прежняя ветка требовала
response substitution и остаётся `NON_CURRENT_BOUNDARY_EXCLUSION`. Это не
current product contract, не product finding и не automation credit. Wave7
добавляет два permanent transition nodes; runtime truth не пересчитывается,
`permanent behavior automation = 0/61`, `product acceptance = 0/61`,
`confirmed bugs = 0`.

## Связь с моделями состояний

| Flow / transition | Покрытие | Классификация |
| --- | --- | --- |
| `SM-EDITOR-PRESENTATION-PERSISTENCE`, `TR-EDITOR-PRESENTATION-PERSISTENCE-001` | открытие/hydration shell и read-back после reload | automated regression |
| `SM-EDITOR-PRESENTATION-PERSISTENCE`, `TR-EDITOR-PRESENTATION-PERSISTENCE-004` | slide mutation и history state до persistence | automated partial; atomic autosave matrix остаётся gap |
| `SM-EDITOR-OFFLINE-MEDIA`, `TR-EDITOR-OFFLINE-MEDIA-001` | overlay/library recovery не должны блокировать следующее действие | adjacent recovery coverage; online sync не доказан |

Для остальных новых контрактов отдельный принятый state-machine flow не
требуется: они являются interaction/security/evidence-safety boundaries.
`unclassified_transitions: 0` в применимом subset.

## Принятый инвентарь и доказательства

- commit framework: `815fb96b11792a6d2636829fb9e2ef8e7216424c`;
- inventory: `2011` pytest nodes, `139` test files, `1767 API/helper`, `1835 prod_regression`, `176 stage_delta`,
  `0 known_issues`, `0 quarantine`, `0 unclassified`;
- accepted permanent nodes: Wave1 `5 GREEN`, Wave2 `5 GREEN`, Wave3 `5 GREEN`, Wave4 `4 GREEN`, Wave5 `3 GREEN`, Wave6 `3 GREEN`, Wave7 `2 GREEN`;
- pre-commit collection: `2011 tests collected`, включая `238 Playwright UI`;
- impact mapping: `139` test files, `166` endpoints;
- `xfail` не интерпретируется как product pass;
- полный product verdict, artifact-level export oracle, converter/reimport,
  online resync и новый deployment identity не входят в эту фиксацию.

## Владение

```yaml
qa_control_baseline:
  codexcli: main@881c726369ec25071440e7bd1b04345bf8b1e816
  codexcli_change: none
  slider_autotests: develop@815fb96b11792a6d2636829fb9e2ef8e7216424c
  slider_qa_docs: main@HEAD
  slider_qa_docs_publication_parent: 98733f5e9f19f9d2cc7c0bb39f443933d6f8b391
  self_reference_note: exact publication SHA подтверждается delivery gate HEAD == origin/main
```

```yaml
docs_ownership_sync:
  acceptance_status: accepted
  slider_qa_docs:
    action: updated
    reason: синхронизированы два точных Wave7 permanent stage_delta nodes без product acceptance; LIB-T03 сохранён как non-current response-substitution boundary exclusion без credit и product finding
  slider_autotests:
    action: kept-technical
    reason: tests, helpers, mappings and generated inventories remain canonical
  codexcli:
    action: governance-only
    reason: cross-repo SHA baseline records repository integrity
  socraticode_baseline: SKIP(no sync/index; stage identity unchanged)
```

## Принятая QA-база 2026-08-13: source rebind и stage delta

> **NOT_A_PRODUCT_VERDICT.** Пользователь принял тестовые сценарии и подтверждённые пробелы как текущую QA-базу, но не выдавал product PASS.

- source: Editor `3cbc20fd5aa3187378766b2b59793a8793de8358`, PPTX `5a0be3ce11d8a01fe9b0fa6a33606226214243ed`; остальные source bindings не изменены;
- design: `130/130` scenarios, `235` cases; новые `EF-NUM-001`, `EF-NUM-002`, `PPTX-IMP-006` дают 3 scenarios и 10 non-normative cases;
- oracle provenance: `62/130` (8 PROVEN_EXPECTED, 54 ORACLE_REQUIRED, 68 UNKNOWN);
- inventory: `50/130`; P0 `15/37`, P1 `29/86`, P2 `4/5`, P3 `2/2`;
- PowerPoint mapping: `0/33`; automation `1/12`; runtime `0/29`; docs ownership `161/161`; product credit `0`.

`docs_ownership_sync=161/161` получен после принятия полного Product-пакета:
5 исходных требований получили узкую current-версию, 10 широких требований
сохранены как superseded и раскрыты в 38 атомарных current-требований, одно
объединено с accepted target. Реестр требований содержит 84 физических записи
и 73 current-контракта. Product implementation PASS, runtime и automation
credit из этого решения не следуют; замороженная design population остаётся
130 scenarios/235 cases до отдельной linkage/design reconciliation.

LAND-BASE-003-01 сохраняет исторические pre-product framework failures и
последующий `PROBE_BUG / CAPTCHA_VARIANT_NOT_BOUND`: probe безусловно ожидал
`e-captcha`, хотя source допускает две CAPTCHA-ветви. Активная runtime-ветвь
осталась `UNOBSERVED`; это не product bug, не Product PASS и не runtime credit.

Нормализационный PowerPoint-контракт принят только как QA-методология:
он задаёт fail-closed правила сравнения, но не выдаёт product equivalence.
Текущий результат — `0/33` mapped rows; вопросы по 8 candidate и 25 unknown
строкам остаются у Product owners.

## Accepted43 и Safe10 QA design/linkage transfer

Принятая QA-модель содержит `171` behavior/scenario и `315` case. Design `171/171`, oracle provenance `103/171`, inventory `171/171` (P0 `38/38`, P1 `124/124`, P2 `7/7`, P3 `2/2`). Это принятая модель проверки, а не Product implementation PASS.

Runtime denominator membership перенесён как exact closed set `29` case IDs у `12` parent behaviors в [runtime29 reconciliation](../knowledge/runtime29-membership-reconciliation.json). Исходный checkpoint честно сохраняет `denominator_frozen=false`: перенос фиксирует membership, но не замораживает policy и не присваивает retrocredit. Runtime остаётся `0/29`, Product credit — `0`; case definitions не изменены.


PowerPoint remaining28 exact2 перенесён в [durable reconciliation](../knowledge/ppt-remaining28-reconciliation.json): `EF-CURVE-ANIMATION-PREVIEW-001` получил `QA_METHODOLOGY_ACCEPTED` по exact animation profile с нормализованной geometry/rotation и без универсального timing tolerance; Product parity остаётся `ORACLE_REQUIRED`, runtime `NOT_RUN`. `PRA-TEXT-MODEL-CANDIDATE-001-AI-ACTIONS` исключён как `NOT_APPLICABLE`, а downstream export остаётся у `PRA-TEXT-MODEL-CANDIDATE-001-EXPORT-PPT` без двойного учёта. QA mapping `25/53 -> 26/52`, Product parity `0/53 -> 0/52`, legacy remaining `26`; oracle, runtime и Product verdict не изменены.

### Принятая R1 authority reconciliation

Exact28 оставшихся inventory rows получили terminal `TESTABILITY_GAP` dispositions по принятому R1 без Product/runtime credit; inventory `171/171`, UNCLASSIFIED `0`. Exact26 оставшихся PowerPoint QA rows закрыты: `EF-CANVAS-001` — exact selection profile (один task-owned stable-ID item, `NONE_SELECTED -> ITEM_SELECTED`, публичный deselect/reselect того же ID; cardinality/role/type/z-order; persistence/export/timing/cross-format raw-ID equality исключены), legacy25 — принятые terminal gaps. PowerPoint QA mapping `52/52`; Product parity `0/52`, oracle provenance `103/171`, Product verdict `NOT_ISSUED`. После exact2 EF-AUTH-001 и exact3 EF-AUTH-002 successor-ов automation составляет `3/12`, runtime terminal coverage — `5/29`; остальные runtime cases остаются `NOT_RUN`. Канонический authority: [R1 reconciliation](../knowledge/r1-acceptance-reconciliation.json), [user receipt](../knowledge/r1-user-acceptance-receipt.json), [exact2 execution reconciliation](../knowledge/ef-auth-001-exact2-execution-reconciliation.json) и [exact3 execution reconciliation](../knowledge/ef-auth-002-exact3-execution-reconciliation.json).

### EF-AUTH-001 exact2 observational execution

Два permanent `stage_delta` node из `slider-autotests` content `a812ef059595c63c9c3100a203f36c39b89e9cac`, доставленного clean HEAD `324c8e075fd1d986fdd59d1dc763f83b7bcad87c`, независимо сверены как `PASS/PASS`: позитивный login с same-identity readback и один invalid-password denial без identity/token/protected payload. Evidence ceiling — `CONTROLLER_OBSERVED_TERMINAL_SUMMARY`: raw log, timestamps, cwd и run ID не материализованы; attempt `1`, retries `0`.

Результат даёт `runtime 0/29 -> 2/29` и ровно один parent automation credit `1/12 -> 2/12`. Он не выдаёт Product credit/verdict, не наследует exact-case oracle родительскому сценарию и не объявляет закрытие клиента JWT revoke. Отсутствие публичного revoke остаётся cleanup limitation, но не блокирует эти basic auth observations.

### EF-AUTH-002 exact3 observational execution

Три permanent observational node из delivered clean `slider-autotests` `main@88ceaee648d3a6bcece89477249e240d9c89183e` независимо сверены как PASS: valid-token identity readback, invalid-token denial без identity/protected payload и refresh rotation с сохранением identity. Evidence ceiling — JUnit-bound controller summary: raw log, timestamps и cwd не материализованы; attempt `1`, retries `0`, recovery `0`. Cleanup ограничен закрытием isolated client/context; server-side revoke и zero-session invariant не заявлены.

Результат даёт current `runtime 2/29 -> 5/29` и ровно один parent automation credit `2/12 -> 3/12`. Exact-case product oracle остаётся `UNKNOWN`, Product credit/verdict — `0/NOT_ISSUED`, source equivalence — `false`; historical runtime29 snapshot `0/29` не переписывается.

## Delivery задач 27102, 28396 и 27856 — таблицы и календарь Gantt

Дата фиксации: 2026-09-01. Исполняемый источник: `slider-autotests/main@c678c106c481a166acede5327971db01bdfc331d`.

### Нативные таблицы — задачи 27102 и 28396

В `main` доставлено атомарное UI-покрытие создания, ввода и очистки данных,
структурных операций со строками, столбцами и ячейками, клавиатурной
навигации, внутреннего и внешнего clipboard, форматирования, alternating rows,
undo/redo и изменения размеров. Дополнительно подтверждены:

- live-применение и сохранение глобального стиля таблицы;
- format painter с переносом оформления без замены данных целевой таблицы;
- сохранение в Chrome и Yandex Browser; Edge имеет честный environment skip,
  потому что браузер не установлен на текущем Mac;
- PPTX roundtrip реальной копии презентации `2867`: таблицы `11×5` и три
  таблицы `3×6` сохранили размерность и структуру;
- source/component contracts legacy migration и прозрачности границ: `5/5 PASS`.

Открытые ограничения доказательства: четыре доступные старые презентации уже
хранят нативную модель `chartType=table` и не дают legacy payload; endpoint
истории версий вернул HTTP 500. Полный UI-кейс прозрачности границ пока не
имеет стабильного публичного входа. Эти ограничения не отменяют полученные
PASS, но не должны трактоваться как проверка отсутствующего входного класса.

### Календарь Gantt — задача 27856

Файл `tests/ui/test_editor_gantt_calendar.py` покрывает открытие
календаря из шапки диаграммы, визуальный контракт тёмной темы, элементы правой
панели, навигацию по годам, resize, отрицательные и неполные даты, выбор
диапазона и редактирование уже существующего промежутка.

После исправления `27856 Fix not saved Gantt Calendar changes` на
`slider-web-editor/stage@ae037f8fbf058bac996948010fa41bf49029f594`
пользовательская приёмка 2026-09-01 подтвердила три persistence-перехода:

- изменение периода через шапку диаграммы;
- изменение существующего диапазона через «Изменить промежуток»;
- ручное изменение длины отображаемого диапазона.

Во всех трёх сценариях новое состояние сохраняется и остаётся после reload.
Результат ручной приёмки: `3/3 PASS`; новых дефектов календаря не выявлено.
Прежние `BUG-27856-GANTT-HEADER-RANGE-NOT-PERSISTED` и
`BUG-27856-GANTT-EXISTING-RANGE-NOT-PERSISTED` закрыты исправлением и больше
не являются current known issues. Старые автоматические падения после
исправления классифицированы как преждевременный reload теста до завершения
persistence, а не как повторное воспроизведение продуктового дефекта.

Итог delivery: автоматизация всех трёх задач смержена в `slider-autotests/main`.
Product verdict задачи 27856: `PASS`, задача принята полностью.

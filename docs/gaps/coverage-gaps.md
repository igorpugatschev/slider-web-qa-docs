# Актуальные пробелы покрытия

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: normalized accepted gaps; accepted all-7 frozen inventory/checkpoint
last_verified: 2026-09-29
acceptance_gate: Controller-authorized durable transfer; unresolved states preserved without product PASS inference
socraticode_baseline: "SKIP(manual refresh not authorized; accepted immutable artifacts used)"
test_surface: открытые product/test coverage gaps
manual_gap: история закрытых и переклассифицированных gap-ов хранится отдельно
```

Этот документ хранит открытые gaps, важные для release и планирования
автоматизации. Закрытые и переклассифицированные пункты не дублируются здесь.
Их история находится в [анализе пробелов](gap-analysis.md).

| Gap ID | Область | Пробел | Риск | Статус / следующий шаг |
| --- | --- | --- | --- | --- |
| GAP-AUTH-001 | Auth | OAuth callback success не автоматизирован | P1 | Нужны stable OAuth apps или моки |
| GAP-AUTH-002 | Auth | Logout invalidation не зафиксирован строгим gate | P0 | Product decision: JWT до `exp` или немедленная инвалидация |
| GAP-USER-001 | User | `PUT /api/v1/user` возвращает `200`, но read-back имени не меняется | P1 | Backend contract/fix, затем strict read-back |
| GAP-TMPL-001 | Templates | mutable rename/delete/team actions без безопасной cleanup strategy | P1 | Выделить QA templates и cleanup |
| GAP-PPTX-001 | PPTX | read-back созданного dashboard artifact после валидного PPTX неполный | P1 | Добавить artifact oracle и cleanup |
| GAP-EXP-001 | Export | UI absence gate export controls для Free + NO_TEAM не доказан | P2 | Нужен source-backed semantic oracle с plan/membership/effective-context binding; bodyless API 500 остаётся retracted unconfirmed candidate и не покрывает UI contract |
| GAP-EXP-002 | Export | async export polling зависит от фиксированных ожиданий | P1 | Перевести на устойчивый polling budget |
| GAP-PAY-001 | Payments | Tinkoff IPN/callback не автоматизированы | P0 | Sandbox credentials and callback receiver |
| GAP-AI-001 | AI | Semantic quality layer не реализован | P0/P1 | Dataset, rubric, evaluator, thresholds |
| GAP-AI-002 | AI | AI artifact/read-back для image/slide/translation неполный | P1 | Budget guard and artifact envelope |
| GAP-ROLE-001 | Roles | non-admin role escalation возвращает `200` | P0 | Backend/security fix, then unxfail |
| GAP-FONT-001 | Fonts | raw-body upload breaks connection / contract unclear | P1 | multipart/raw-body decision |
| GAP-HIST-001 | History | current-user history by JWT returns `422` | P1 | Contract decision and fixture |
| GAP-LIB-001 | Library | add/delete happy-path not automated | P1 | Safe file fixture and cleanup |
| GAP-CRON-001 | Cron | endpoints respond without service-secret | P0 | Service-secret/IP gate |
| GAP-ANLYT-001 | Analytics | positive analytics endpoints unavailable on stage | P1 | Restore routes/test data |
| GAP-SUP-001 | Support | empty required fields accepted | P1 | Validation contract/fix |
| GAP-SEC-001 | Security headers | olddev lacks CSP/HSTS/XFO/XCTO/Referrer-Policy/Permissions-Policy | P1 | Product/security exception or fix |
| GAP-SEC-002 | Security | strict rate-limit `429 + Retry-After` not proven | P1 | Define endpoint/limit/test quota |
| GAP-SEC-003 | Security | CSRF policy not documented | P2 | Product/security decision |
| GAP-LAND-001 | Landing | templates/plans/payment/blog/gallery/B2B/404 UI remain manual | P0/P2 | Locators, fixtures, sandbox data |
| GAP-DASHUI-001 | Dashboard UI | dashboard UI covered only by baseline smoke | P0/P1 | Safe UI fixtures and cleanup |
| GAP-EDITOR-001 | Editor | strict read-back/visual correctness not closed | P0/P1 | Debug/read-back hooks and visual oracle |
| GAP-EDITOR-002 | Editor | crop/resize live oracle missing | P1 | stable selected object/handles/debug geometry |
| GAP-EDITOR-003 | Editor | SVG color panel permanent UI gate missing | P1 | stable selectors and selected item color read-back |
| GAP-PDF-ARTIFACT | PDF settings | PDF автоматизирован через Chromium+pypdf+Poppler; остаются системный диалог, частичное покрытие и известные замечания | P1 | [Принятое покрытие и условия ретеста](editor-pdf-export-accepted-with-findings.md) |
| GAP-EDITOR-TEXT-001 | Text blocks | Основные create/edit/blur/selection/drag/toolbar/list/tab/link/undo сценарии приняты; неполны save/reload/export/import JSON, template/lorem/AI и полный visual oracle | P1 | Расширить функциональное автопокрытие без привязки к номеру задачи |
| GAP-WEBSEARCH-001 | Web Search | auth/JWT requirement for v2 unclear | P1 | Product/security decision |

## Current baseline renewal gaps — 127 behaviors

Источник состояний и точные SHA закреплены в
[current baseline](../test-basis/editor-baseline-renewal.md#current-baseline-renewal-closed-design-population-127),
row-level owners/actions/risks — в
[all-7 knowledge ledger](../knowledge/baseline-renewal-ledger.json), а связи
покрытия — в [карте автоматизации](../traceability/automation-coverage-map.md#current-all-7-design-и-linkage).

| Gap ID | Область | Пробел | Current status | Владелец / действие |
| --- | --- | --- | --- | --- |
| GAP-BLR-ORACLE-001 | All-7 oracle | `68/127` oracle rows не имеют принятого expected oracle | `UNKNOWN` | Product + QA: принять или явно отклонить oracle |
| GAP-BLR-ORACLE-002 | All-7 oracle | `51/127` rows требуют адресуемого oracle owner/action | `ORACLE_REQUIRED` | Product + QA: закрепить expected result и evidence |
| GAP-BLR-CLASS-001 | Inventory/transitions | `127/127` rows и transitions не классифицированы | `UNCLASSIFIED` | QA: классифицировать без inference из design acceptance |
| GAP-BLR-LINK-001 | Batch7 linkage | `11 partial`, `45 gap`; permanent exact nodes `0` | `TESTABILITY_GAP` / owner review | QA/SDET Traceability Owner: связать только доказанные refs |
| GAP-BLR-RUNTIME-001 | Runtime | `5/29` terminal results; `24/29` остаются без terminal execution | `PARTIAL` | Runtime owner: только отдельно авторизованные exact nodes; Product credit не наследуется |
| GAP-BLR-PPT-001 | PowerPoint parity | mapping/normalization/parity `0/30`; `ORACLE_REQUIRED 30/30` | `ORACLE_REQUIRED` | QA Parity + Product: refs, comparable fields, normalization authority |

Framework security blocker не является открытым gap этого документа: он
разрешён в `slider-autotests main@21c11af7daee720db537db95832ae48c3ad56e0a`.
Закрытие framework blocker не закрывает ни один product/oracle/runtime gap выше.

## Правило чтения

- `xfail-known-bug` — известный дефект, не успешное покрытие.
- `manual-only` — ручной gate обязателен до появления hooks/fixtures.
- `product-decision` — QA не ужесточает тест, пока контракт не принят.
## Knowledge migration gaps 2026-07-24

- Slide size: нужны centering oracle, preview/list, PPTX/PDF/PNG и dependent
  feature regression; centering node уже фиксирует текущий product failure.
- ErrorModal: invalid Library upload request ledger ещё не перенесён;
  Library v3 и phase-scoped console drift исправлены.
- Offline media больше не является coverage gap: постоянные drop/clipboard
  nodes и request ledger воспроизводят product failure сохранения после
  reconnect.

## Stage delta gaps 2026-08-13

- `EF-NUM-001`: Product Editor/Branding должен определить scope, persistence и undo/redo semantics.
- `EF-NUM-002`: Product Editor/Branding должен определить title-only delta, соседние invariants и reload/history contract.
- `PPTX-IMP-006`: Product PPTX Converter + Editor Charts должны определить legend schema, parent relation, render/edit/history и malformed policy; cleanup lifecycle остаётся отдельным gap.
- PowerPoint mapping остаётся `0/33`: normalization contract подготовлен, но mapping rows и product equivalence не приняты автоматически.

## Accepted43 blockers

Новые 41 строки остаются `UNCLASSIFIED`. Сохранены Auth fixture/AI cost/artifact oracle blockers и Library normalization/public projection/reconnect attribution gaps. Никакой blocker не переведён в Product defect или PASS.

### Отложено в технический слот: auth и bundle read-back

Проверка существующих helpers (SocratiCode, read-only); без реализации.

- Auth — reuse: `utils/auth.py` функция `login_access_token()`; фикстуры
  `auth_token` в `tests/conftest.py` и `tests/ui/conftest.py` (с
  `primary_ui_role`/`RoleCredentialSpec`); контекст-менеджер `_fresh_role_page()`
  в `tests/ui/test_dashboard_plan_role_guards.py` использует
  `validate_ui_credentials()`, `login_access_token()`, `project_user_profile()`;
  клиент `clients/api_client.APIClient`, креды `config/settings.py`,
  `utils/ui_runtime.RedactedSecret`. Extend: новый role/license-class
  (например `NO_TEAM`) или session-scope вариант — только при доказанной
  потребности сценария.
- Bundle/artifact read-back — reuse: `create_disposable_presentation()`,
  `get_presentation_json()`, `_model_hash()`, `_cleanup_owned()`, `_headers()`;
  проверки артефакта через `expect_download()`, подписи `%PDF-`,
  `\\x89PNG`-контейнеры и разбор pptx в
  `tests/ui/test_editor_release_candidate_features.py`; framework-модель
  `EvidenceArtifact`/`EvidenceRef` и `_artifact_confirms_reference()` в
  `scripts/lifecycle_decisions.py`. New: единый helper «создание → read-back
  модели + envelope артефакта (sha/сигнатура) + cleanup» — сейчас это набор
  локальных функций, повторяемый по файлам.
- Итог: реализацию не выполнять в текущем слоте; критерий входа — отдельная
  техническая задача с подтверждённым сценарием и cleanup-стратегией.

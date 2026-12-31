# Отозванный BE-T10: наблюдение bodyless GET скрытого export endpoint

```yaml
reproduction_id: REPRO-BACKEND-EXPORT-FREE-BODYLESS-GET-001
finding_id: OBS-BACKEND-EXPORT-FREE-BODYLESS-GET-001
baseline_row_id: BE-T10
priority: P2
severity: NOT_APPLICABLE
lifecycle_state: RETRACTED
terminal_classification: INVALID_EXPECTED_BEHAVIOR
candidate_classification: UNCONFIRMED_BACKEND_ROBUSTNESS_CANDIDATE
confirmed_bug: false
terminal_characterization_credit: 1
ui_reachability: ABSENT
effective_context: FREE_NO_TEAM
p0_p1_readiness_blocker: false
freshness_status: non-current
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Defect Lifecycle Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
normative_oracle: false
environment: staging.example.internal
source_repository: flask-slider-webeditor
source_sha: f7e37f2975d6337e15a4b0d67a4205d2d4400220
source: source_repository and source_sha metadata in this block
deployment_identity: USER_ACCEPTED_DEPLOYMENT_ASSUMPTION_NOT_RUNTIME_MEASURED
last_verified: 2026-08-10
```

## Текущий продуктовый контракт

Пользователь в effective context `Free + NO_TEAM` не имеет UI-доступа к export
functionality. Это ожидаемое ограничение тарифа: export controls отсутствуют,
UI-flow и export request не запускаются. Free с принятой Business-team
membership классифицируется отдельно по effective team context.

Для прямого authenticated `GET /api/slider_web/export` независимый accepted
expected response не установлен. Поэтому зафиксированный HTTP 500 без
`Location` не доказывает product mismatch. Предыдущая bug-классификация
отозвана как `INVALID_EXPECTED_BEHAVIOR`; `confirmed_bugs=0` в scope BE-T10.

Санитизированное наблюдение остаётся non-current
`UNCONFIRMED_BACKEND_ROBUSTNESS_CANDIDATE`. Оно может мотивировать отдельное
решение владельца API, но не является fix target, regression requirement или
P0/P1 readiness blocker.

## Source observation

В `flask-slider-webeditor/route/api/route.py:365-366` на source SHA
`f7e37f2975d6337e15a4b0d67a4205d2d4400220` Free guard обращается к
`request.json.get("action")` до GET-ветки. Для bodyless GET JSON отсутствует,
поэтому source-derived redirect branch не достигается. Сам по себе этот
фрагмент не устанавливает нормативный контракт для прямого скрытого endpoint.

## Предусловия и данные

- окружение: `staging.example.internal`;
- отдельная fixture-роль `TEST_ACCOUNT`: personal plan Free, accepted Business
  team membership отсутствует, active/effective team context отсутствует;
- один валидный authenticated session для этой fixture-роли;
- endpoint: `GET /api/slider_web/export`;
- UI action отсутствует: запрос выполняется только прямым API-клиентом;
- query и request body отсутствуют;
- до запроса снят owner-scoped SELECT-only DB aggregate/projection;
- credentials, cookies и token values находятся только в ignored local vault.

## Исторический безопасный сценарий наблюдения

1. Независимо подтвердить через публичный profile/read-back, что
   `TEST_ACCOUNT` относится к классу Free; значения identity не сохранять.
2. Снять безопасный owner-scoped SELECT-only DB fingerprint: только counts,
   boolean relations и deterministic hash без значений строк.
3. Выполнить ровно один прямой authenticated bodyless
   `GET /api/slider_web/export` без query; retry запрещён.
4. Зафиксировать только status class и наличие/отсутствие `Location`. Response
   body, headers кроме normalized Location class, логи и trace не сохранять.
5. Повторно снять тот же SELECT-only DB fingerprint и сравнить в памяти.
6. Подтвердить отсутствие созданных presentation/export/download artifacts.

## Классификация evidence

| Канал | Ожидаемый результат | Подтверждённый симптом |
| --- | --- | --- |
| Effective context | personal plan Free + accepted membership=false + active team context absent | `FREE_NO_TEAM` |
| UI reachability | export control отсутствует для `Free + NO_TEAM`; UI-flow не запускается | `ABSENT`, не проверяется этим API-сценарием |
| Direct API contract | `UNRESOLVED`: accepted status/schema oracle отсутствует | HTTP 500 наблюдался дважды |
| Redirect | не является принятым expected oracle прямого endpoint | `Location` отсутствовал |
| DB | pre/post owner fingerprint равны | равны |
| Side effects | presentations/exports/downloads = 0 | 0 |

Ни 3xx redirect, ни typed denial не публикуются как expected result прямого
endpoint без отдельного принятого product/API решения. Единственный current
oracle этой записи — отсутствие export UI для `Free + NO_TEAM`.

## Terminal criteria

- `RETRACTED / INVALID_EXPECTED_BEHAVIOR` — текущий terminal: UI restriction
  подтверждена, direct API expected oracle отсутствует, bug credit равен нулю.
- `CHARACTERIZATION_ONLY` — повторное наблюдение может обновить только
  sanitized status/side-effect evidence и не меняет retracted lifecycle.
- Новый bug finding допустим только после отдельного принятого direct-API
  контракта и нового независимого mismatch; он не переоткрывает эту запись
  автоматически.

## Cleanup и безопасность

Продуктовая cleanup не требуется, потому что сценарий не создаёт сущности.
Клиентская сессия закрывается; временные локальные evidence удаляются после
sanitized classification. Никакие response bodies, логи, секреты, raw DB rows
или идентификаторы аккаунта в git не попадают.

## Traceability

`BE-T10` → terminal `CHARACTERIZATION_ONLY / FREE_PLAN_RESTRICTION_ENFORCED`
с credit `1` → historical
`OBS-BACKEND-EXPORT-FREE-BODYLESS-GET-001` →
`REPRO-BACKEND-EXPORT-FREE-BODYLESS-GET-001` (`RETRACTED`). Permanent
regression и product acceptance отсутствуют.

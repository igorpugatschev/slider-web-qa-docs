# Non-current lifecycle дефектов и отозванных кандидатов

```yaml
freshness_status: non-current
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Defect Lifecycle Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: accepted Controller dispositions and sanitized reproduction evidence
last_verified: 2026-08-10
acceptance_gate: Controller retracted BE-T10 invalid expected behavior
test_surface: non-current bug reproduction, retraction and fix verification
normative_oracle: false
confirmed_bugs: 0
```

Этот слой хранит lifecycle подтверждённых product bugs и отозванных кандидатов
отдельно от baseline test cases и current contract. Наблюдение остаётся здесь
после retraction только как безопасное historical evidence; оно не становится
product bug или принятым требованием без независимого expected oracle.

## Lifecycle

```mermaid
stateDiagram-v2
    [*] --> UNCONFIRMED_CANDIDATE
    UNCONFIRMED_CANDIDATE --> RETRACTED: TR-BUG-LIFECYCLE-005<br/>INVALID_EXPECTED_BEHAVIOR
    RETRACTED --> [*]
```

Единственный применимый к BE-T10 переход классифицирован в
[`reproduction-ledger.json`](reproduction-ledger.json);
`unclassified_transitions=0`. Состояние `CLOSED_REGRESSION` разрешено только
после source/runtime fix verification и ссылки на reusable permanent coverage.

## Открытые подтверждённые дефекты

В этом bounded BE-T10 ledger открытых подтверждённых дефектов нет:
`confirmed_bugs=0`.

## Отозванные записи

| Reproduction ID | Finding | Baseline row | Priority | State | Manual package |
| --- | --- | --- | --- | --- | --- |
| `REPRO-BACKEND-EXPORT-FREE-BODYLESS-GET-001` | `OBS-BACKEND-EXPORT-FREE-BODYLESS-GET-001` | `BE-T10` | P2 | `RETRACTED` | [Санитизированное наблюдение прямого API-вызова](backend-export-free-bodyless-get.md) |

## Граница актуальности

- Подтверждённые дефекты могут использовать `OPEN_CONFIRMED`, `FIX_AVAILABLE`
  и `FIX_VERIFICATION`, но BE-T10 не находится ни в одном из этих состояний.
- После успешного ретеста запись переходит в `CLOSED_REGRESSION`; finding
  становится `fixed`, а reusable regression получает отдельную ссылку.
- `RETRACTED` означает `INVALID_EXPECTED_BEHAVIOR`: запись не является багом,
  fix-verification или permanent-regression target.
- Raw bodies, логи, токены, cookies, credentials и DB values здесь запрещены.
- Для BE-T10 `effective_context=FREE_NO_TEAM` и `UI_REACHABILITY=ABSENT`:
  действующий контракт — export UI отсутствует. Наблюдавшийся bodyless `500`
  сохранён только как `UNCONFIRMED_BACKEND_ROBUSTNESS_CANDIDATE`; ожидаемый
  ответ прямого endpoint не установлен, P0/P1 readiness не затронута.

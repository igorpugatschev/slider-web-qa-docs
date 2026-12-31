# Release gates QA

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA Lead
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: normalized QA strategy, regression checklist and accepted release evidence
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: release readiness, targeted feature QA, regression gates
manual_gap: фактический release verdict требует свежего runtime evidence
```

| Gate | Когда нужен | Блокирует релиз | Источник evidence |
| --- | --- | --- | --- |
| Targeted feature QA | после изменения конкретной задачи/фичи | зависит от scope и P0/P1 риска | релевантные test cases, targeted pytest, manual gates |
| Smoke | перед быстрым merge/release sanity | да для P0 critical path | regression checklist smoke |
| Sanity | перед плановым release candidate | да для business flows | regression checklist sanity |
| Full regression | перед крупным release или after high-risk changes | да, если failures не приняты явно | pytest runtime + failure triage |
| Security gate | при security/auth/payment/roles changes и перед release | да для P0/P1 security gaps без exception | security checklist and security tests |
| AI transport gate | при AI UI/backend changes | да для transport regressions | UI/API AI tests |
| AI quality gate | после утверждения rubric/evaluator | пока не блокирует | future evaluator/manual rubric |
| Manual artifact gate | PDF/payment/OAuth/canvas visual/external flows | да, если автоматизация невозможна | manual-control-checks |

## Release status

| Статус | Значение |
| --- | --- |
| `PASS` | нет известных targeted-feature блокеров для области. |
| `PASS WITH GAPS` | релиз возможен только при принятии указанных gaps как known risks. |
| `PASS WITH MANUAL GATE` | автоматизация пройдена, но ручной gate обязателен. |
| `BLOCKED BY ENV` | окружение не позволяет поставить product verdict. |
| `PRODUCT DECISION` | нужен контракт product/dev/security. |
| `REJECT` | acceptance/release блокируется. |

## Правило доказательств

Release verdict нельзя выводить только из наличия теста. Нужно указать:

- какие требования затронуты;
- какие чек-листы и тест-кейсы покрыты;
- какие pytest/manual gates прошли;
- какие gaps остаются;
- кто принимает риск, если статус не `PASS`.

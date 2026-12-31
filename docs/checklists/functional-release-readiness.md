# Статус постоянного покрытия функциональных областей

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: functional-checklist.md; regression-checklist.md; ../traceability/automation-coverage-map.md
last_verified: 2026-07-16
acceptance_gate: accepted functional baseline
test_surface: functional area -> regression evidence -> manual gaps
manual_gap: runtime counts require refresh after each controlled regression
```

`NOT_A_RELEASE_VERDICT`: таблица ниже показывает статус постоянного покрытия и
остаточные gates. Она не является вердиктом готовности текущего релиза.

Покрытие оценивается по функциональной области, а не по номеру задачи. История
происхождения отдельных требований находится в
`../traceability/requirement-provenance.md`.

| Область | Основной источник проверок | Автоматизация | Остаточный gate | Статус постоянного покрытия |
| --- | --- | --- | --- | --- |
| Авторизация и профиль | `functional-checklist.md`, `regression-checklist.md` | API/UI contracts | logout invalidation, OAuth callback, avatar cleanup | PASS WITH GAPS |
| Dashboard и презентации | `functional-checklist.md` | API + UI smoke | destructive flows и стабильные fixtures | PASS WITH GAPS |
| Шаблоны | `functional-checklist.md` | API/UI partial | mutable cleanup и strict UI assertions | PASS WITH GAPS |
| PPTX import/export | `functional-checklist.md`, `non-functional-checklist.md` | API contracts | artifact read-back и cleanup | PASS WITH GAPS |
| PDF export | `functional-checklist.md` | UI regression | OS print/save и проверка реального PDF | PASS WITH MANUAL GATE |
| Редактор: базовый контент | `functional-checklist.md` | UI smoke/regression | strict read-back и visual oracle | PASS WITH GAPS |
| Редактор: форматирование | `functional-checklist.md` | UI regression | visual/read-back hardening | PASS WITH GAPS |
| Редактор: текстовые блоки | `functional-checklist.md`, `../test-cases/test-cases-and-data.md` | UI regression | sequence/runtime debt разбирать по актуальному evidence | PASS WITH GAPS |
| AI-функции | `functional-checklist.md` | API/UI transport | semantic quality evaluator и provider stability | PASS WITH GAPS |
| Security | `security-checklist.md` | API/security partial | headers, CSRF, rate-limit, signed expired JWT | PASS WITH GAPS |
| Payments | `functional-checklist.md` | API partial | IPN/callback sandbox | PASS WITH GAPS |

`PASS WITH GAPS` не означает готовность всего релиза. Финальный release verdict
требует актуального controlled regression, runtime evidence и разбора каждого
FAIL/SKIP/XFAIL по действующей lifecycle policy.

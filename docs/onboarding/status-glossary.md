# Словарь QA-статусов

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA Documentation Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: normalized QA strategy and accepted functional baseline
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: unified QA statuses and verdicts
manual_gap: статусы могут расширяться после командного согласования
```

| Статус | Значение |
| --- | --- |
| `PASS` | Проверка пройдена без известных блокеров в заявленном scope. |
| `PASS WITH GAPS` | Проверка пройдена, но есть явно принятые gaps/risks. |
| `PASS WITH MANUAL GATE` | Автотесты/проверки прошли, но финальный ручной gate обязателен. |
| `REJECT` | Acceptance/release заблокирован. |
| `NEEDS FIX` | Требуется исправление и повторный targeted retest. |
| `BLOCKED BY ENV` | Окружение не позволяет поставить product verdict. |
| `PRODUCT DECISION` | Нужен явный контракт от product/dev/security. |
| `manual-only` | Автоматизации нет и причина зафиксирована. |
| `not-automated` | Автотеста нет; причина должна быть в gaps/backlog. |
| `deprecated` | Проверка или endpoint устарели; не использовать как release proof. |
| `needs-review` | Материал требует повторной проверки и не является текущим oracle. |
| `legacy-archive` | Исторический материал, не текущий oracle. |

Канонические значения `freshness_status` и ownership contract определены в
[руководстве по чтению QA-документации](how-to-read-qa-docs.md#канонический-статус-актуальности).

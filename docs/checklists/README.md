# Чек-листы

```yaml
document_kind: navigation
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: bootstrap baseline migrated 2026-07-04; accepted normalized checklists
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: регрессионные, функциональные, нефункциональные проверки, безопасность и готовность к релизу
manual_gap: runtime counts and manual gates require refresh after accepted changes
```

Здесь хранятся командные чек-листы, пригодные для регулярной QA-работы и
ввода новых участников в проект.

## Документы

| Документ | Назначение |
| --- | --- |
| [Булевы операции фигур](editor-boolean-operations.md) | принятый checklist операций, геометрических границ, image fill/crop и history |
| `functional-checklist.md` | полный функциональный чек-лист по областям продукта |
| `regression-checklist.md` | smoke/sanity/release regression checklist |
| `security-checklist.md` | security test basis и ручные security gaps |
| `non-functional-checklist.md` | производительность, надёжность, доступность, совместимость, наблюдаемость |
| [Статус постоянного функционального покрытия](functional-release-readiness.md) | постоянное покрытие по функциональным областям и остаточные gates; `NOT_A_RELEASE_VERDICT` |

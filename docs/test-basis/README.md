# Тестовая база

```yaml
document_kind: navigation
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Test Basis Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: bootstrap baseline migrated 2026-07-04; accepted normalized test basis
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: продуктовые требования, API/UI-контракты, принятое поведение
manual_gap: часть бизнес-требований требует дальнейшей сверки с аналитикой и accepted задачами
```

Раздел для требований, продуктовых контрактов и принятого поведения, из которых
выводятся тест-кейсы и чек-листы.

## Найти функциональность

[Каталог QA-вики](../onboarding/functionality.md) связывает функциональные
области с требованиями, сценариями и пробелами покрытия.

## Документы

| Документ | Назначение |
| --- | --- |
| [Продуктовая тестовая база](product-test-basis.md) | продуктовые области и проверяемые контракты |
| [Булевы операции фигур](editor-boolean-operations.md) | принятый контракт операций, порядка выбора, Intersect и image fill/crop |
| [Figma test basis](editor-figma-test-basis.md) | Figma-derived test basis Редактора |
| [Baseline Renewal](editor-baseline-renewal.md) | историческая reconciliation `55/61` и current closed design population `127`; oracle/linkage/testability states без product PASS inference |
| [Видеоматериалы](video-source-test-basis.md) | правила свежести и сценарии из видеоматериалов |

Старые файлы `requirements.md` и `slider-diagram-requirements.md` перенесены в
`../archive/legacy-2025/` и не являются текущим oracle.

## QA-база 2026-08-13

Текущая accepted QA-base включает source rebind, 171 scenarios/315 cases, 171 terminal inventory classifications, 0 UNCLASSIFIED inventory gaps и подтверждённые gaps без product PASS. Канонические строки: [baseline renewal ledger](../knowledge/baseline-renewal-ledger.json).

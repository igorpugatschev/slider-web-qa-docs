# Трассировка

```yaml
document_kind: navigation
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Traceability Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: bootstrap baseline migrated 2026-07-04; normalized traceability documents
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: требования -> тест-кейсы -> автотесты -> пробелы покрытия
manual_gap: часть связей checklist/test-case требует дальнейшей точечной сверки
```

Раздел связывает требования, тест-кейсы, автотесты, ручные проверки и пробелы
покрытия.

Machine-readable `../knowledge/coverage-ledger.json` хранит exact связь
scenario → requirement → test case → pytest node либо объяснённый
manual/testability decision. Direct checker требует
`unclassified_scenarios = 0`.

## Документы

| Документ | Назначение |
| --- | --- |
| [Матрица покрытия](coverage-matrix.md) | основная матрица `requirement -> checklist -> test case -> automation/gap` |
| [Индекс тестовой базы](test-basis-index.md) | каталог `TB-*` областей и источников |
| [Карта автоматизации](automation-coverage-map.md) | карта pytest/manual coverage и силы покрытия |
| [Происхождение требований](requirement-provenance.md) | происхождение принятых требований без task-centric regression identity |
| [Расширенная матрица](traceability-matrix.md) | исторический bootstrap baseline, `non-current`; канон — матрица покрытия |
| `../knowledge/coverage-ledger.json` | исполняемый current/historical coverage contract |

Старый файл `traceability-matrix.md` от 2025-04-05 перенесён в
`../archive/legacy-2025/`. Повреждённый XLSX первичной миграции удалён из
рабочей базы; его история доступна в Git.

## QA-база 2026-08-13

Текущая accepted QA-base включает source rebind, 171 scenarios/315 cases, 171 terminal inventory classifications, 0 UNCLASSIFIED inventory gaps и подтверждённые gaps без product PASS. Канонические строки: [baseline renewal ledger](../knowledge/baseline-renewal-ledger.json).

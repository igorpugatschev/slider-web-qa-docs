# Архив

```yaml
freshness_status: non-current
owner_role: QA Documentation Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: reports/migration/2026-07-04-bootstrap-inventory.md
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/api-tests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: только исторические документы
manual_gap: архивные материалы не являются текущим тестовым оракулом
```

Архив предназначен для исторических материалов, которые могут быть полезны, но
не должны восприниматься как текущий продуктовый контракт.

Перед переносом файла в архив нужен проход по извлечению полезного содержания:
проверить ссылки и явно указать, почему документ больше не является текущей
истиной.

## Текущий архив

| Путь | Причина |
| --- | --- |
| `legacy-2025/requirements.md` | старые требования без свежего accepted baseline |
| `legacy-2025/test-cases.md` | старые тест-кейсы без связи с текущими автотестами |
| `legacy-2025/traceability-matrix.md` | заявляет 100% покрытие от 2025-04-05 без актуального подтверждения |
| `legacy-2025/slider-diagram-requirements.md` | historical Slider Diagram requirements |
| `legacy-2025/slider-diagram-test-cases.md` | historical Slider Diagram test cases |
| `legacy-2025/*.puml` | historical diagrams |
| `legacy-2025/*.pdf` | обучающие PDF без metadata свежести |

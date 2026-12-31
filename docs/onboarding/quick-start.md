# Быстрый старт для QA

```yaml
freshness_status: current
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA Documentation Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: README.md; normalized QA sections; autotest-layers.md
last_verified: 2026-07-14
acceptance_gate: bootstrap accepted baseline; принятая техническая модель слоёв автотестов, 2026-07-14
socraticode_baseline: SocratiCode accepted-stage snapshot, 2026-07-14
test_surface: onboarding route for QA team members
manual_gap: маршрут будет расширяться после дальнейшей разбивки тест-кейсов
```

## Маршрут чтения

1. [Назначение базы и границы проектов](../../README.md).
2. [Общая стратегия QA](../qa-strategy/qa-master-plan.md).
3. [Правила release/feature verdict](../qa-strategy/release-gates.md).
4. [Слои жизненного цикла автотестов](autotest-layers.md).
5. [Области продукта](../test-basis/product-test-basis.md).
6. [Функциональные проверки](../checklists/functional-checklist.md).
7. [Тест-кейсы и тестовые данные](../test-cases/test-cases-and-data.md).
8. [Матрица покрытия](../traceability/coverage-matrix.md).
9. [Открытые пробелы покрытия](../gaps/coverage-gaps.md).

## Где что живёт

| Проект | Назначение |
| --- | --- |
| `slider-qa-docs` | командная QA-база знаний и тестовая документация |
| `slider-autotests` | framework автотестов, fixtures, техническая документация запуска |
| `CodexCLI` | agent/control-plane rules, prompts, MCP governance, временный QA-control source-to-migrate |

## Первые вопросы новичка

- Какой requirement покрывает тест? Смотри [матрицу покрытия](../traceability/coverage-matrix.md).
- Почему кейс не автоматизирован? Смотри [пробелы покрытия](../gaps/coverage-gaps.md) и
  [пробелы тестируемости](../gaps/testability-gaps.md).
- Какой статус у области перед релизом? Смотри
  [статус постоянного функционального покрытия](../checklists/functional-release-readiness.md).
- Есть ли свежая задача на приёмке, которая важнее stable baseline? Смотри
  Временные acceptance-кандидаты не публикуются в командной базе до приёмки.
- Где технически запускать тесты? В `slider-autotests`, не в этом репозитории.

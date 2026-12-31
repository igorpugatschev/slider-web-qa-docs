# Карта QA-документации

```yaml
freshness_status: current
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA Documentation Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: README.md; normalized QA sections; autotest-layers.md
last_verified: 2026-07-14
acceptance_gate: принятая техническая модель слоёв автотестов, 2026-07-14
socraticode_baseline: SocratiCode accepted-stage snapshot, 2026-07-14
test_surface: ownership map for QA documentation
manual_gap: владельцы по людям/ролям требуют командного подтверждения
```

| Вопрос | Где читать | Где менять |
| --- | --- | --- |
| Что проверяем в продукте | [Продуктовая тестовая база](../test-basis/product-test-basis.md) | `slider-qa-docs` после accepted baseline |
| Какие проверки есть | [Функциональный чек-лист](../checklists/functional-checklist.md) | `slider-qa-docs` |
| Какие тест-кейсы выполнять | [Тест-кейсы и данные](../test-cases/test-cases-and-data.md) | `slider-qa-docs` |
| Чем покрыто требование | [Матрица покрытия](../traceability/coverage-matrix.md) | `slider-qa-docs` после синхронизации с `slider-autotests` |
| Как пройти state-machine маршрут | [Каталог state machines](../models/state-machines/catalog.md) → flow `.puml` → `TR-*` | manifest и generated catalog в `slider-qa-docs` |
| Какие gaps открыты | [Пробелы покрытия](../gaps/coverage-gaps.md) | `slider-qa-docs` |
| Что означают слои автотестов | [Слои автотестов](autotest-layers.md) | `slider-qa-docs` после приёмки модели |
| Как запускать автотесты | `slider-autotests/README.md`, `slider-autotests/docs/dev_guide/*` | `slider-autotests` |
| Где pytest код и fixtures | `slider-autotests/tests`, `slider-autotests/fixtures` | `slider-autotests` |
| Где prompts/skills/MCP governance | `CodexCLI/agents/slider-ai-qa/`, `CodexCLI/docs/slider-ai/slider-autotests/` | `CodexCLI` |
| Где происхождение требований | [Происхождение требований](../traceability/requirement-provenance.md) | `slider-qa-docs` после приёмки |
| Где current и historical требования/решения/findings | [Knowledge ledgers](../knowledge/README.md) и JSON ledgers | `slider-qa-docs` после validated knowledge delta |

## Маршрут state-machine test design

Для сценария начинайте с functional layer в
[сгенерированном каталоге](../models/state-machines/catalog.md), выберите flow и его `.puml`, затем
постоянный `TR-*` transition. От transition переходите к requirement, test case
и точному automation node; если node отсутствует, используйте явно указанный
manual gap. Этот путь фиксирует связь:

```text
functional layer → catalog.md → flow .puml → transition ID
→ requirement → test case → automation/manual gap
```

`catalog.md` не редактируется вручную: он воспроизводится из manifest. Общий
`check-qa-docs.js` останавливается на stale catalog; недоступный PlantUML
обозначается как `PLANTUML TOOLING BLOCKED`, а не как PASS.

## Правило обновления после terminal verdict

Всегда классифицировать knowledge delta до `unclassified_scenarios: 0`.
После `APPROVE`/`ACCEPTED` обновить current contract; после `FAIL/BLOCKED`
перенести findings/history/gaps как non-current:

1. тестовую базу, если изменилось поведение;
2. чек-лист;
3. тест-кейсы;
4. трассировку;
5. gaps/backlog;
6. ссылки на автотесты и manual gates.

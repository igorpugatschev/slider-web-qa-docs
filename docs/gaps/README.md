# Пробелы покрытия

```yaml
document_kind: navigation
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: bootstrap baseline migrated 2026-07-04; accepted normalized gaps
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: ручные проверки, ограничения тестируемости, ограничения окружения, очередь автоматизации
manual_gap: история закрытых gaps сохранена в gap-analysis.md, актуальный shortlist вынесен в coverage-gaps.md
```

Здесь хранятся подтверждённые пробелы покрытия и причины, почему сценарий
не автоматизирован сейчас.

Черновые или отклонённые наблюдения сюда не переносятся как актуальная истина.

## Документы

| Документ | Назначение |
| --- | --- |
| `coverage-gaps.md` | актуальные открытые gaps |
| `testability-gaps.md` | hooks/fixtures/read-back blockers |
| `manual-control-checks.md` | ручные gates для release decisions |
| [Расследования QA](analyst-questions.md) | 16 самостоятельных расследований; source-ответы, оставшиеся проверки и трассировка55 кейсов |
| `automation-backlog.md` | очередь автоматизации из primary baseline |
| `gap-analysis.md` | полный primary baseline с историей закрытого и переклассифицированного |
| `editor-slide-numeration-stage-rework.md` | non-current статус интегрированного stage: покрытие нумерации, подтверждённый дефект и oracle gap до повторной приёмки |
| `pptx-import-export-accepted-with-known-logo-defect.md` | current статус принятой задачи 28340: 33 исполняемых сценария, закрытые gradient regressions и два strict XFAIL известного дефекта 27898 |
| `editor-layer-management-stage-rework.md` | current accepted статус управления слоями: 34 UI-инстанса, закрытые UI-дефекты и evidence повторной приёмки |
| `editor-tables-gantt-delivery-gaps.md` | delivery задач 27102/28396/27856: ограничения table evidence и два strict persistence-дефекта Gantt |
| [Экспорт PDF: принято с замечаниями](editor-pdf-export-accepted-with-findings.md) | ретест07.09: четыре оставшиеся группы замечаний, исправленные Original/offline, Figma и открытые gaps задачи27904 |
| [Градиент и состояния слоёв](editor-gradient-28600-hidden-complex-layer-restore.md) | задача 28600 принята: градиент и восстановление скрытия/блокировки подтверждены, итоговый aggregate 16/16 PASS |
| [Шрифты 28692 и окно ошибки 28614](editor-custom-fonts-28692-ai-error-28614-accepted.md) | задачи приняты: загрузка/применение/сохранение/удаление кастомного шрифта, регресс восстановления IDB, окно ошибки генерации и сверка с макетом; непокрытые сценарии в backlog |

## QA-база 2026-08-13

Текущая accepted QA-base включает source rebind, 171 scenarios/315 cases, 171 terminal inventory classifications, 0 UNCLASSIFIED inventory gaps и подтверждённые gaps без product PASS. Канонические строки: [baseline renewal ledger](../knowledge/baseline-renewal-ledger.json).

- [Принятое Minor-отклонение ширины меню шаблона](editor-template-menu-width.md).

Проверка полноты требований: [покрытие всей QA-вики](wiki-requirement-coverage.md) — реестр требований, продуктовые страницы, переходы и отдельные пробелы трассировки/автоматизации.

[Сверка44 требований](requirements-without-scenarios-reconciliation.md) — восстановленные связи, достаточность assertions и точный остаток automation/oracle/testability.

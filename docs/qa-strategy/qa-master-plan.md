# Мастер-план QA Slider AI

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA Lead
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: bootstrap baseline migrated 2026-07-04; accepted QA strategy
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: QA strategy, testing layers, gates, risks and documentation ownership
manual_gap: release verdict требует свежего runtime evidence
```

> Обновлено: 2026-06-19.
> Область: Slider AI, готовность olddev/stage к релизу, SDET-покрытие
> Редактора/AI и командная QA-документация.

## Назначение

Этот документ — короткое оглавление решений QA/SDET слоя. Детальные тест-кейсы,
чек-листы и backlog живут в соседних документах; здесь фиксируется, как ими
пользоваться при планировании, релизном gate и расширении автотестов.

## Область покрытия

Входит:

- Контракты Backend/API, security, auth, dashboard, templates, PPTX, export,
  sharing, slides, team, payments, fonts, analytics и support.
- UI smoke/contract проверки Playwright для публичных страниц, дашборда и Редактора.
- SDET-слой Редактора: аудит Flask assets, доказательства по sourcemap/runtime,
  smoke создания контента, CSS/XPath/testid контракты, debug-проверки тестового стенда.
- AI-слой: UI-контракты дашборда/Редактора, реальный транспортный smoke, трассируемость
  decode prompt и отдельная стратегия оценки качества.
- Командная QA-документация, релизные доказательства, gaps и backlog автоматизации.

Не входит:

- Правки исходников продукта в репозиториях Slider AI.
- Ручной выбор и commit Flask build-файлов.
- Блокирующий gate семантического качества AI до утверждения rubric, datasets,
  evaluator и thresholds.

## Слои тестирования

| Слой | Назначение | Основные артефакты |
|------|------------|--------------------|
| API contract | Стабильное поведение backend, auth, validation, CRUD, security | `tests/test_*.py`, Pydantic models, [функциональный чек-лист](../checklists/functional-checklist.md) |
| Characterization | Фиксация текущего поведения stage и известных дефектов | `tests/test_characterization.py`, `xfail strict` тесты, [анализ пробелов](../gaps/gap-analysis.md) |
| UI smoke/contract | Доступность пользовательских страниц, отсутствие 5xx и критичных console errors | `tests/ui/*`, техническая документация `slider-autotests/docs/ui/` |
| Editor SDET | Критичное поведение Редактора при слабых локаторах | `test_editor_content_creation.py`, `test_editor_stable_contracts.py`, `editor_assets_audit.py` |
| AI transport | Реальный запрос отправлен, backend/provider ответил, UI остался работоспособным | `test_ai_contracts.py`, `test_editor_dashboard_ai_layer.py` |
| AI quality | Семантическое качество структур, слайдов, текста, изображений и перевода | принятый test basis и будущий `tests/ai_quality/` |
| Release docs | Доказательства, трассируемость, риски, backlog и ручной контроль | [карта QA-документации](../onboarding/qa-docs-map.md), [матрица покрытия](../traceability/coverage-matrix.md), [бэклог автоматизации](../gaps/automation-backlog.md) |

## Gates

| Gate | Блокирует | Команда / источник |
|------|----------|-------------------|
| Local pre-commit | Да | secrets check + pytest collect-only hook |
| CI push | Да, только для `main` | `.gitlab-ci.yml`: `lint`, `auto-test-p0` |
| CI MR | Да для P0 gate | `.gitlab-ci.yml`: правила merge request |
| Targeted SDET | Зависит от задачи | Запустить релевантный pytest subset и обновить docs до заявления о покрытии |
| Full regression | Контролируемый ручной/локальный запуск | технический runbook `slider-autotests`; `pytest tests/`; классификация падений в [анализе пробелов](../gaps/gap-analysis.md) |
| AI quality | Пока не блокирует | Включать только после утверждения rubric/evaluator thresholds |

## Окружения

| Окружение | Использование |
|-----------|---------------|
| olddev / stage | Основная runtime-цель для API/UI/Editor/AI проверок |
| Локальный `slider-autotests` | Реализация тестов, документация и helper scripts |
| `CodexCLI` | Agent/control-plane правила, prompts, skills и MCP governance; не финальное место командной QA-базы |
| Product repos | Только read-only evidence, если пользователь явно не меняет scope |

## Граница управляющего слоя

Agent/control-plane правила, prompts, MCP governance и workflow-инструкции
остаются в `CodexCLI`. В `slider-qa-docs` хранится командная QA-база:
требования, тестовая база, чек-листы, тест-кейсы, трассировка, gaps и backlog.

## Принятый inventory

Единственный принятый числовой снимок хранится в
[Baseline Renewal](../test-basis/editor-baseline-renewal.md#принятый-инвентарь-и-доказательства)
и привязан к точному SHA `slider-autotests`
`815fb96b11792a6d2636829fb9e2ef8e7216424c`. Этот мастер-план не дублирует
счётчики. Новая коллекция становится авторитетной только после отдельной
приёмки с точным SHA; результат из произвольной рабочей копии сюда не переносится.

## Политика рисков

- Успешный pytest доказывает только проверяемое утверждение, а не полное бизнес-качество.
- `skip` означает недоступность окружения, данных или функции; это не покрытие.
- `xfail strict` означает, что известное поведение продукта отслеживается и не должно
  незаметно превратиться в ложный pass.
- Доказательства из sourcemap должны подтверждаться runtime/unit/API evidence до
  заявления о product bug.
- Успешный AI transport не равен успешной оценке качества AI.

## Владение документацией

| Вопрос | Источник истины |
|--------|-----------------|
| Что существует и кто владеет? | [Карта QA-документации](../onboarding/qa-docs-map.md) |
| Что нужно тестировать? | [Функциональный чек-лист](../checklists/functional-checklist.md), [тест-кейсы и данные](../test-cases/test-cases-and-data.md) |
| Что блокирует релиз? | [Регрессионный чек-лист](../checklists/regression-checklist.md), [анализ пробелов](../gaps/gap-analysis.md) |
| Что связывает требования с тестами? | [Матрица покрытия](../traceability/coverage-matrix.md) |
| Что автоматизировать дальше? | [Бэклог автоматизации](../gaps/automation-backlog.md) |
| Как писать и запускать тесты? | `slider-autotests/docs/dev_guide/*`, `slider-autotests/README.md` |

## Следующие SDET-приоритеты

1. Добавить strict read-back oracle для объектов, созданных в Редакторе.
2. Расширить AI transport smoke для сценариев image, slide и translation.
3. Реализовать AI quality capture envelope и первый rubric dataset.
4. Обновлять architecture diagrams при существенном изменении `pytest --collect-only`
   или статуса покрытия.
5. Заменять CSS/class эвристики на стабильные `data-testid` там, где frontend
   может это поддержать.

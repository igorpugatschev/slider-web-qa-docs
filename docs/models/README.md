# Канонические state machines

```yaml
freshness_status: current
freshness_provenance: state-machine manifest, PlantUML flows and deterministic catalog validator
owner_role: QA/SDET State-Machine Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: state-machine manifest, PlantUML flows and deterministic catalog validator
last_verified: 2026-08-10
acceptance_gate: mechanical documentation integrity validation
test_surface: documentation ownership and relational integrity
manual_gap: review SLA requires owner decision
```

Этот раздел хранит компактные PlantUML-модели жизненных циклов Slider AI.
Модель описывает функциональный поток, а не задачу разработки: номер задачи не
допускается в имени `.puml`-файла или в ID модели.

## Контракт manifest

`state-machines/state-machines.json` содержит список flows. Каждый flow имеет
постоянный `SM-*` ID, имя `.puml`-файла, статус `accepted` или
`needs-refresh`, функциональные
слои, source repositories, source SHA и связи с требованиями, тест-кейсами,
automation nodes и manual gaps. Внутри `transitions` используется постоянный
`TR-*` ID.

Для уже существующей однозначной связи с каноническим пробелом test basis или
бэклога flow/transition может содержать `basis_gap_refs`. Допустимы только
стабильные ID `AUTO-*` (включая существующие суффиксы вида `AUTO-080A`),
`TG-*` или `GAP-*`; свободный текст и номер задачи запрещены.

Каждый transition обязан fail-closed иметь хотя бы одного потребителя:
requirement, test case, automation node, manual/backlog gap либо
`documentation_consumer_refs`. Последний вариант используется только когда
принятой продуктовой связи нет: запись `DOCREL-*` сохраняет исходный
`disposition`, контекст перехода, ролевого владельца и
`NEEDS_OWNER_DECISION`, не создавая product requirement или decision.
Валидатор публикует счётчики `requirementOrphans`,
`documentationConsumers` и `relationalOrphans`; terminal gate требует
`relationalOrphans: 0`.

PlantUML flow должен содержать `@startuml`, ID своего flow и все заявленные
transition ID. ID flow и transition уникальны во всём manifest. Для transition
со статусом `accepted` обязательны и хотя бы одно requirement, и `disposition`
из канонического набора: `AUTOMATED`, `MANUAL`, `TESTABILITY_GAP` или
`OUT_OF_SCOPE_WITH_REASON`.
Candidate-модели и candidate transition не входят в канонический manifest и
остаются во временных ignored `.reports`.

## Проверка и каталог

`scripts/state-machine-catalog.js` экспортирует:

- `validateManifest(root)` — читает manifest из `root`, проверяет его contract
  и возвращает нормализованный результат либо выбрасывает ошибку;
- `renderCatalog(manifest)` — детерминированно строит Markdown-каталог с
  таблицами functional layers, endpoints, requirements, test cases и
  automation nodes.

Каталог предназначен для пути, указанного в `generated_catalog` manifest.
Его содержимое генерируется из отсортированных по ID flow и transition, а не
редактируется как самостоятельный источник истины.

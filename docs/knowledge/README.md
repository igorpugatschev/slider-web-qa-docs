# Постоянная база QA-знаний

```yaml
freshness_status: current
freshness_provenance: versioned knowledge ledgers and qa-knowledge validator
owner_role: QA/SDET Knowledge Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: versioned knowledge ledgers and qa-knowledge validator
last_verified: 2026-08-10
acceptance_gate: mechanical documentation integrity validation
test_surface: documentation ownership and relational integrity
manual_gap: review SLA requires owner decision
```

Этот раздел сохраняет требования, продуктовые решения, findings и решения о
покрытии, полученные при QA/SDET-анализе Slider AI.

## Главный принцип

```text
ledger history != current product oracle
current requirement + accepted product decision = normative oracle
finding describes observed divergence, but does not rewrite requirement
task provenance explains origin, but does not select regression
```

В базу переносятся результаты любого завершённого QA-flow: `PASS`,
`PASS_WITH_LIMITATION`, `FAIL` и `BLOCKED`. Статус записи определяет, можно ли
использовать её как ожидаемый результат.

После приёмки задача сначала формирует `knowledge_delta_v2` и получает одно
решение: `UPDATE`, `MERGE`, `SUPERSEDE` или `SKIP`. Сам факт приёмки не требует
нового документа. Новая публикация проходит через единый
`scripts/qa-knowledge-ledger.js`; task-specific reconciliation-файлы для новых
задач не создаются.

Legacy compatibility-слой механически заморожен контрактом
`../../contracts/legacy-reconciliation-inventory.json`: 183 файла, 51 пакет и
41 полный комплект `artifact + schema + validator + test`. Аудит выявил 233
stable ID, из которых 40 уже представлены в четырёх канонических ledger, а 193
ещё требуют решения `UPDATE/MERGE/SUPERSEDE/SKIP`. Поэтому массовое удаление
сейчас потеряло бы принятое test-design, `UNKNOWN` oracle и testability gaps.
Central checker запрещает как незаметное добавление новых пакетов, так и
частичное удаление до завершения этой классификации. Git остаётся историей;
после миграции compatibility-файлы удаляются, а не архивируются в новом месте.

```bash
node scripts/qa-knowledge-ledger.js validate-delta .reports/qa-knowledge-delta.json
node scripts/qa-knowledge-ledger.js plan .reports/qa-knowledge-delta.json
node scripts/qa-knowledge-ledger.js apply .reports/qa-knowledge-delta.json
node scripts/qa-knowledge-ledger.js check
```

`SKIP` обязан содержать причину и evidence, но не содержит knowledge changes.
Изменения Markdown test cases выполняются отдельно после review: generic
pipeline намеренно не создаёт новые файлы автоматически.

## Поиск знаний моделями

SocratiCode индексирует четыре канонических ledger-а отдельными context
artifacts: `slider-qa-requirements`, `slider-qa-product-decisions`,
`slider-qa-findings` и `slider-qa-coverage`. Каталог целиком не индексируется:
исторические reconciliation-пакеты и их schemas не должны конкурировать с
текущей принятой базой при semantic retrieval.

Контракт benchmark-запросов хранится в
`../../contracts/qa-knowledge-retrieval-benchmark.json`. Команда
`node scripts/qa-knowledge-retrieval.js` проверяет конфигурацию artifacts,
естественные формулировки запросов и существование ожидаемых stable IDs.
Live-результат SocratiCode фиксируется в task-state как receipt, но не
коммитится в QA-базу как dated run evidence.
Benchmark считается успешным, если ожидаемый stable ID есть в первых трёх
результатах каждого запроса. При первичной проверке 2026-09-30 все четыре
ожидаемых ID находились в первых двух результатах (позиции 2, 1, 2, 1).

## Документы

| Файл | Назначение |
| --- | --- |
| `requirements.json` | Версии task-neutral требований и их provenance |
| `product-decisions.json` | Принятые, заменённые и отклонённые продуктовые решения |
| `findings.json` | Дефекты, automation drift, observations и testability gaps |
| `coverage-ledger.json` | Сценарии, test cases и решения об автоматизации |
| `baseline-renewal-ledger.json` | Принятая QA-база: 171 behaviors/scenarios, 315 design cases, 171 terminal inventory classifications и 0 UNCLASSIFIED; oracle/linkage/testability ownership без product PASS |
| `baseline-renewal-source-index.json` | Канонические source records, source rebind и адресуемые JSON Pointer basis для ledger |
| `runtime29-membership-reconciliation.json` | Принятая exact membership runtime-знаменателя: 29 case IDs / 12 parents; denominator policy не frozen, runtime `0/29`, Product credit `0` |
| `r1-acceptance-reconciliation.json` | Принятая R1 authority: exact28 terminal inventory dispositions, exact26 PowerPoint QA dispositions, Canvas selection profile, automation/runtime без дополнительного credit и Product parity без precredit |
| `ef-auth-001-oracle-acceptance.json` | Принятые exact-case oracle tuples для двух кейсов EF-AUTH-001; сценарное наследование и немедленный credit запрещены, cleanup testability blocker сохранён отдельно |
| `ef-auth-001-exact2-execution-reconciliation.json` | Successor exact2 execution: два observational terminal PASS, один parent automation credit; automation `2/12`, runtime `2/29`, Product `0/NOT_ISSUED` |
| `ef-auth-002-exact3-execution-reconciliation.json` | Successor exact3 execution: три observational terminal PASS, один parent automation credit; current automation `3/12`, runtime `5/29`, Product `0/NOT_ISSUED`; exact-case oracle остаётся `UNKNOWN` |
| `r1-user-acceptance-receipt.json` | Каноническая квитанция точной пользовательской приёмки R1 и bounded WAVE-1 authorization; execution остаётся NOT_RUN |
| `ppt-remaining28-reconciliation.json` | Принятая exact2 PowerPoint-сверка: curve animation `QA_METHODOLOGY_ACCEPTED`, AI actions `NOT_APPLICABLE`; QA mapping `52/52`, Product parity `0/52` |
| `powerpoint-normalization-methodology.json` | Принятые QA-правила нормализации; 33 строки остаются mapping-кандидатами, `mapped=0` |
| `powerpoint-normalization-methodology.schema.json` | Закрытая Draft 2020-12 schema методологии, запрещающая скрытый product/mapping authority |
| `product-requirement-acceptance.json` | Самодостаточная запись принятого Product-пакета: 5 ACCEPT, 10 SPLIT, 1 MERGE; Product implementation PASS не выдан |
| `../bug-reproductions/reproduction-ledger.json` | Отдельный non-current lifecycle подтверждённых дефектов, отозванных кандидатов и ручных воспроизводящих сценариев |

Структуру всех четырёх файлов задаёт
`../../contracts/qa-knowledge-ledger.schema.json`.

## Нормативность

Только версия требования со статусом `current` и продуктовое решение со
статусом `accepted` могут быть нормативным oracle.

Статусы `candidate`, `disputed`, `rejected` и `superseded` сохраняют историю,
но не используются для выбора регресса. Подтверждённый finding фиксирует
отклонение фактического поведения от требования и сам по себе не изменяет
ожидаемый результат.

Открытый product bug дополнительно получает запись в
`../bug-reproductions/reproduction-ledger.json`. Этот слой не является current
contract: он связывает finding, ручной reproduction package, fix verification
и будущую permanent regression без публикации ошибочного фактического
поведения как принятого требования. Если исходный expected behavior признан
неверным, запись остаётся в этом слое как `RETRACTED`, сохраняет безопасное
evidence и не учитывается как подтверждённый дефект или regression coverage.

## Идентичность

Номер задачи разрешён только в `provenance[].source_task`. Requirement,
scenario, test-case, finding, pytest node, selector, profile и functional
component имеют постоянные task-neutral идентификаторы.

## Evidence

Постоянная база содержит только безопасные summary, hashes и ссылки. Raw
browser traces, screenshots, console dumps, cookies, токены и приватные
payload остаются в ignored `.reports` до завершения retest и cleanup.

## QA-база 2026-08-13

Текущая accepted QA-base включает source rebind, 171 scenarios/315 cases, 171 terminal inventory classifications, 0 UNCLASSIFIED inventory gaps и подтверждённые gaps без product PASS. Канонические строки: [baseline renewal ledger](./baseline-renewal-ledger.json). Exact runtime denominator membership: [runtime29 reconciliation](./runtime29-membership-reconciliation.json); это не runtime result и не Product verdict. Successor execution: [EF-AUTH-001 exact2](./ef-auth-001-exact2-execution-reconciliation.json) и [EF-AUTH-002 exact3](./ef-auth-002-exact3-execution-reconciliation.json); current automation `3/12`, runtime `5/29`, Product `0/NOT_ISSUED`. PowerPoint exact2: [remaining28 reconciliation](./ppt-remaining28-reconciliation.json), QA mapping `52/52`, Product parity `0/52`, legacy remaining `0`.

## Достаточность автоматизации в coverage-ledger

Для44 требований, рассмотренных в [сверке](../gaps/requirements-without-scenarios-reconciliation.md),
`coverage_extent` принимает `complete`, `partial` или `none`.
`requirement_version` связывает проверку с точной текущей версией нормы на момент аудита.
`confirmed_scope` фиксирует доказанные assertions; `residual_gap` — недостающие
условия. `gap_kind` отличает automation/oracle/testability и known-defect partial;
`automation_action` — reuse/extend/new; `rejected_candidate` объясняет ложное
сходство. `existing_automation` означает наличие проверки подтверждённой части,
а не обязательно весь oracle. Полнота требует `complete` и пустого остатка;
результат исполнения хранится независимо в `execution_status`.
У старых строк без extent полнота не выводится из одного automation_ref.

Для39 остаточных требований `remediation_plan` содержит source-reviewed
action/surface/fixture/missing_assertions, negative_boundary_recovery, cleanup
и точный trigger выполнения. `task_context` хранит task URL/status отдельно
от historical findings/QA acceptance, вместе с полнотой текстового чата и
ограничением task files. SOURCE_REVIEWED не изменяет execution_status на PASS
и не означает реализации запланированного теста.

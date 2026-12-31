# QA-база знаний Slider AI

> **Публичная портфолио-версия.** Внутренние адреса, учётные данные, имена заказчиков и персональные данные обезличены или удалены. История Git не содержит рабочих коммитов.


```yaml
freshness_status: current
freshness_provenance: accepted QA documentation structure and repository contracts
owner_role: QA Documentation Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: accepted QA documentation structure and repository contracts
last_verified: 2026-08-10
acceptance_gate: mechanical documentation integrity validation
test_surface: documentation ownership and relational integrity
manual_gap: review SLA requires owner decision
```

Этот репозиторий хранит current и historical командную QA-документацию
Slider AI. Он
помогает аналитику, разработчику, тестировщику и новому специалисту пройти
единый маршрут:

```text
требования -> чек-листы -> тест-кейсы -> автотесты/manual gaps -> трассировка
```

## Границы владения

```text
slider-qa-docs = принятая командная QA-база знаний
slider-autotests      = исполняемое покрытие и техническая документация запуска
CodexCLI       = prompts, roles, skills, MCP governance и временный control-plane
```

В этом репозитории нет agent prompts, task reports, Skill Review, raw runtime
evidence, traces, secrets и активных acceptance-кандидатов. До terminal verdict
они остаются во временных ignored-отчётах QA-control. После `FAIL/BLOCKED`
подтверждённые findings/history/gaps сохраняются в machine-readable ledgers как
non-current; Git хранит историю изменений.

## QA-вики по функциональности

Начните с [каталога функциональности](docs/onboarding/functionality.md): он
связывает описание области, её проверки и известные ограничения. Правила
[приоритета требований и обновления](docs/onboarding/how-to-read-qa-docs.md#источники-qa-вики-и-обновление)
отделяют нормативные требования аналитика от QA-наблюдений. После приёмки задач
мы дополняем существующие страницы, сохраняя источники и проверенный scope.

## Основной маршрут

- `docs/onboarding/README.md` - начало работы и карта документов;
- `docs/qa-strategy/README.md` - стратегия и release gates;
- `docs/test-basis/README.md` - требования и продуктовые контракты;
- `docs/checklists/README.md` - функциональные, регрессионные и специальные
  проверки;
- `docs/test-cases/README.md` - тест-кейсы и тестовые данные;
- `docs/bug-reproductions/README.md` - открытые подтверждённые дефекты,
  воспроизводящие сценарии и lifecycle исправления;
- `docs/traceability/README.md` - связи требований, кейсов, автотестов и gaps;
- `docs/gaps/README.md` - ручные проверки, ограничения тестируемости и backlog.
- `docs/knowledge/README.md` - versioned requirements, product decisions,
  findings и scenario coverage ledger.

## Правило актуальности

Документ считается рабочим, если содержит:

- `freshness_status`;
- `source`;
- `last_verified`;
- `acceptance_gate`;
- связь с функциональной областью, автотестом или объяснённым manual gap.

Current contract обновляется только после `APPROVE`/`ACCEPTED`, когда
проверенный `stage` SHA признан `accepted-stage`. При `FAIL/BLOCKED`
подтверждённое historical knowledge публикуется как non-current и не меняет
текущую истину. Неподтверждённые гипотезы не публикуются.

Номер задачи допустим только в `source`/provenance и metadata подтверждённого
дефекта. Requirement IDs, checklist IDs, test-case IDs, названия документов и
регрессионные наборы описывают функциональность, а не историю разработки.

## После terminal verdict

1. Валидировать `qa-knowledge-delta.json` и перенести permanent knowledge.
2. При acceptance обновить test basis и ожидаемое поведение; при
   `FAIL/BLOCKED` оставить их non-current.
3. Обновить функциональный/регрессионный чек-лист.
4. Добавить или скорректировать тест-кейсы и тестовые данные.
5. Синхронизировать ссылки на pytest и статус lifecycle layer.
6. Обновить матрицу трассируемости и manual gaps/backlog.
7. Зафиксировать источник требования в
   `docs/traceability/requirement-provenance.md`, если это помогает аудиту.

## Исторические материалы

`docs/archive/legacy-2025/` содержит документы, которые не являются текущим
oracle. Перед использованием их нужно повторно подтвердить по принятому
поведению продукта. Для обычной QA-работы архив не используется.

## Карта связей

Sócrates индексирует тексты, но не строит граф зависимостей по markdown и
PlantUML, поэтому единственный источник связей — trio
`docs/codemap/codemap.{html,json,lock}`. Карта строится общим генератором из
control-plane (`slider-web-control-plane`):

```bash
node scripts/codemap-generate.mjs --root <путь к slider-qa-docs>
node scripts/codemap-generate.mjs --root <путь к slider-qa-docs> --check
```

Для этого репозитория генератор автоматически включает docs-профиль: узлы
строятся по разделам (на уровень глубже верхнего каталога, не более 20), а рёбра
создаются только из доказуемых связей — markdown-ссылок между документами,
PlantUML `!include` и общих идентификаторов requirement/test-case/automation.
Недоказуемые связи не реконструируются, `flows` остаются пустыми. В docs-профиле
документация входит в fingerprints, поэтому правка любого `.md`/`.puml` делает
карту несвежей. Регенерируйте все три файла после содержательных правок и до
коммита; вручную отдельные файлы карты не редактируются.

## Проверка консистентности

После изменения ledger, требований, чек-листов, тест-кейсов или трассируемости
запустите
проверку относительно актуальной коллекции `slider-autotests`:

```bash
node scripts/check-qa-docs.js \
  --slider-autotests-path /home/qa/slider/slider-autotests
```

Checker использует только Node.js. Для получения pytest collection он сначала
вызывает `<slider-autotests>/.venv/bin/python`. Если `--slider-autotests-path` указывает на
linked worktree без локальной `.venv`, checker через Git находит основную копию
репозитория и использует её `.venv/bin/python`, сохраняя текущий worktree как
рабочий каталог collection. При отсутствии обоих окружений проверка завершается
статусом `VENV BLOCKED`; системный Python не используется. Готовый collect-файл
можно передать через `--collect-file /path/to/collect.txt`.

## Запрещено

- добавлять секреты, `.env`, токены, cookies, сырые payloads и Allure results;
- публиковать candidate/rejected/blocked наблюдение как принятое требование;
- создавать task-specific regression suites или постоянные документы по номеру
  задачи;
- возвращать agent/control-plane материалы из `CodexCLI`;
- хранить завершённые migration plans и task reports ради истории.

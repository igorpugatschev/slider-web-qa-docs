# Происхождение принятых требований

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Traceability Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: accepted QA decisions, functional documents and immutable requirement history
last_verified: 2026-07-24
acceptance_gate: docs acceptance approval
test_surface: task provenance -> requirement version -> current functional contract
manual_gap: provenance does not replace current requirement or runtime evidence
```

Этот файл нужен только для аудита происхождения требований. Номер задачи не
является requirement ID, test-case ID, pytest selector или regression profile.
Текущее ожидаемое поведение всегда описывается в test basis, checklist и
test-case документах.

```text
task provenance
→ immutable requirement history version
→ current functional contract
→ task-neutral test case
→ task-neutral pytest node
→ reusable regression by component and risk
```

Источник задачи отвечает только на вопрос, где было принято или изменено
требование. Regression selection выполняется по functional component,
requirement, profile, risk, quality domain и lifecycle layer.

| Функциональное требование | Принятый источник | Что подтверждено | Постоянное место |
| --- | --- | --- | --- |
| `TB-EDITOR-005` Форматирование по образцу | Bitrix 27018 | режим форматирования, область курсора, применение к тексту и фигуре | `../test-basis/product-test-basis.md`, `automation-coverage-map.md` |
| Crop/resize изображения и фигуры | Bitrix 27796 | базовый crop/fill flow и необходимость visual/read-back oracle | `../gaps/testability-gaps.md` |
| `TB-EDITOR-006` Редактирование цвета SVG | Bitrix 27852 | изменение и сохранение цветов SVG | `../test-basis/product-test-basis.md`, `automation-coverage-map.md` |
| Переключение типа градиента | Bitrix 25258 | принятое поведение после retest | `../checklists/functional-checklist.md` |
| Источник изображения при AI-генерации | Bitrix 24984 | принятое поведение для Free/Business | `../test-basis/product-test-basis.md` |
| `REQ-EDITOR-TABLE-TAB-SELECTION-001`, `REQ-EDITOR-TABLE-HORIZONTAL-NAV-001`, `REQ-EDITOR-TABLE-VERTICAL-NAV-001` | Bitrix 27102 | Tab/Shift+Tab selection contract и переходы стрелками на границах текста | `../test-cases/test-cases-and-data.md`, `coverage-matrix.md` |
| `REQ-EDITOR-LIBRARY-FOLDER-NAME-001`, `REQ-EDITOR-LIBRARY-FOLDER-RENAME-001`, `REQ-EDITOR-LIBRARY-FOLDER-UPLOAD-001`, `REQ-EDITOR-LIBRARY-CREATE-FOCUS-001` | Bitrix 26786 | folder lifecycle и autofocus подтверждены автоматизированным и ручным ретестом | `../checklists/functional-checklist.md`, `coverage-matrix.md` |
| `REQ-EDITOR-ERROR-OFFLINE-001` | Bitrix 28198/28096 | пользовательская offline modal принята; debug-панель и намеренно генерируемые ею console errors являются ожидаемым test-stand поведением | `../checklists/functional-checklist.md`, `coverage-matrix.md` |
| `REQ-EDITOR-SHAPE-FONT-PERSISTENCE-001`, `REQ-EDITOR-SHAPE-FONT-SYNC-001`, `REQ-EDITOR-GROUP-FONT-PANEL-001`, `REQ-EDITOR-GROUP-FONT-HISTORY-001` | Bitrix 27990 | целевой контракт условно принят; задача находится на доработке, обязательный новый ретест начинается только после отдельного задания | `../checklists/functional-checklist.md`, `coverage-matrix.md` |
| `REQ-EDITOR-AUTH-SAVE-REFRESH-001` | Подтверждённый manual package 2026-07-23 | сохранение после refresh не должно входить в цикл `401 → refresh → retry` | `../test-cases/test-cases-and-data.md`, `coverage-matrix.md` |
| `TB-EDITOR-007` Настройки экспорта PDF | Bitrix 27904 | presets, сохранение настроек, глобальная область применения, print flow | `../test-basis/product-test-basis.md`, `automation-coverage-map.md` |
| `REQ-EDITOR-TEXT-UNDO-HEADER-001`, `REQ-EDITOR-TEXT-UNDO-KEYBOARD-001`, `REQ-EDITOR-TEXT-EDIT-PERSISTENCE-001`, `REQ-EDITOR-TEXT-RELOAD-PERSISTENCE-001` | Bitrix 24182 | Wiki/Figma, комментарии и runtime подтверждают создание/редактирование типов текста, списки, inline styles, links, Undo/Redo и persistence; пустые list-блоки после blur являются placeholders | `../test-basis/product-test-basis.md`, `../checklists/functional-checklist.md`, `coverage-matrix.md`, `../gaps/editor-format-painter-link-requirement-conflict.md` |
| `REQ-EDITOR-TEMPLATE-IMAGE-FIT-001`, `REQ-EDITOR-TEMPLATE-IMAGE-GENERATION-001` | Bitrix 28750; ручная приёмка пользователя 2026-09-21 | Доступные сценарии приняты; синтетическая миграционная развилка проверена, но сквозная проверка реального старого шаблона ограничена отсутствием данных | `../test-basis/product-test-basis.md`, `../test-cases/test-cases-and-data.md`, `../gaps/testability-gaps.md` |
| `REQ-EDITOR-SLIDE-BACKGROUND-MEDIA-001` | Bitrix 28976; human decision `#7800` 2026-11-20; приёмка пользователя 2026-11-23 | Единый пикер замены фона, источники, история, PPTX и уточнённый oracle по вкладке «Видео»; визуальные и AC12-ограничения сохранены отдельно | `../test-cases/editor-slide-background-media-picker.md`, `coverage-matrix.md`, `../gaps/automation-backlog.md` |

Решение по Bitrix 28566: согласно сообщению пользователя, тимлид принял изменение
после merge в `dev`. Проверенный `stage` содержал архитектурный откат, поэтому
решение не включено в текущий контракт поведения `stage` без нового развёртывания
и отдельной проверки.

## Правило обновления

Добавляйте строку только после принятия поведения. Сырые отчёты, ветки,
локальные probe paths, промежуточные verdict и отклонённые изменения сюда не
переносятся. При изменении требования существующая версия не переписывается:
новая версия добавляется в `requirement_history`, а предыдущая получает
`superseded`.
## Knowledge-ledger provenance

| Requirement family | Source | Статус |
| --- | --- | --- |
| REQ-EDITOR-GROUP-RESIZE-LINES-001 | Сообщение пользователя 2026-07-23; решение пользователя 2026-10-06, MS PowerPoint | v1 superseded; v2 current |
| REQ-EDITOR-SLIDE-SIZE-001..009 | Bitrix 27832; product decision 2026-07-24 | accepted current |
| REQ-EDITOR-GROUP-GRADIENT-READONLY-001 | Bitrix 27714; repeated runtime read-back and manual acceptance 2026-07-24 | accepted current |
| REQ-EDITOR-ERROR-LAYER-001..007 | Bitrix 27890; runtime suite and manual retest 2026-07-24 | accepted current; locator drift tracked separately |
| REQ-TEMPLATE-CREATION-FLOW-001 | Bitrix 28286; manual new-template and save-as-template verification 2026-07-24 | accepted current |
| REQ-EDITOR-OFFLINE-MEDIA-001 | Bitrix 28250; runtime/manual evidence and accepted bug report 2026-07-24 | current oracle; known issue open, retest required |
| REQ-EDITOR-LIBRARY-NAME-LIMIT-001..002; REQ-EDITOR-OFFLINE-MEDIA-002; REQ-EDITOR-MEDIA-FILENAME-001; REQ-EDITOR-OFFLINE-REQUESTS-001 | Bitrix 28250; source/runtime evidence | candidate historical |

| `REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-CREATE-TYPES`, `REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-EDIT-SYNC`, `REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-FORMATTING-HISTORY`, `REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-LIST-KEYBOARD`, `REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-LINKS`, `REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-PERSISTENCE-MIGRATION`, `REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-EXPORT-PPT`, `REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-A11Y`, `REQ-EDITOR-TEXT-MODEL-CANDIDATE-001-AI-ACTIONS` | Bitrix 24182 | Повторно прочитан полный текстовый чат; атомарные требования и их неизменные expected values из принятого SPLIT. Нового runtime/приёмки нет; attachments incomplete_task_files. | [Углублённый разбор остаточных проверок](../gaps/requirements-without-scenarios-reconciliation.md) |

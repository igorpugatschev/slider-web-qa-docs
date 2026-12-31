# QA-стратегия

```yaml
document_kind: navigation
freshness_status: current
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA Lead
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: accepted QA strategy; ../onboarding/autotest-layers.md
last_verified: 2026-07-14
acceptance_gate: bootstrap accepted baseline; принятая техническая модель слоёв автотестов, 2026-07-14
socraticode_baseline: SocratiCode accepted-stage snapshot, 2026-07-14
test_surface: функциональные, регрессионные, проверки безопасности, UI, API, AI и производительности
manual_gap: фактический release verdict требует свежего runtime evidence
```

Здесь хранится командная стратегия тестирования Slider AI: уровни проверок,
приоритеты риска, release gates, правила ручного и автоматизированного покрытия.

## Документы

| Документ | Назначение |
| --- | --- |
| `qa-master-plan.md` | общий мастер-план QA/SDET слоя |
| `release-gates.md` | правила release/feature verdict и manual gates |
| `ai-quality-layer.md` | методика оценки качества AI-функций: оракул, гейты, артефакты |
| `../onboarding/autotest-layers.md` | принятая модель слоёв жизненного цикла автотестов |

## Параллельный UI-регресс

Перед запуском соберите точные пары «браузер × сценарий». Для Chrome,
Яндекс Браузера и Edge используйте один набор. Для Firefox отдельно проверьте
сбор с движком Firefox. Пропуск, ошибка подготовки и незавершённая очистка
не подтверждают прохождение сценария.

Для независимых проверок используйте `concurrent_safe("readonly")` или
`concurrent_safe("owned")` с `qa_owned_resources`. У каждого процесса свой
аккаунт из `VALID`, `SECOND`, `THIRD`, `TEST`. `EMPTY` в пул не входит.
Проверкам, меняющим общий ресурс аккаунта, нужен отдельный запуск с причиной
в `accounts.serial_reason`. Для нескольких независимых UI-проверок используйте
план браузеров либо явно задайте число изолированных исполнителей.

Готовьте эталон отдельно для каждого исполнителя. Каждому сценарию выделяйте
собственную копию, сверяйте исходное состояние и проверяйте удаление даже
при сбое. В проверках создания документа сохраняйте пользовательский путь.
Сравнивайте время на одинаковом наборе пар и одной сборке: отдельно длительность
прогона, ожидание очереди, подготовку, проверку и очистку. Сумма времени
параллельных операций не равна времени ожидания результата.

## Источники baseline

Первичный baseline был перенесён из `CodexCLI` 2026-07-04. Текущими
источниками являются документы этого раздела, функциональные чек-листы,
трассировка и актуальное исполняемое покрытие `slider-autotests`.

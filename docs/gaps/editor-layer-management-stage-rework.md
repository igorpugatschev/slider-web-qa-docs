# Управление слоями Editor: принято

```yaml
freshness_status: current
freshness_provenance: Bitrix 27898 comments, agreed product oracle, source analysis and olddev runtime
normative_oracle: true
owner_role: QA/SDET Feature Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: Bitrix 27898; user and team-lead clarifications; olddev runtime
last_verified: 2026-08-31
product_stage_sha: e76adf187c6ba859ef0d739db328d3ced2e1a4ac
slider_autotests_main_sha: ad1a2a6a2fcf30b4bcb3ee4a3946334595688404
product_verdict: ACCEPTED
task_status: ACCEPTED_BY_USER
automation_integration: merged
```

Задача 27898 принята пользователем после повторного deploy и retest. Документ
фиксирует актуальный контракт управления слоями и исполняемое покрытие в
`slider-autotests/main`.

## Проверяемый контракт

- Панель «Слои» отображает объекты текущего слайда и сохраняет их порядок по
  `zIndex`.
- Скрытый объект невидим на слайде и недоступен для canvas selection, но
  остаётся в панели для обратного включения видимости.
- Заблокированный объект остаётся видимым, но не получает selection-рамку,
  панель инструментов и доступ к редактированию. В панели слоёв допустимо
  только административное действие, необходимое для разблокировки.
- Для нескольких выбранных строк доступно групповое управление. Если все
  выбранные слои разблокированы, предлагается «Заблокировать»; для
  заблокированного набора — «Разблокировать».
- Группировка создаёт один `msoGroup`, сохраняет точный состав дочерних
  объектов и не затрагивает посторонние слои. Группу можно скрыть,
  заблокировать и разгруппировать без потери дочерних объектов.
- Таблица, диаграмма и 3D-объект не получают действие «Группировать» в
  неподдерживаемой комбинации.
- После дублирования слайда одноимённые слои имеют разные идентификаторы;
  изменение `isHidden` или `isLock` на одном слайде не влияет на другой.
- Локальное скрытие глобального branding-слоя действует только на выбранном
  слайде и сохраняется после reload.

## Исполняемое покрытие

Канонический модуль:
`tests/ui/test_editor_layers.py` — 34 собранных Chromium UI-инстанса.

| Группа | Инстансы | Результат | Основное доказательство |
| --- | ---: | --- | --- |
| Inventory и создание слоёв | 3 | PASS | text, shape, image на отдельных слайдах; создание table/chart с persistence read-back |
| Видимость и reload | 10 | PASS | text, shape, image, table, chart, video, embed, model3d; DOM + `isHidden` |
| Блокировка и selection | 11 | PASS | toolbar, `Ctrl/Cmd+A`, panel selection и `isLock` |
| Порядок, drag reorder, global controls, номера и имена | 5 | PASS | `zIndex`, persistence, непереиспользование номера, empty/256-char boundary |
| Group lifecycle | 1 | PASS | multi-select, bulk lock/unlock, `msoGroup`, hide/show, lock, ungroup |
| Независимость дубликата слайда | 1 | PASS | разные item ID и независимые `isHidden`/`isLock` |
| Запрет неподдерживаемой группировки | 3 | PASS | table, chart, model3d |

Финальный первоначальный full aggregate дал `32 PASS / 2 FAIL`: оба FAIL были
ошибками синхронизации теста, а не product signal. После независимого
payload read-back оба сценария table/chart прошли targeted; повторный полный
прогон пользователь отменил как избыточный. Product verdict основан на
успешных атомарных проверках, targeted retest и явном пользовательском
acceptance.

Соседний branding-regression:
`test_editor_hiding_global_branding_layer_affects_only_current_slide` —
**logo PASS после save/reload**, numeration PASS.

## Ручной oracle и остаточный scope

Пользователь вручную подтвердил меню выбранной группы: «Слои», «Скрыть»,
«Заблокировать», «Разгруппировать». Нестабильное автоматизированное наблюдение
точного context-menu entry не классифицировалось как product bug; устойчивый
group lifecycle покрыт через toolbar/keyboard и persisted read-back.

`BUG-27898-LOCKED-LAYER-PANEL-SELECTION` и
`BUG-27898-LOGO-RELOAD-VISIBILITY-SCOPE` закрыты для UI-сценариев задачи 27898.
Связанный PPTX round-trip задачи 28340 сохраняет отдельную запись known issue
до собственного retest export/import contract.

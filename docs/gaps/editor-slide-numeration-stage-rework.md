# Автоматическая нумерация слайдов: stage на доработке

```yaml
freshness_status: non-current
freshness_provenance: Wiki/Figma/Bitrix/runtime evidence bound to exact stage and autotests SHAs below
normative_oracle: false
owner_role: QA/SDET Feature Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: Yandex Wiki; Figma; Bitrix 27788 comments; olddev runtime
last_verified: 2026-08-27
product_stage_sha: 9985ce20f08731a2ea7ce9d5e7caf182e7901c55
automation_merge_sha: 61189e925c1c1d7df201ce69ae0627b691927031
slider_autotests_main_sha: 028ef318b6c2c120a27b8bc3022fc0aadc7333df
product_verdict: REJECT
task_status: REWORK_CONFIRMED_BY_USER
automation_integration: merged
```

Этот документ фиксирует состояние интегрированного stage и не изменяет
принятые версии требований. Пользователь подтвердил, что задача возвращена на
доработку. Автотесты уже входят в общий `main`, потому что продуктовая
реализация смержена в stage; повторная продуктовая приёмка нужна после
следующей доработки Editor.

## Покрытие

- В `test_editor_release_candidate_features.py` собирается 27 тестов всего;
  к автоматической нумерации относятся 23 UI-инстанса, остальные четыре —
  соседние Editor regression cases.
- Дополнительно включён
  `tests/test_pptx_convert.py::test_pptx_convert_preserves_automatic_numeration`.
- Покрыты scope, title rule, add/delete/move/duplicate, локальный текст,
  пустая и Unicode-границы, wrap/growth, Undo/Redo/reload, обычный Editor,
  встроенный slideshow, публичная ссылка, tooltips и PDF/PNG/PPTX artifacts.
- Последняя точечная runtime-волна после уточнения режимов: `4/4 PASS`.
  Повторный полный прогон не выполнялся: ранее согласован один aggregate run.

## Подтверждённый дефект

`BUG-EDITOR-SLIDE-NUMERATION-DEFAULT-TYPOGRAPHY-001`

- Требование: default marker использует `10 px Regular`.
- Фактически на olddev stage marker сохраняется и рендерится с `20 px`.
- Автоматизация:
  `test_editor_default_numeration_typography_matches_requirement[chromium]`.
- Статус: `OPEN_CONFIRMED`, `strict xfail`, owner `frontend`, priority `P1`.
- Критерий закрытия: тест становится XPASS, после чего требуется отдельный
  runtime retest и перевод в постоянный green regression.

## Oracle gap: ручное перемещение блока

Figma показывает ручное перемещение блока нумерации, но Wiki не определяет:

- является ли позиция локальной для текущего слайда или общей;
- должна ли команда «Изменить на всех слайдах» переносить позицию либо только
  форматирование;
- как наследуют позицию новые и дублированные слайды.

Наблюдаемое stage-поведение — перемещение на одном слайде остаётся локальным,
а массовая команда меняет форматирование. До явного решения аналитика это
`ORACLE_REQUIRED`, а не подтверждённый дефект.

## Уточнение ФТ.17

Проверяемые режимы:

1. обычный режим редактирования презентации в Editor;
2. встроенный slideshow по кнопке просмотра;
3. внешний просмотр презентации по публичной ссылке.

Sidebar с миниатюрами не входит в ФТ.17: отображаемые там числа являются
порядковыми номерами слайдов, а не пользовательским блоком нумерации.

## Следующий gate

После нового deploy Editor необходимо запустить targeted набор нумерации,
проверить strict known issue и затронутые комментариями сценарии. Полный файл
повторяется только если изменился широкий data flow или targeted run выявил
необъяснённое падение.

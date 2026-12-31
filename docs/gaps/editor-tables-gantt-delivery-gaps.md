# Таблицы и Gantt: ограничения delivery 27102, 28396, 28556 и 27856

```yaml
freshness_status: current
freshness_provenance: targeted runtime receipts, source/component gates and delivered slider-autotests commit
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: Bitrix 27102, 28396, 28556, 27856; slider-autotests permanent nodes
last_verified: 2026-09-24
slider_autotests: main@5d1c81b16c3217f521b451c50515b2181c5fb68b
tasks: [27102, 28396, 28556, 27856]
product_verdict:
  tables: accepted
  gantt: return_to_development
```

## Таблицы

Обновление 2026-09-04: задача 27102 выпущена и завершена по решению тимлида.
Замечания по схлопыванию ширины и расчёту размеров при уменьшении таблицы были
перенесены в [28556](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28556/)
и приняты 2026-09-24. Регрессия покрывает повторный shrink/grow, дробные
координаты, Shift-resize, минимальную ширину для разных классов глифов,
Undo/Redo/reload и разные размеры шрифта ячеек. Поворот таблицы намеренно
недоступен и не является пробелом.

Подтверждены исполняемыми проверками основные операции с нативными таблицами,
сохранение данных и оформления, format painter, global style, branded smoke и
PPTX roundtrip реальной презентации `2867`.

Format Painter прошёл три последовательных итоговых прогона. Единичное раннее
наблюдение о несходимости backend predicate не воспроизвелось вручную и не
подтвердилось итоговой серией, поэтому не классифицировано как product defect.

Текущие ограничения:

- Microsoft Edge отсутствует в окружении, поэтому branded smoke корректно
  пропущен по environment prerequisite;
- презентации `2939`, `3211`, `2867`, `2839` уже содержат нативные таблицы и не
  являются legacy fixture;
- API истории версий этих презентаций отвечает HTTP 500;
- source/component contract прозрачности границ проверен, но стабильный
  публичный UI-вход для полного E2E пока не найден.

## Gantt

Два теста оформлены как strict XFAIL с `release_decision: return-to-development`:

1. `BUG-27856-GANTT-HEADER-RANGE-NOT-PERSISTED`: новый период шапки после
   Save и reload сбрасывается.
2. `BUG-27856-GANTT-EXISTING-RANGE-NOT-PERSISTED`: период, изменённый через
   контекстное действие «Изменить промежуток», после Save и reload возвращается
   к исходному.

Strict XFAIL защищает от ложного PASS: неожиданное исправление также потребует
переклассификации теста и повторного приёмочного прогона.

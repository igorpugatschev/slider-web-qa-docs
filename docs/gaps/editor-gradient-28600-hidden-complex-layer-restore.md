# Ретест градиента и восстановление скрытых сложных слоёв — задача 28600

```yaml
document_kind: accepted-test-state
freshness_status: current
freshness_provenance: "Bitrix 28600, olddev runtime, automated API read-back and manual confirmation"
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: 2026-12-09
source: "Bitrix 28600; slider-web-editor/stage@18dbbe13e306; slider-autotests/main@21537ad"
source_task: "28600"
stage_sha: "18dbbe13e306"
automation_status: integrated-pass
automation_sha: "21537ad"
product_verdict: accepted-pass
last_verified: "2026-09-09"
```

## Подтверждённый результат основной доработки

Расширенное редактирование градиента работает на `olddev`: панель открывается,
контрольные точки отображаются, перетаскивание изменяет геометрию градиента,
сервер сохраняет изменения, а повторное открытие презентации восстанавливает
их. Связанные проверки создания таблиц на границах `1×1`, `3×3` и `10×10`
также прошли.

## Ретест состояний слоёв

Исправление наблюдения за `isHidden` и `isLock` подтверждено. Скрытие,
сохранение и восстановление после reload проходят для текста, фигуры,
изображения, видео, таблицы, диаграммы, логотипа и нумерации. Нумерация
проверена с ожиданием завершения рендеринга. Сценарий 3D подтверждён вручную;
его автоматизированный round-trip требует локального ключа и валидного
Sketchfab asset.

Блокировка после reload автоматизированно подтверждена для текста, фигуры,
изображения, таблицы, диаграммы, видео, embed и 3D: объект остаётся видимым,
но не выделяется и не показывает инструменты.

## Автоматизация и результаты

- расширенный градиент: `tests/ui/test_editor_shape_style_transitions.py`;
- таблицы, диаграммы и восстановление видимости:
  `tests/ui/test_editor_layers.py`;
- итоговый targeted aggregate состояний слоёв: `16/16 PASS` за `313.69s`;
- связанные product unit/component проверки: `30 PASS`;
- самопроверка framework: `107 PASS`.

Прежние strict `XFAIL` таблицы и диаграммы удалены после успешного ретеста.

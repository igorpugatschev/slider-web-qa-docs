# Глобальные настройки стиля: порядок блоков, текстовые опции и акцентные цвета

```yaml
freshness_status: accepted
freshness_provenance: stage 827557f9f (повторный merge t_28430 после реверта); target build 9cd51343b; UI 6 PASS на 827557f9f (244.70s); automation main 53e491e→fdfe495
source: принятые требования карточки и Figma-узлов, вложение чата Bitrix, независимый runtime readback
last_verified: 2026-10-01
acceptance_gate: accepted; дефект порядка свотчей accent4,accent5,accent6,accent1,accent2,accent3 исправлен в 9cd51343b, после реверта задача повторно влита в stage (463ae440f — правка превью фигур), авторегресс 6 PASS
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor / глобальные настройки стиля / палитра, текстовые опции, акцентные цвета
manual_gap: none within this scope
requirement_history:
  - source_task: "28430"
    version: 1
    expected: блок «Цветовая палитра» первым в основной части настроек стиля; «Цветовая палитра» первой в списке «Стили»; дополнительные текстовые опции (межстрочный и межбуквенный интервал, поля) доступны для «Заголовок», «Основной текст» и «Маркированный список» и отсутствуют у «Таблица» и «Диаграмма»; свотчи «Акцентные цвета:» идут в порядке accent1..accent6
  - source_task: "28430"
    version: 2
    expected: устранён дефект приёмки, при котором свотчи блока «Акцентные цвета:» шли в порядке accent4, accent5, accent6, accent1, accent2, accent3
  - source_task: "28430"
    version: 3
    expected: после реверта задача повторно влита в stage (827557f9f); замечание владельца к превью фигуры (закруглённая фигура показывала обводку по прямоугольнику) закрыто правкой 463ae440f; авторегресс контракта 6 PASS на 827557f9f
```

## Принятый функциональный контракт

Настройки стиля открываются пользовательскими действиями: «Настройки» на панели
редактора → «Настройки стиля»; страница настроек — `.setting-page`.

В основной части настроек первым идёт блок цветов презентации: «Основные цвета:»,
за ним «Акцентные цвета:». В списке «Стили» первой позицией идёт «Цветовая
палитра», далее текстовые виды и объекты («Заголовок», «Основной текст»,
«Маркированный список», «Таблица», «Диаграмма»).

Дополнительные текстовые опции — межстрочный интервал, межбуквенный интервал и
поля — доступны для всех текстовых видов: «Заголовок», «Основной текст»,
«Маркированный список». У «Таблица» и «Диаграмма» этих опций нет. Палитра
«Цветовая палитра» показывает свотчи акцентных цветов в порядке accent1..accent6,
позиционно совпадая с нумерацией подписей; порядок проверяется сравнением с
`colors.accent1..accent6` самой презентации, а не только визуально.

Принятие подтверждено трижды: на целевой сборке `9cd51343b`, на собранном `stage`
`292a23a97` и повторно на `stage` `827557f9f` после реверта задачи — во всех
прогонах полный набор проверок этого контракта даёт **6 PASS** (на `827557f9f` —
244.70s). Дефект приёмки (свотчи в порядке accent4..accent6, accent1..accent3) на
`9cd51343b` уже отсутствует: проверка совпадения с палитрой презентации проходит.

## Исполняемое покрытие

Все проверки — в `slider-autotests/tests/ui/test_editor_global_style_settings_order.py`.
Каждый тест работает на одноразовой презентации своего аккаунта: создаёт и удаляет
её в `finally`, шаблон и чужие презентации не изменяет.

| Кейс | Условия и ожидаемый результат | Автотест |
| --- | --- | --- |
| STYLE-ORDER-01 | Блок цветов первым в основной части настроек; «Основные цвета:» первый, «Акцентные цвета:» присутствует | `tests/ui/test_editor_global_style_settings_order.py::test_palette_block_is_first_in_settings[chromium]` |
| STYLE-ORDER-02 | «Цветовая палитра» первая в списке «Стили» | тот же node: порядок вариантов списка проверяется в той же функции |
| STYLE-ORDER-03 | Доп. интервалы и поля есть у «Заголовок», «Основной текст», «Маркированный список» | тот же файл, функция `tests/ui/test_editor_global_style_settings_order.py::test_text_spacing_options_per_style_kind[chromium-\u0417\u0430\u0433\u043e\u043b\u043e\u0432\u043e\u043a]`, `tests/ui/test_editor_global_style_settings_order.py::test_text_spacing_options_per_style_kind[chromium-\u041e\u0441\u043d\u043e\u0432\u043d\u043e\u0439 \u0442\u0435\u043a\u0441\u0442]`, `tests/ui/test_editor_global_style_settings_order.py::test_text_spacing_options_per_style_kind[chromium-\u041c\u0430\u0440\u043a\u0438\u0440\u043e\u0432\u0430\u043d\u043d\u044b\u0439 \u0441\u043f\u0438\u0441\u043e\u043a]`, `tests/ui/test_editor_global_style_settings_order.py::test_text_spacing_options_per_style_kind[chromium-\u0414\u0438\u0430\u0433\u0440\u0430\u043c\u043c\u0430]`; параметры этих трёх стилей |
| STYLE-ORDER-04 | У «Диаграмма» дополнительных интервалов и полей нет | та же функция `tests/ui/test_editor_global_style_settings_order.py::test_text_spacing_options_per_style_kind[chromium-\u0417\u0430\u0433\u043e\u043b\u043e\u0432\u043e\u043a]`, `tests/ui/test_editor_global_style_settings_order.py::test_text_spacing_options_per_style_kind[chromium-\u041e\u0441\u043d\u043e\u0432\u043d\u043e\u0439 \u0442\u0435\u043a\u0441\u0442]`, `tests/ui/test_editor_global_style_settings_order.py::test_text_spacing_options_per_style_kind[chromium-\u041c\u0430\u0440\u043a\u0438\u0440\u043e\u0432\u0430\u043d\u043d\u044b\u0439 \u0441\u043f\u0438\u0441\u043e\u043a]`, `tests/ui/test_editor_global_style_settings_order.py::test_text_spacing_options_per_style_kind[chromium-\u0414\u0438\u0430\u0433\u0440\u0430\u043c\u043c\u0430]`, параметр «Диаграмма» |
| STYLE-ORDER-05 | Свотчи «Акцентные цвета:» совпадают с `colors.accent1..accent6` презентации и не совпадают с легаси-порядком | `tests/ui/test_editor_global_style_settings_order.py::test_accent_color_swatches_follow_palette_order[chromium]` |

## Границы

- Превью фигур в настройках стиля (закругление, обводка, тень, фон) — отдельное
  поведение: закрыто правкой `463ae440f`, автоматизированное покрытие превью в этот
  контракт не входит.
- Проверка верхнего регистра старого текстового блока в этот контракт не входит и
  описана отдельно: [editor-text-uppercase.md](editor-text-uppercase.md).
- Ручная проверка в этом объёме не требуется: контракт полностью подтверждён
  исполняемыми UI-проверками на принятом stage.
- Визуальный baseline (скриншот-эталон) не закреплён: порядок и наличие опций
  проверяются структурно и сравнением с данными презентации.

Применение всех или только изменённых настроек и приоритет индивидуального
оформления описаны отдельно: [выборочное применение стилей](editor-selective-style-settings.md).

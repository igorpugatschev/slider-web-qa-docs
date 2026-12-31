# Семейства и начертания шрифтов: панель, кисть и сохранение

```yaml
freshness_status: accepted
freshness_provenance: stage aadc278083a56bef7fb02408609f36eb3358cb78; build 01a143e2-11c6-7368-bfd3-74494cbd28ed; 14 pytest nodes и 24 именованные проверки PASS
source: Bitrix 28930, уточнения разработчика и пользователя, исполненные сценарии Chrome и Яндекс, приёмка пользователя 21.10.2026
last_verified: 2026-10-16
acceptance_gate: пользователь принял задачу 28930 и разрешил доставку автотестов и документации 21.10.2026
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor / текст / семейства, начертания, форматная кисть, сохранение и повторное открытие
manual_gap: непройденные расширенные варианты перечислены ниже; PASS относится к принятому объёму
```

## Принятый объём и ожидаемое поведение

- Настройки шрифта открываются и на документе без предварительной загрузки каталога. Не допускается падение на неинициализированном списке.
- Исторические записи неиспользуемых шрифтов не вызывают лишних запросов и появления этих имён в списке; проверена фикстура с 21 записью.
- Начертания Regular, Italic, Bold, BoldItalic одного семейства различаются и не дублируются внутри раздела. Повтор семейства в разных разделах сам по себе не является дублем.
- Сохранённый Liberation Sans BoldItalic сохраняет эффективные семейство, вес и курсивность после открытия; FontFace и реальная браузерная растеризация проверяются отдельно от CSS-числа веса.
- Панель корректно отражает наследуемое оформление и явное локальное снятие начертания. Изменение допускает Undo/Redo и сохраняется после открытия документа.
- Форматная кисть переносит начертание по уже видимой SVG-рамке текстового блока в одноразовом и постоянном режимах. Сохраняются текст и геометрия; действие проверяется с Undo/Redo и повторным открытием.
- Перенос BoldItalic на выделенный диапазон не меняет соседний текст.

Для щелчка по рамке исходное состояние существенно: первый выбор ещё невыделенного контейнера не равен применению кисти к уже видимой SVG-рамке. Успешный второй путь не доказывает первый; историческая диагностика первого выбора не назначается новым однокликовым требованием.

## Данные и исполняемые сценарии

Каждый браузер использует отдельный аккаунт, BrowserContext и собственные копии документов. Исходные Lemon/Medical и пользовательские файлы не изменяются. Подготовка подтверждается чтением модели. Для сохранения сверяются модель сервера и результат нового открытия через UI. Четыре статических начертания Liberation Sans находятся в data/fonts/positive/liberation-sans репозитория автотестов; отсутствие normal у Lato Italic — отдельный класс данных.

Модуль всех следующих UI nodes: `tests/ui/test_editor_font_variants_regression.py` в slider-autotests. Суффикс `[chromium]` используется pytest и при запуске установленных Chrome/Яндекс; выбранный executable и аккаунт определяются окружением.

| Кейс | Проверка и оракул | Автотест |
|---|---|---|
| TC-EDITOR-FONT-VARIANTS-01 | Открыть настройки на чистом документе; каталог доступен, аварии нет | `tests/ui/test_editor_font_variants_regression.py::test_font_settings_clean_document[chromium]` |
| TC-EDITOR-FONT-VARIANTS-02 | Открыть копию с 21 исторической записью; лишних запросов/имён нет | `tests/ui/test_editor_font_variants_regression.py::test_font_legacy_dump_reproducer[chromium]` |
| TC-EDITOR-FONT-VARIANTS-03 | Открыть сохранённый BoldItalic; модель, FontFace, эффективное начертание и каталог четырёх вариантов согласованы | `tests/ui/test_editor_font_variants_regression.py::test_font_saved_face_readback[chromium]` |
| TC-EDITOR-FONT-VARIANTS-04 | Наследование, локальный normal, переключение, Undo/Redo и открытие сохраняют оформление | `tests/ui/test_editor_font_variants_regression.py::test_font_toolbar_inheritance_and_inline[chromium]` |
| TC-EDITOR-FONT-VARIANTS-05 | Скопировать BoldItalic на диапазон; соседний текст неизменён | `tests/ui/test_editor_font_variants_regression.py::test_font_variant_copy_whole_and_range[chromium]`, QA_COPY_SCOPE=range, QA_COPY_CASES=range-bolditalic |
| TC-EDITOR-FONT-VARIANTS-06 | Одиночная кисть по верхней/нижней рамке: Regular/Italic/BoldItalic; геометрия, история и открытие | `test_font_border_painter_mode_and_geometry[chromium-single-use]`  Автоматизация: `tests/ui/test_editor_font_variants_regression.py::test_font_border_painter_mode_and_geometry[chromium-single-use]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-FONT-VARIANTS-07 | Постоянная кисть на двух блоках; оформление, геометрия, история и открытие | `test_font_border_painter_mode_and_geometry[chromium-multi-use]`  Автоматизация: `tests/ui/test_editor_font_variants_regression.py::test_font_border_painter_mode_and_geometry[chromium-multi-use]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |

Технические параметры запуска и условия fixture: `slider-autotests/docs/ui/editor-font-variants.md`. Прямые внутренние вызовы редактора не заменяют действия кистью/выделением.

## Проверенная версия и результат

Stage frontend `aadc278083a56bef7fb02408609f36eb3358cb78`, backend `1a3d5301874efdc4a1db44b09719d457ffd73a55`. Пользователь подтвердил merge и успешную сборку `01a143e2-11c6-7368-bfd3-74494cbd28ed` (код 0, 306 секунд, active). Включён task-коммит `36636614cfb01ad25e41559a7cce71e28edd5a55`; runtime frontend совпал до/после прогона.

14 pytest nodes (7 Chrome и 7 Яндекс) — PASS. Внутри них 24 уникальные именованные проверки (12 на браузер) — PASS; вложенные шаги истории/сохранения не считаются отдельными pytest nodes. Приёмка пользователя: 21.10.2026. Проверенный код автотестов перед доставкой: `40d0230695730384b7e885fda68ec6cd4fc739f4`. Полный прежний прогон 42 проверок на stage не повторялся.

Яндекс выполнялся двумя независимыми группами на разных аккаунтах (73,766 и 226,754 секунды); Chrome — 279,933 секунды. Это длительности исторического прогона, не SLA.

## Ограничения и связанные контракты

Не повторялись на этом stage: полная прежняя матрица 42, все три начертания диапазона, Cmd+Alt+C/V, длинная смешанная история, массовая загрузка и импорт/экспорт. Они не получают PASS от данного smoke. White-box тест tests/test_editor_font_face_variants.py использует frozen исторический frontend ff3127690; он не доказывает поведение текущей stage-версии.

Сообщение консоли «Presentation not screenshots or presentation not user» зарегистрировано как ранее известное для тестовой копии; нулевое число console.error не заявляется. Новая ошибка null каталога в этом scope не подтверждена.

[Историческое устройство пикера](editor-font-picker-sections.md), [сохранение пользовательских шрифтов](editor-custom-font-persistence.md) и [размеры/тени текста](editor-font-size-shadow.md) имеют отдельные объёмы приёмки. Этот документ не меняет контракт импорта/экспорта PPTX и не доказывает исправления 28990.

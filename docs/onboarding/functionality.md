# QA-вики по функциональности

```yaml
document_kind: navigation
freshness_status: current
freshness_provenance: добавлена ссылка на принятые проверки поля угла поворота
owner_role: QA Documentation Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: принятое решение владельца о назначении QA-вики; существующие test-basis, test-cases, models и gaps
last_verified: 2026-12-17
acceptance_gate: проверка навигации и целостности ссылок; не является приёмкой функциональности
test_surface: поиск требований, сценариев и ограничений по области продукта
manual_gap: внешняя вики и внутренняя база неполны; статус каждой области определяется целевыми страницами
```

Выберите пользовательскую область, прочитайте описание и источники требований,
затем перейдите к сценариям и ограничениям. Это внутренний вход для QA: каталог
не копирует требования и не назначает всей области PASS. Внешняя Яндекс Вики
аналитика имеет более высокий приоритет; правила дополнения и разрешения
противоречий — [как читать QA-вики](how-to-read-qa-docs.md#источники-qa-вики-и-обновление).

Для диагностики Редактора откройте [руководство Debug](editor-debug/guide.md).

[Угол поворота объекта](../test-cases/editor-rotation-angle.md): ввод, сохранение и внешний вид поля в Редакторе и Storybook.
В нём можно выбрать инструмент по симптому и проверить, какие настройки нужно вернуть после опыта.

Для проверки прав владельца, редактора и гостя см. [доступ к презентациям и создание из шаблона](../test-basis/editor-presentation-access.md).
Там описаны запросы Редактора к Flask и ограничения проверки на `stage`.

## Функциональные области

| Область | Описание и требования | Сценарии / уточнения для QA |
| --- | --- | --- |
| Авторизация, профиль, права и лицензии | [Общая продуктовая база](../test-basis/product-test-basis.md) | [Кейсы AUTH, USER, ROLE, PAY, SEC](../test-cases/test-cases-and-data.md) |
| Dashboard: создание и жизненный цикл презентации | [Модель Dashboard](../models/state-machines/catalog.md) и [общая база](../test-basis/product-test-basis.md) | [Создание из шаблона](../test-cases/dashboard-template-presentation-creation.md), [удаление командной презентации](../test-cases/dashboard-team-presentation-delete.md), [отправка презентаций и шаблонов в команду](../test-cases/dashboard-team-send-visibility.md) |
| Создание с ИИ, документ и генерация | [Общая продуктовая база](../test-basis/product-test-basis.md) | [Диаграмма из документа](../test-cases/dashboard-wizard-document-chart.md), [генерация из шаблона](../test-cases/editor-template-generation-and-text-fill.md), [ограничение исходных слайдов](../test-cases/editor-ai-source-slide-scope.md) |
| Редактор: текст, списки, форматирование | [Текстовые блоки Редактора](../test-basis/product-test-basis.md#текстовые-блоки-редактора), [изменение ширины повёрнутого текста](../test-basis/product-test-basis.md#изменение-ширины-повёрнутого-текста) | [Изменение ширины](../test-cases/editor-rotated-text-resize.md#проверенные-сценарии), [после поворота мышью или через поле «Угол»](../test-cases/editor-rotated-text-resize.md#завершение-поворота-перед-изменением-ширины), [регистр текста](../test-cases/editor-text-uppercase.md), [списки](../test-cases/editor-list-format-persistence.md), [legacy-текст](../test-cases/editor-legacy-text-persistence.md) |
| Шрифты и начертания | [Общая продуктовая база](../test-basis/product-test-basis.md) | [Семейства и кисть](../test-cases/editor-font-variants.md), [пользовательские шрифты](../test-cases/editor-custom-font-persistence.md), [размер и тени](../test-cases/editor-font-size-shadow.md) |
| Фигуры, группы, смарт-объекты и история | [Булевы операции](../test-basis/editor-boolean-operations.md), [массовое редактирование](../test-basis/editor-bulk-shape-editing.md) | [Операции с изображениями](../test-cases/editor-boolean-image-operations.md), [разъединение смарт-объектов](../test-cases/editor-smart-object-separation.md), [история SVG](../test-cases/editor-svg-color-history.md), [связи внутри смарт-блока](../test-cases/editor-smart-block-connection-controls.md) |
| Библиотека: файлы, папки и коллизии | [Общая база и правила хранения](../test-basis/product-test-basis.md), [модель offline media](../models/state-machines/catalog.md) | [Файлы и коллизии папок](../test-cases/editor-library-files-and-folder-collisions.md), [ошибки загрузки](../test-cases/editor-image-upload-error-modal.md) |
| Шаблоны, макеты и изображения | [Добавление макета](../test-basis/editor-template-layout-add.md), [контракт смены макета](../test-cases/editor-layout-change.md#принятый-контракт-и-границы), [выбор макета пустой презентации](../test-cases/dashboard-template-presentation-creation.md#выбор-макета-пустой-презентации) | [Пустой слайд, загрузка и повторное открытие](../test-cases/editor-empty-slide-layout-picker.md), [адаптация, отмена, восстановление и история](../test-cases/editor-layout-change.md), [перенос текста и изображений](../test-cases/editor-layout-content-transfer.md), [режим вставки изображения](../test-cases/editor-template-image-fit-persistence.md), [быстрые режимы](../test-cases/editor-template-quick-modes.md) |
| Стили, палитры и фон | [Настройки стиля](../test-basis/editor-style-settings.md) | [Выборочное применение](../test-cases/editor-selective-style-settings.md), [глобальные настройки](../test-cases/editor-global-style-settings-order.md), [фон слайда](../test-cases/editor-slide-background.md), [замена фона через медиа-пикер](../test-cases/editor-slide-background-media-picker.md), [палитра](../test-cases/editor-palette-color-addition.md) |
| Панель инструментов: быстрые меню и тултипы | [Принятый контракт позиционирования](../test-cases/editor-quick-menu-anchors-and-tooltips.md) | [Меню под кнопкой, край viewport, скролл, стиль тултипа, локализация](../test-cases/editor-quick-menu-anchors-and-tooltips.md#принятый-контракт-и-общие-данные) |
| Быстрое меню: кнопка «Группировка» | [Принятый контракт вёрстки](../test-cases/editor-quick-menu-grouping-layout.md) | [Размер, иконка, зазоры, темы, tooltip, фокус](../test-cases/editor-quick-menu-grouping-layout.md#принятый-контракт-и-общие-данные) |
| Быстрое меню: тип выделения, цвет и общие действия | [Принятый функциональный контракт](../test-cases/editor-selection-color-visibility.md#принятый-контракт-и-происхождение) | [Типы объектов, цвет с клавиатуры, история, выравнивание и фон](../test-cases/editor-selection-color-visibility.md) |
| Показ диаграмм | [Контракт показа](../test-basis/editor-chart-slide-show.md) | [Копирование, Morph, Undo и смешанные слайды](../test-cases/editor-chart-slide-show.md) |
| Таблицы и диаграммы | [Конверсия диаграмм и оси](../test-basis/editor-chart-conversion-axes.md) | [Стиль диаграмм](../test-cases/editor-chart-style-settings.md), [интерфейс диаграмм](../test-cases/editor-chart-29062-visual-conformance.md), [регистр таблиц](../test-cases/editor-table-uppercase-style.md) |
| Размеры слайдов, нумерация, сохранение и ошибки | [Продуктовая база](../test-basis/product-test-basis.md), [модели сохранения и ErrorModal](../models/state-machines/catalog.md) | [Кейсы EDIT и атомарные сценарии](../test-cases/test-cases-and-data.md); [открытые пробелы](../gaps/automation-reconciliation-plan.md) |
| Импорт, экспорт, preview и публичный просмотр | [Продуктовая база](../test-basis/product-test-basis.md), [модель PPTX job](../models/state-machines/catalog.md) | [PPTX: текст, списки и внутренние поля](../test-cases/pptx-native-text-list-transfer.md), [встраивание шрифтов и предупреждение об ограничениях](../test-cases/editor-pptx-export-embed-fonts.md), [целостность медиа при экспорте](../test-cases/editor-pptx-export-media-integrity.md), [открытые GAP медиа-экспорта](../gaps/editor-pptx-export-media-open-gaps.md), [preview/link read-only](../test-cases/editor-preview-link-readonly.md) |

## Покрытие, источники и ограничения

- [Источники требований](../traceability/requirement-provenance.md): provenance и применимость.
- [Версии требований и решений](../knowledge/README.md): current, superseded и historical знания.
- [Функциональный чек-лист](../checklists/functional-checklist.md) и [матрица покрытия](../traceability/coverage-matrix.md): переход от функции к проверкам.
- [Подтверждённые дефекты](../bug-reproductions/README.md): воспроизведение и состояние ретеста.
- [Пробелы покрытия](../gaps/coverage-gaps.md), [тестопригодность](../gaps/testability-gaps.md) и [план автоматизации](../gaps/automation-reconciliation-plan.md): что ещё не доказано.

Целевая страница может содержать принятый узкий объём и отдельные кандидаты,
non-current сценарии или FAIL одновременно. Проверяйте её source, last_verified,
acceptance_gate и ограничения; не переносите результат одного теста на всю область.
Новый статус карточки задачи не заменяет фактический результат проверки.

## Как дополнять после приёмки

1. Найти существующую страницу области; новую создавать только при отсутствии подходящей.
2. Дополнить принятым поведением и границами, указать источник/версию требований,
   проверенную версию приложения, среду и основание приёмки.
3. Связать сценарии, данные, автотесты, traceability, дефекты и оставшиеся gaps.
4. Обновить соответствующую строку каталога и проверить ссылки. При новой области добавить строку.
5. При изменении внешних требований отметить зависимые утверждения needs-refresh,
   затем сверить их. Подробности публикации — [правила QA-вики](how-to-read-qa-docs.md#источники-qa-вики-и-обновление).

Отчёты отдельных запусков, raw evidence и активные acceptance-кандидаты не
заменяют страницу функциональности. Git хранит историю изменений документации.

Самостоятельно установленные source-контракты и открытая работа QA: [разбор функциональности](../test-basis/implemented-functional-contracts.md). Это не новый product/runtime PASS.

Проверка полноты требований: [покрытие всей QA-вики](../gaps/wiki-requirement-coverage.md) — реестр требований, продуктовые страницы, переходы и отдельные пробелы трассировки/автоматизации.

[Сверка44 требований](../gaps/requirements-without-scenarios-reconciliation.md) — восстановленные связи, достаточность assertions и точный остаток automation/oracle/testability.

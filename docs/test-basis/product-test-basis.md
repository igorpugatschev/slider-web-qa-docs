# Продуктовая тестовая база Slider AI

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Test Basis Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: accepted source/runtime/test evidence and product decisions
last_verified: 2026-07-24
acceptance_gate: user-approved task-level acceptance and known-issue decision, 2026-07-24
socraticode_baseline: "slider-qa-docs main@4212eed pre-change index green, 266 chunks; post-change QA DOCS CHECK PASS"
test_surface: продуктовые области и проверяемые контракты
manual_gap: group-gradient и template flows требуют постоянной UI automation; offline media ожидает product retest
```

Эта тестовая база описывает, какие области Slider AI должны быть покрыты
тестированием. Детальные связи находятся в
`../traceability/coverage-matrix.md`.

| Область | Что проверяем | Основной риск |
| --- | --- | --- |
| Auth/session | login, refresh, token verify, logout, OAuth, registration/recovery | P0 доступ и безопасность |
| User profile | profile read/update, avatar, account deletion | P0/P1 пользовательские данные |
| Dashboard | lists, pagination, create/rename/duplicate/delete/restore/preview/support | P1 критические рабочие сценарии |
| Templates | public/personal templates, rename/delete/team actions | P1/P2 контент и shared data |
| PPTX conversion | upload/status/confirm-read, invalid/large files, artifact structure | P1/P2 импорт презентаций |
| Export | PPTX/PDF/PNG и PDF settings; старые async status/download/cancel требуют решения [аналитика](../gaps/analyst-questions.md) | P0/P1 выпуск артефакта |
| Sharing/slides/team | collaboration, slide operations, team membership | P1 совместная работа |
| Payments | price, pay-link, promocode, subscription, callbacks | P0 деньги и лицензии |
| AI | dashboard/editor AI transport, prompt traceability, future quality layer | P0/P1 генерация и стоимость |
| Notifications/roles/fonts/history/library/admin/utils | supporting APIs | P1/P2 стабильность кабинета |
| Security | XSS, SQLi, IDOR, JWT, headers, CSRF, rate-limit | P0/P1 безопасность |
| Landing/Dashboard UI | public/auth/dashboard flows and responsive smoke | P1 входные пользовательские пути |
| Editor | canvas, text/media/shape/table/chart/3D, save/export, resilience, принятые editor features | P0/P1 ключевой продукт |
| Web Search | health/ask/responses and auth boundary | P1 external provider/cost/security |

## Текстовые блоки Редактора

Профиль `text-blocks` проверяет принятое поведение текстовых блоков на
`stage`. Его текущие product nodes остаются в lifecycle layer `stage_delta` до
отдельного release и promotion gate.

| Requirement ID | Требование | Критерий приёмки |
| --- | --- | --- |
| `REQ-EDITOR-TEXT-UNDO-HEADER-001` | Изменение текста можно отменить кнопкой Undo в шапке Редактора. | После выхода из режима редактирования Undo восстанавливает предыдущее содержимое, Redo возвращает изменение. |
| `REQ-EDITOR-TEXT-UNDO-KEYBOARD-001` | Изменение текста можно отменить стандартной клавиатурной командой. | После выхода из режима редактирования `Cmd/Ctrl+Z` восстанавливает предыдущее содержимое, повтор действия не повреждает блок. |
| `REQ-EDITOR-TEXT-EDIT-PERSISTENCE-001` | Текст сохраняется при завершении редактирования. | После клика вне блока и повторного входа в edit-mode введённое содержимое не теряется. |
| `REQ-EDITOR-TEXT-RELOAD-PERSISTENCE-001` | Сохранённый текст переживает перезагрузку Редактора. | После reload блок содержит введённое значение и остаётся редактируемым. |

Принятая реализация текстовых блоков дополнительно подтверждает создание и
редактирование `title/main/list_bullet/list_number`, list keyboard-flow,
inline-форматирование выделенного диапазона, ссылки, Undo/Redo, persistence и
legacy migration. Пустые маркированные и нумерованные блоки после потери
фокуса остаются как placeholders для последующего ввода — это ожидаемое
поведение. Форматирование по образцу между выделенными участками текста
применяет визуальные стили и сохраняется после reload.

Визуальный контракт форматной кисти автоматизирован для 14 точных состояний
Figma: 6 состояний фигур и 8 состояний текста в светлой и тёмной темах.
Проверяются идентичность исходных Figma-узлов и их SHA-256, состояния
default/active/applied, геометрия компонента, cursor asset и контраст.
Отсутствие клавиатурного фокуса у элемента `DIV role=menuitem` остаётся
известным неблокирующим accessibility-gap.

Перенос hyperlink вместе со стилями хранится как известный regression gap:
требования разных задач противоречат друг другу, поэтому единый oracle должен
быть утверждён тимлидом и аналитиком. Этот gap не блокировал приёмку
доработки текстовых блоков.

### Изменение ширины повёрнутого текста

При первом выделении текстовый блок остаётся на месте. При изменении ширины
левой или правой боковой ручкой противоположный опорный угол остаётся на месте
относительно слайда. Отпускание ручки завершает изменение. После сохранения
и повторного открытия ширина и угол поворота сохраняются.

Проверены обе ручки при 0°, 90°, 180°, 270°, 37° и 322°, автоизменение
размера при редактировании текста, минимальная ширина, повторные изменения,
Undo/Redo и сохранение нового и существующего блока. Смежные проверки
охватили фигуры, группы, умный повтор, привязку и выравнивание.

19 ноября 2026 года пользователь принял [задачу 29000](https://tracker.example.internal/workgroups/group/16/tasks/task/view/29000/)
после регресса на stage в olddev (frontend `38cb6ebf1`, backend `01974fa8`).
В Chrome и Яндекс Браузере прошли по 24 проверки в headless. Потерю фокуса
проверили событием `blur`. Системное переключение окон отдельно не проверяли.

- [12 проверенных сценариев и ссылки на автотесты](../test-cases/editor-rotated-text-resize.md#проверенные-сценарии).
- [Связь с покрытием stage](../traceability/coverage-matrix.md#изменение-ширины-повёрнутого-текста).

## Режим изображения в шаблоне и AI-генерация

Решение о приёмке: 2026-09-21, ручная проверка доступных сценариев подтверждена
пользователем; базис stage Editor — `11f65db00a6da280b22c9862a0a34116d38a1341`.
Критерии ниже относятся к доступным шаблонам. Для реальных шаблонов старого
формата нет воспроизводимого тестового экземпляра; отсутствие такого экземпляра
само по себе не доказывает корректность миграции всех прежних данных.

| Requirement ID | Текущий критерий | Граница доказательства |
| --- | --- | --- |
| `REQ-EDITOR-TEMPLATE-IMAGE-FIT-001` | Выбранный режим изображения сохраняется в шаблоне и отображается после повторного открытия. Для старого значения до 16.07.2026 ожидается «Обычная вставка», для более позднего — «Вмещение». | Миграционная развилка проверена на одноразовых синтетических шаблонах; реального старого шаблона для ручного прогона нет. |
| `REQ-EDITOR-TEMPLATE-IMAGE-GENERATION-001` | При AI-генерации вставленное изображение следует режиму, установленному в доступном шаблоне. | Ручная приёмка доступных сценариев сообщена пользователем; сохранённая презентация 13594 подтвердила `contain`. Сквозной прогон для старого `cover` не выполнен. |

Изменение промптов для разнообразия изображений карточек из Bitrix 28566
принято тимлидом после merge в `dev`, согласно сообщению пользователя.
На проверенном `stage` оно было откатано по архитектурному решению. Поэтому
это решение хранится как история изменения, а не как подтверждённый текущий
контракт `stage`.

## Правило актуализации

Новая область или изменение поведения попадает сюда только после принятой
задачи, подтверждённого source/runtime evidence или явного product decision.
Видео, старые PDF и исторические diagrams могут быть discovery evidence, но не
становятся текущим oracle без freshness check.
## Контракты, сохранённые пилотным QA knowledge migration

Machine-readable current и historical версии находятся в
`../knowledge/requirements.json`.

| Область | Требования | Статус |
| --- | --- | --- |
| Групповой resize линий | REQ-EDITOR-GROUP-RESIZE-LINES-001 | current v2: PowerPoint; непропорциональный resize допускает изменение угла |
| Размеры и пропорции слайда | REQ-EDITOR-SLIDE-SIZE-001..009 | current; PowerPoint-подобный oracle |
| Групповые градиенты | REQ-EDITOR-GROUP-GRADIENT-READONLY-001 | current; открытие меню не меняет индивидуальные градиенты |
| ErrorModal и переход в поддержку | REQ-EDITOR-ERROR-LAYER-001..007 | current; прежний support bug исправлен, locator drift не меняет product oracle |
| Создание и сохранение шаблонов | REQ-TEMPLATE-CREATION-FLOW-001 | current; new-template и save-as-template приняты |
| Offline media persistence | REQ-EDITOR-OFFLINE-MEDIA-001 | current expected behavior; подтверждённый known issue ожидает исправления и ретеста |
| Library name и соседние offline-контракты | REQ-EDITOR-LIBRARY-NAME-LIMIT-001..002, REQ-EDITOR-OFFLINE-MEDIA-002, REQ-EDITOR-MEDIA-FILENAME-001, REQ-EDITOR-OFFLINE-REQUESTS-001 | Product-рекомендации приняты 2026-08-13: folder limit — current; file/media/offline contracts атомизированы; request-count merged в reconnect lifecycle. Implementation PASS не выдан |

## Отправка презентаций и шаблонов в команду

Если личную презентацию или шаблон успешно отправили в команду, карточка
появляется при первом переходе в соответствующий командный список. Это верно и
когда пользователь открывал командный список до отправки. Ручное обновление
страницы для этого перехода не требуется. При отказе отправки карточка остаётся
в личном списке, в командном её нет, пользователь видит сообщение об ошибке.

Источник — карточка Bitrix 29284 и приёмка на stage Дашборда `93be2160`.
[Проверенные сценарии и границы приёмки](../test-cases/dashboard-team-send-visibility.md).

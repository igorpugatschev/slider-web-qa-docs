# Рабочий реестр QA: функциональные контракты и расследования

```yaml
freshness_status: current
freshness_provenance: read-only API внешней Яндекс Вики, карточки и полные чаты Bitrix; без product runtime
owner_role: QA/SDET — пользователь и агент-исполнитель
reviewer_role: QA/SDET — пользователь
review_due: 2026-12-03
source: 35 доступных страниц дерева Слайдер Презентации и 11 связанных задач; версии ниже
last_verified: 2026-11-19
acceptance_gate: source-ответы установлены по поручению пользователя; AS_IMPLEMENTED не подменяет явную норму, runtime и product acceptance
manual_gap: source-разбор16 групп завершён;55 исходных условий сохранены, автоматизация и runtime остаются открытыми
```

## Кто отвечает на рабочие вопросы

Пользователь — единственный QA; агент сам исследует Вики, ТЗ и чаты похожих
задач, затем исходники. Реестр не передаётся аналитику по умолчанию.
[Результаты реверс-инженеринга всех 16 групп](../test-basis/implemented-functional-contracts.md)
содержат установленные контракты, source-кандидаты дефектов и конкретный automation/runtime backlog. Исторические RQ IDs
и формулировки ниже сохранены как трассировка исходной неопределённости.
OPEN относится к оставшимся частным исходам/проверкам, а не ожиданию внешнего ответа.

## Внутренний план самостоятельного исследования QA

**16 объединённых вопросов по 10 функциональным областям вместо 55 повторяющихся
обращений.** По каждому пункту добавлен source-разбор; исходные условия не закрываются автоматически. Приоритет — самый высокий среди связанных кейсов;
сначала P0, затем P1/P2. Ссылки кейсов ведут к исходным вопросам с полными
условиями и provenance. Это структура самостоятельного QA-разбора, а не сокращение test scope.

Исполнитель QA самостоятельно устанавливает функцию/вход и фиксирует
согласованное решение: expected/error, данные/роли/тарифы, источник и версию,
автора/дату применимости. Для API нужен согласованный backend contract. Ответ
не распространяется автоматически на разные исходы: если закрыта только часть
строки, оставшиеся исходные вопросы остаются OPEN. Снятие вопроса не закрывает
пробел автоматизации. Сообщения аналитику не отправлялись.

| ID / функциональность | Приоритет | Что устанавливает исполнитель QA | Все связанные кейсы / исходные вопросы | Источники |
| --- | --- | --- | --- | --- |
| <a id="aq-export-01"></a>**AQ-EXPORT-01 — Экспорт** | P0 | Как пользователь получает PPTX/PDF/PNG: прямой файл, ссылка, архив или print/save? Согласуйте конфликт 27662/27904, выдачу отдельного слайда/всей презентации, формат артефакта и тарифные ограничения Free/Business, включая офлайн. | [TC-EDIT-016](#rq-oracle-002), [TC-EXP-001](#rq-oracle-012), [TC-EXP-002](#rq-oracle-013), [TC-EXP-005](#rq-oracle-015), [TC-EXP-003](#rq-oracle-033) | W-SIZE, W-REL17; 27662, 27904, 26304, 26316, 26320, 27832 [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-export-01) |
| <a id="aq-export-02"></a>**AQ-EXPORT-02 — Экспорт** | P0 | Нужен ли отдельный async export job? Если да, определите запуск, ID, состояния/переходы, progress, polling/таймауты, ошибки, повтор и отмену с судьбой артефакта; если нет — явно замените status/cancel-сценарии пользовательским контрактом. | [TC-EXP-004](#rq-oracle-014), [TC-EXP-011](#rq-oracle-036), [TC-EXP-006](#rq-oracle-051) | W-SIZE, W-REL17; задачи экспорта [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-export-02) |
| <a id="aq-export-03"></a>**AQ-EXPORT-03 — Экспорт** | P0 | Как экспорт отказывает без авторизации, для чужой/отсутствующей презентации, неподдерживаемого формата и презентации без слайдов? Для каждого случая выберите один исход с точным ответом и запретом нежелательного артефакта/мутации; валидный пустой экспорт подтвердите отдельно. | [TC-EXP-009](#rq-oracle-016), [TC-EXP-007](#rq-oracle-034), [TC-EXP-008](#rq-oracle-035), [TC-EXP-010](#rq-oracle-052) | W-SIZE, W-REL17; задачи экспорта [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-export-03) |
| <a id="aq-sharing-01"></a>**AQ-SHARING-01 — Общий доступ** | P0 | Предусмотрены ли view/edit ссылки именно на презентации? Определите создание, аудиторию/авторизацию, планы, срок/пароль, видимый контент и права, отзыв/активную сессию, корзину/restore и точные ошибки. Черновой sharing шаблона не считать ответом. | [TC-SHR-001](#rq-oracle-017), [TC-SHR-008](#rq-oracle-018), [TC-SHR-011](#rq-oracle-019), [TC-SHR-002](#rq-oracle-037), [TC-SHR-003](#rq-oracle-038), [TC-SHR-009](#rq-oracle-042), [TC-SHR-010](#rq-oracle-054) | W-SHARE — другой объект, «В работе»/«???» [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-sharing-01) |
| <a id="aq-sharing-02"></a>**AQ-SHARING-02 — Общий доступ** | P1 | Есть ли соавторы презентации по email? Согласуйте регистрацию получателей, роли и список/пагинацию, ошибки invalid/неизвестного адреса, критерий успешного приглашения, смену прав и её применение в активной сессии; права исходного шаблона не переносить. | [TC-SHR-004](#rq-oracle-039), [TC-SHR-005](#rq-oracle-040), [TC-SHR-006](#rq-oracle-041), [TC-SHR-007](#rq-oracle-053) | W-SHARE, пункты 7/9/13–16 не согласованы [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-sharing-02) |
| <a id="aq-slides-01"></a>**AQ-SLIDES-01 — Слайды** | P0 | Каков поддерживаемый контракт операций со слайдами: UI/save или публичный CRUD? Определите «+»/пустой слайд/макет, elements schema, чтение, вставку/индексацию, удаление последнего, копируемый контент/ID, перемещение/order, наследование фона/размера и точный лимит N с поведением N+1. | [TC-EDIT-011](#rq-oracle-001), [TC-SLD-001](#rq-oracle-020), [TC-SLD-004](#rq-oracle-021), [TC-SLD-007](#rq-oracle-022), [TC-SLD-002](#rq-oracle-043), [TC-SLD-003](#rq-oracle-044), [TC-SLD-005](#rq-oracle-045), [TC-SLD-006](#rq-oracle-046), [TC-SLD-011](#rq-oracle-055) | W-NUM, W-KEY; REST CRUD/лимит не подтверждены [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-slides-01) |
| <a id="aq-slides-02"></a>**AQ-SLIDES-02 — Слайды** | P0 | Как создание/удаление слайда отказывает без токена, для отсутствующей/чужой презентации или несовпадающих presentation/slide ID? Укажите supported вход, точные ошибки и неизменность обеих презентаций/отсутствие orphan slide на двух изолированных аккаунтах. | [TC-SLD-008](#rq-oracle-023), [TC-SLD-010](#rq-oracle-024), [TC-SLD-009](#rq-oracle-047) | W-NUM, W-KEY; auth/ownership schema не задана [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-slides-02) |
| <a id="aq-duplicate-01"></a>**AQ-DUPLICATE-01 — Копия презентации** | P0 | Как нормативно дублируется презентация: вход, request/response и новый ID, имя/default/переименование, копируемая структура и допустимые различия ID? Определите отсутствие токена, missing/чужой source и корзину: один исход для каждого случая, без подмены presentation/copy. | [TC-DASH-019](#rq-oracle-011), [TC-DASH-015](#rq-oracle-030), [TC-DASH-017](#rq-oracle-031), [TC-DASH-020](#rq-oracle-032), [TC-DASH-016](#rq-oracle-049), [TC-DASH-018](#rq-oracle-050) | W-NUM о слайдах; источник duplicate API не установлен [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-duplicate-01) |
| <a id="aq-analytics-01"></a>**AQ-ANALYTICS-01 — Аналитика** | P1 | Есть ли пользовательская аналитика презентации/слайда в UI/API? Определите планы/роли, вход/schema, метрики/события, периоды 7/30/90 дней, timezone/границы и retention, пустые данные, auth/missing/ownership отказы и fixture с ожидаемым агрегатом. | [TC-DASHUI-015](#rq-oracle-006), [TC-ANLYT-001](#rq-oracle-025), [TC-ANLYT-002](#rq-oracle-026), [TC-ANLYT-004](#rq-oracle-027), [TC-ANLYT-005](#rq-oracle-028), [TC-ANLYT-006](#rq-oracle-029), [TC-ANLYT-003](#rq-oracle-048) | W-ADMIN — административная область; точная задача не установлена [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-analytics-01) |
| <a id="aq-ai-01"></a>**AQ-AI-01 — ИИ и поиск** | P1 | Какой контракт загрузки файлов GigaChat согласован: v1 или v2? Нужны method/multipart field, MIME/лимиты, точные коды/schema/ID, read-back и удаление файла; версия берётся из нормы, не из route. | [TC-AI-003](#rq-oracle-004) | W-REL18 не описывает upload; TASK_NOT_LINKED [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-ai-01) |
| <a id="aq-ai-02"></a>**AQ-AI-02 — ИИ и поиск** | P1 | Как устроен Web Search start → poll → terminal/error: POST ask с run_id или другой вход? Зафиксируйте schema/корреляцию, timeout/stop и источник контракта; задача о поле генерации не подтверждает polling API. | [TC-AI-010](#rq-oracle-005) | W-REL18; 26722 — поле генерации и ошибка [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-ai-02) |
| <a id="aq-ai-03"></a>**AQ-AI-03 — ИИ и поиск** | P2 | Как измерять разнообразие корпоративных макетов: версия prompt/template, обычный/дословный режим, одинаковость по ID/структуре/виду, предел повторов и запрет диаграмм на всех слайдах? Уточните область запроса и действие требования при смене провайдера. | [TC-DASH-WIZ-002](#rq-oracle-008) | 28728: описание, 1038762, 1038986, 1039072 [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-ai-03) |
| <a id="aq-pricing-01"></a>**AQ-PRICING-01 — Тарифы** | P0 | Какие число/названия планов и периоды оплаты действуют на /plans? Предоставьте датированную матрицу цен, валюты/налогов/округления и правило переключения периода; текст отмены подписки не источник тарифов. | [TC-LAND-004](#rq-oracle-003) | W-REL18; 26688 о тексте отмены, не ценах [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-pricing-01) |
| <a id="aq-payment-01"></a>**AQ-PAYMENT-01 — Платежи** | P1 | Как обрабатывается подписанный failed/canceled IPN Tinkoff и неверная подпись: точные status/body для каждого случая и неизменяемые поля лицензии/подписки/платежа? Нужны согласованные sandbox payload/read-back, без допуска «200/4xx». | [TC-PAY-004](#rq-oracle-007) | IPN contract не найден; 26688 не источник webhook [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-payment-01) |
| <a id="aq-notification-01"></a>**AQ-NOTIFICATION-01 — Уведомления** | P2 | Как помечать уведомление прочитанным: POST или PUT, body/response, missing/чужой ID, повтор/идемпотентность и read-back seen=true? Нужна собственная unread fixture; предупреждение браузера не источник этого API. | [TC-NOTIF-002](#rq-oracle-009) | 26690 исключена: предупреждение о браузере [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-notification-01) |
| <a id="aq-team-01"></a>**AQ-TEAM-01 — Команда** | P2 | Как удалить участника: DELETE с ID в пути либо body/params, чей ID и роль инициатора? Определите точный отказ missing-member и неизменность team inventory; восстановление пользователя при приглашении — другой контракт. | [TC-TEAM-007](#rq-oracle-010) | W-REL18; TASK_NOT_LINKED для удаления участника [Разбор QA](../test-basis/implemented-functional-contracts.md#aq-team-01) |

[Версии страниц и SHA-256](#версии-ключевых-внешних-источников) и
[контекст 11 задач](#проверенный-контекст-задач) сохранены ниже; W-* — ключи
этого реестра, а не новые требования. Для каждой старой строки сохранена
обратная ссылка на объединённый вопрос. Сначала согласовать поддерживаемый
вход функции, затем уточнить его форматы/состояния/ошибки; отсутствие старого
API не отменяет пользовательскую функцию и не разрешает удалить её кейсы.

## Объём и границы

Сверены **10 ORACLE_GAP + 45 LEGACY_ORACLE_GAP: 55/55**. Все 55 имеют
адресный вопрос ниже; это не 55 продуктовых дефектов. По PDF подтверждена
платность и позднее offline-уточнение, но остаётся способ выдачи файла.
Legacy API не восстановлены, TC не исключены. [План автоматизации](automation-reconciliation-plan.md)
сохраняет 174 открытые записи: уточнение oracle не создаёт автотест.

Прочитан корень `homepage/slajjder-prezentacii` и descendants всех уровней;
пагинация завершена, next_cursor отсутствует. **35 доступных страниц** — граница
прав текущего аккаунта и поддерева, не всей организации. Прочитаны content и
last_revision_id. Пустая страница/tree-макрос не доказывает отсутствия требований;
«В работе»/«???» не выдаются за согласованную норму. Изображения/вложения не
использованы как подтверждённый визуальный oracle.

Внешняя Вики приоритетна; задачи/явные решения дополняют её. Release notes
подтверждают историю работ, но не API schemas. Код/тесты — кандидаты расхождений
из предыдущего source-аудита, а не нормативный ответ. Сообщения аналитику и в
Bitrix **не отправлялись**.

## Подтверждённые поправки

1. PPTX/PDF/PNG — пользовательские форматы по W-SIZE ФТ.05 и задачам экспорта.
   Это не подтверждает async status/download/cancel API; неоговорённое упоминание
   этих входов в product-test-basis заменено ссылкой на открытые вопросы.
2. Платность экспорта подтверждена 27904/999952 (10.06.2026) и 26316/941038
   (05.02.2026). 27904/1031010 (07.09.2026) требует доступности локального
   Business-функционала офлайн, 1031172 (08.09.2026) фиксирует приёмку.
   В TC-EDIT-016 уточнены paid/Free предусловия. Проверка настроек Free не
   заменяет проверку запрета самого экспорта; вопрос выдачи файла сохранён.
3. 26690 — предупреждение о неподдерживаемом браузере при входе. Это не список
   уведомлений/seen API и не React render-crash fallback. Ошибочная общая связь
   предыдущего плана исправлена; источник TC-NOTIF-002 остаётся неустановленным.
4. W-SHARE описывает доступ к **исходному шаблону** без права его менять,
   а не view/edit collaborators презентации. Draft-пункты revoke/repeat не
   переносятся на TC-SHR. W-KEY относит Ctrl+M к отсутствующим командам других
   редакторов: это не доказательство blank-action через «+».

## Версии ключевых внешних источников

| Ключ | Страница | revision | Применимость |
| --- | --- | --- | --- |
| W-SIZE | [Размер слайда](https://wiki.example.internal/homepage/slajjder-prezentacii/razmer-slajjda/) | 73820000 | ФТ.05: PPTX/PDF/PNG сохраняют размер; не job API. |
| W-KEY | [Быстрые клавиши](https://wiki.example.internal/homepage/slajjder-prezentacii/bystrye-klavishi/) | 77156512 | В работе, «Согласовано» не отмечено; Ctrl+D/Ctrl+M — в разделе отсутствующих команд. |
| W-SHARE | [Возможность поделиться шаблоном с другими пользователями](https://wiki.example.internal/homepage/slajjder-prezentacii/vozmozhnost-podelitsja-shablonom-s-drugimi-polzova/) | 77242257 | В работе; шаблон/email; «???» в 7/9/13–16. |
| W-NUM | [Нумерация](https://wiki.example.internal/homepage/slajjder-prezentacii/brending/avtomaticheskaja-numeracija/) | 75671163 | Выпущено; пересчёт номеров при add/delete/move/duplicate, не REST schema. |
| W-ADMIN | [Кабинет администратора](https://wiki.example.internal/homepage/slajjder-prezentacii/adminka/) | 69991735 | Административные логи/счётчики, не analytics презентации. |
| W-REL17 | [v.1.17.0](https://wiki.example.internal/homepage/slajjder-prezentacii/release/ff0982df2498/) | 69896278 | Release-ссылки на 26304/26316/26320; не async API. |
| W-REL18 | [v1.18.1](https://wiki.example.internal/homepage/slajjder-prezentacii/release/v1.18.1/) | 70491144 | История AI/команды/26688; не upload/polling/IPN contract. |

Идентичность прочитанного content без сырых копий требований:

| Ключ | SHA-256 |
| --- | --- |
| W-SIZE | `c02de6d9343bdb9f711a57375588d65e19b1b94af353332db30b98214252927e` |
| W-KEY | `6a5c895af114dd8a43993c6154f38e43fb07a359d31812cb280b322b0f2ed719` |
| W-SHARE | `1568e3d0304571c686022498cdc896b4de47199319de3603f884ee56aa022317` |
| W-NUM | `bf150ef49bacda9506de22e74dd755ab6285700dde2b224a4d1ac93f7ae8ad84` |
| W-ADMIN | `f5a259773fd0c4dc245a87d3f12d4debb1c641b7967cd3efeae43487000c7e4a` |
| W-REL17 | `b9fa755f1ddd810f71720fac638acda8ff673090f68dff07cea079f72cf06f2e` |
| W-REL18 | `85c4e021ba93a59c66fbd93e69d8fb4fa7fb6c2860d7ac1595f2bd297b1dfe59` |

### Инвентарь доступного дерева

Все версии прочитаны, в том числе пустые родительские страницы. «Не найдено»
означает отсутствие в этом доступном дереве; агент продолжает искать другую
страницу/задачу и её версию.

| ID | Страница | revision | Content, символы |
| --- | --- | --- | ---: |
| 48566972 | [Слайдер Презентации](https://wiki.example.internal/homepage/slajjder-prezentacii/) | 70490883 | 11 |
| 49143485 | [Release](https://wiki.example.internal/homepage/slajjder-prezentacii/release/) | 70490914 | 11 |
| 49143488 | [v.1.17.0](https://wiki.example.internal/homepage/slajjder-prezentacii/release/ff0982df2498/) | 69896278 | 718 |
| 49144853 | [Регламент технической поддержки](https://wiki.example.internal/homepage/slajjder-prezentacii/reglament-texnicheskojj-podderzhki/) | 68461229 | 0 |
| 49183847 | [v1.16.0](https://wiki.example.internal/homepage/slajjder-prezentacii/release/v1.16.0/) | 70491005 | 14230 |
| 49202980 | [Текстовые блоки](https://wiki.example.internal/homepage/slajjder-prezentacii/87bcd77a9897/) | 68886192 | 0 |
| 49202982 | [Списки](https://wiki.example.internal/homepage/slajjder-prezentacii/87bcd77a9897/markirovannye-spiski/) | 72417617 | 9296 |
| 49220575 | [Фигуры](https://wiki.example.internal/homepage/slajjder-prezentacii/figury/) | 68930171 | 0 |
| 49220576 | [Редактирование векторов](https://wiki.example.internal/homepage/slajjder-prezentacii/figury/redaktirovanie-vektornyx-figur/) | 69992121 | 4762 |
| 49319018 | [Работа с изображениями](https://wiki.example.internal/homepage/slajjder-prezentacii/rabota-s-izobrazhenijami/) | 69365450 | 0 |
| 49319020 | [Обрезка](https://wiki.example.internal/homepage/slajjder-prezentacii/rabota-s-izobrazhenijami/obrezka/) | 73083014 | 4225 |
| 49402718 | [Кабинет администратора](https://wiki.example.internal/homepage/slajjder-prezentacii/adminka/) | 69991735 | 4958 |
| 49418459 | [Расширенные логические операций](https://wiki.example.internal/homepage/slajjder-prezentacii/figury/rasshirennye-logicheskie-operacijj-nad-figurami/) | 75092739 | 11725 |
| 49430714 | [Сетка](https://wiki.example.internal/homepage/slajjder-prezentacii/setka/) | 75671448 | 4785 |
| 49430723 | [Нумерация](https://wiki.example.internal/homepage/slajjder-prezentacii/brending/avtomaticheskaja-numeracija/) | 75671163 | 11059 |
| 49478689 | [v1.18.1](https://wiki.example.internal/homepage/slajjder-prezentacii/release/v1.18.1/) | 70491144 | 31666 |
| 49509297 | [Форматирование по образцу](https://wiki.example.internal/homepage/slajjder-prezentacii/formatirovanie-po-obrazcu/) | 75436440 | 6921 |
| 49517012 | [Отступы](https://wiki.example.internal/homepage/slajjder-prezentacii/87bcd77a9897/otstupy/) | 76134933 | 6480 |
| 49525263 | [Таблицы](https://wiki.example.internal/homepage/slajjder-prezentacii/tablicy/) | 70912672 | 4588 |
| 49688921 | [Слои](https://wiki.example.internal/homepage/slajjder-prezentacii/sloi/) | 75154104 | 9451 |
| 49692598 | [Ссылки](https://wiki.example.internal/homepage/slajjder-prezentacii/87bcd77a9897/ssylki/) | 75877300 | 5298 |
| 49779007 | [Быстрые клавиши](https://wiki.example.internal/homepage/slajjder-prezentacii/bystrye-klavishi/) | 77156512 | 2237 |
| 49832802 | [Новая страница](https://wiki.example.internal/homepage/slajjder-prezentacii/87bcd77a9897/markirovannye-spiski/f77c27f62cfa/) | 72519699 | 0 |
| 49884444 | [Размер слайда](https://wiki.example.internal/homepage/slajjder-prezentacii/razmer-slajjda/) | 73820000 | 8565 |
| 49900942 | [Брендинг](https://wiki.example.internal/homepage/slajjder-prezentacii/brending/) | 75152665 | 11 |
| 49902856 | [Логотип](https://wiki.example.internal/homepage/slajjder-prezentacii/brending/logotip/) | 72880998 | 0 |
| 50011631 | [Смарт-объекты](https://wiki.example.internal/homepage/slajjder-prezentacii/smart-obekty/) | 75500181 | 2981 |
| 50188184 | [Правила валидации пользовательского ввода](https://wiki.example.internal/homepage/slajjder-prezentacii/obshhie-trebovanija/pravila-validacii-polzovatelskogo-vvoda/) | 76138377 | 4448 |
| 50188193 | [Общие требования](https://wiki.example.internal/homepage/slajjder-prezentacii/obshhie-trebovanija/) | 74572916 | 20 |
| 50201477 | [Преобразование регистра текста](https://wiki.example.internal/homepage/slajjder-prezentacii/87bcd77a9897/preobrazovanie-registra-teksta/) | 76130368 | 6203 |
| 50385634 | [Требования к поведению быстрого меню](https://wiki.example.internal/homepage/slajjder-prezentacii/obshhie-trebovanija/trebovanija-k-povedeniju-bystrogo-menju/) | 75960360 | 2683 |
| 50436091 | [Общие требования для текстовых блоков](https://wiki.example.internal/homepage/slajjder-prezentacii/87bcd77a9897/obshhie-trebovanija-dlja-tekstovyx-blokov/) | 76227665 | 581 |
| 50588556 | [Возможность поделиться шаблоном с другими пользователями](https://wiki.example.internal/homepage/slajjder-prezentacii/vozmozhnost-podelitsja-shablonom-s-drugimi-polzova/) | 77242257 | 3078 |
| 50594878 | [Массовое применение цвета/градиента к нескольким фигурам](https://wiki.example.internal/homepage/slajjder-prezentacii/figury/massovoe-primenenie-cvetagradienta-k-neskolkim-fig/) | 77365085 | 7914 |
| 50625681 | [Изменение размера элементов в группе](https://wiki.example.internal/homepage/slajjder-prezentacii/obshhie-trebovanija/izmenenie-razmera-jelementov-v-gruppe/) | 77553092 | 13131 |

### Проверенный контекст задач

Все 11 карточек status=completed, чаты прочитаны полностью 19.11.2026.
Completed/историческая приёмка не дают нового runtime PASS или согласования
технических догадок старого TC.

| Задача | Применимость | Вложения |
| --- | --- | --- |
| [27904](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27904/) | PDF; 999952 платность, 1031010 offline Business, 1031172 приёмка. | complete |
| [27662](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27662/) | UI PDF: настройки заранее, без дополнительных шагов между экспортом и файлом. Требуется reconciliation с поздней print-моделью. | incomplete_task_files |
| [26304](https://tracker.example.internal/workgroups/group/16/tasks/task/view/26304/) | Экспорт текстовых блоков/свойств; 937592 «Проверено, ошибок нет». Не async API. | complete |
| [26316](https://tracker.example.internal/workgroups/group/16/tasks/task/view/26316/) | Экспорт media; 941038 платные тарифы. Не export_id. | incomplete_task_files |
| [26320](https://tracker.example.internal/workgroups/group/16/tasks/task/view/26320/) | Экспорт таблиц/диаграмм; не status/cancel/download API. | incomplete_task_files |
| [27832](https://tracker.example.internal/workgroups/group/16/tasks/task/view/27832/) | Размеры слайда/артефактов; W-SIZE. Не job contract. | complete |
| [28728](https://tracker.example.internal/workgroups/group/16/tasks/task/view/28728/) | Примеры генерации/повторы макетов; 1038762 ограничение, 1039072 «Проверено». | incomplete_task_files |
| [26690](https://tracker.example.internal/workgroups/group/16/tasks/task/view/26690/) | Исключена как источник notification API: браузерное предупреждение. | complete |
| [26722](https://tracker.example.internal/workgroups/group/16/tasks/task/view/26722/) | Поле генерации/ошибка; недостаточно для Web Search polling. | complete |
| [26688](https://tracker.example.internal/workgroups/group/16/tasks/task/view/26688/) | Текст отмены подписки, не цены/IPN. | incomplete_task_files |
| [25258](https://tracker.example.internal/workgroups/group/16/tasks/task/view/25258/) | Типы градиентов, связанный scope PDF; не права/транспорт экспорта. | complete |

TASK_NOT_LINKED сохраняется там, где точная задача-источник не установлена:
related release-задача не назначается старому кейсу искусственно. У 27662,
26316, 26320, 28728, 26688 task files неполны; выводы привязаны к прочитанному
тексту. Google-документ промптов из 28728 не аттестован как полный oracle;
вопрос просит явно указать versioned prompt/template и режим.

## Как исполнитель QA снимает неопределённость

Владелец расследования — пользователь и агент. Техническая схема
устанавливается по вызывающему коду, handler, validators и serializer. Очередность P0 → P1 → P2.
Ответ должен включать ID вопроса/кейса, выбранное поведение и отвергнутую
альтернативу, ссылку/версию нормы, автора решения, дату/версию применимости,
планы/роли, данные, точный expected/error. Для API — method/path и
request/response schemas/status; для UI — состояние/действие/read-back.

Trigger — ближайший context-review области, **до** смены ожиданий или заявления
полноты покрытия. До доказанного ответа остаётся внутренняя QA-работа; AS_IMPLEMENTED
фиксируется отдельно от явной продуктовой нормы и проверяется тестом. После
решения обновить внешнюю Вики/QA-вики/TC, затем reuse/extend/new и
white-box → UI → автотест/verdict; сначала правка, потом смежный регресс.
Oracle closure не снимает automation gap: нужны постоянный полный тест и
разрешённое runtime evidence. Удаление legacy TC требует явного scope decision.

## Исторические неопределённости и обратная трассировка — 55 строк

| Исходный вопрос | Объединённый вопрос | Кейс | Приоритет | Сопоставление источников | Полные условия |
| --- | --- | --- | --- | --- | --- |
| <a id="rq-oracle-001"></a>RQ-ORACLE-001 | [AQ-SLIDES-01](#aq-slides-01) | [TC-EDIT-011](../test-cases/test-cases-and-data.md) | P0 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | «+» должен сразу вставлять пустой слайд или открывать выбор макета? Укажите вход для действительно пустого слайда, позицию вставки и наследуемые фон/размер. W-KEY не определяет «+», а Ctrl+M относит к отсутствующим командам других редакторов. |
| <a id="rq-oracle-002"></a>RQ-ORACLE-002 | [AQ-EXPORT-01](#aq-export-01) | [TC-EDIT-016](../test-cases/test-cases-and-data.md) | P0 | W-SIZE; 27904/999952,1031010,1031172; 26316/941038; 27662 описание; принятый PDF print flow QA-вики. | Платность подтверждена. Нормативна прямая выдача PDF без дополнительных шагов по 27662 либо системный print/save flow принятой 27904? Является ли поздняя приёмка заменой требования 27662? Укажите явное решение и UI отказа для FREE_NO_TEAM: отсутствие controls или upgrade/блокировка. Отказ настроек не доказывает запрет самого экспорта. |
| <a id="rq-oracle-003"></a>RQ-ORACLE-003 | [AQ-PRICING-01](#aq-pricing-01) | [TC-LAND-004](../test-cases/test-cases-and-data.md) | P0 | Тарифная матрица не найдена в доступном дереве. 26688 — текст отмены, не цены/планы. | Какие число/названия тарифов действуют для /plans и какие периоды доступны (месяц/полгода/год либо другие)? Дайте матрицу цена/валюта/налог/округление, дату действия и правило переключения. 26688 о тексте отмены не подтверждает Free/Pro/Business. |
| <a id="rq-oracle-004"></a>RQ-ORACLE-004 | [AQ-AI-01](#aq-ai-01) | [TC-AI-003](../test-cases/test-cases-and-data.md) | P1 | W-REL18 о смене провайдеров, не upload API. TASK_NOT_LINKED для файлов. | Какой публичный upload контракт GigaChat поддерживается: /api/v2/gigachat/files либо /api/v1/gigachat/files? Дайте method, multipart field, MIME/лимиты, точные status/schema, имя ID, read-back и удаление. Нужна версия нормы, а не выбор по route. |
| <a id="rq-oracle-005"></a>RQ-ORACLE-005 | [AQ-AI-02](#aq-ai-02) | [TC-AI-010](../test-cases/test-cases-and-data.md) | P1 | W-REL18/object params, 26722 о поле генерации и ошибке, не polling schema. | Polling Web Search выполняется POST /websearch/api/v1/ask с одним run_id или другим запросом? Дайте start/poll/terminal/error schema, корреляционный ID и timeout/stop condition. 26722 про поле ввода/ошибку не определяет polling API. |
| <a id="rq-oracle-006"></a>RQ-ORACLE-006 | [AQ-ANALYTICS-01](#aq-analytics-01) | [TC-DASHUI-015](../test-cases/test-cases-and-data.md) | P1 | W-ADMIN: другая область. Пользовательский analytics contract и точная задача не найдены в доступном контексте. | Поддерживается ли пользовательская аналитика /dashboard/presentations/{id}/analytics? Укажите планы/роли, метрики, периоды/timezone, пустое состояние и источник данных. W-ADMIN описывает другую аналитику. |
| <a id="rq-oracle-007"></a>RQ-ORACLE-007 | [AQ-PAYMENT-01](#aq-payment-01) | [TC-PAY-004](../test-cases/test-cases-and-data.md) | P1 | IPN contract не найден в доступном дереве; 26688 не источник webhook. TASK_NOT_LINKED. | Для корректно подписанного failed/canceled IPN Tinkoff какой точный status/body подтверждает получение? Отличаются ли отказ оплаты, отмена и неверная подпись? Какие поля лицензии/подписки/платежа неизменны? Дайте sandbox payload/read-back; «200/4xx» не oracle. |
| <a id="rq-oracle-008"></a>RQ-ORACLE-008 | [AQ-AI-03](#aq-ai-03) | [TC-DASH-WIZ-002](../test-cases/dashboard-wizard-document-chart.md) | P2 | 28728 описание; 1038762 ограничение провайдера, 1038986 не воспроизводится, 1039072 «Проверено». | Для какой версии шаблона и режима действует запрет семи одинаковых макетов подряд: обычная генерация, дословная или обе? Как считать одинаковость (ID/структура/визуальная композиция)? «Не все слайды — диаграммы» относится к любому запросу или примеру 28728? Сохраняется ли требование независимо от провайдера после 1038762? Укажите versioned prompt/template и измеримую замену «соответствует запросу». |
| <a id="rq-oracle-009"></a>RQ-ORACLE-009 | [AQ-NOTIFICATION-01](#aq-notification-01) | [TC-NOTIF-002](../test-cases/test-cases-and-data.md) | P2 | 26690 проверена и исключена: предупреждение браузера. Источник seen API не установлен. | Какой согласованный метод пометки seen: POST старого кейса или PUT текущего теста? Дайте body/response и точные ошибки missing/чужого ID, повтор/идемпотентность и read-back seen=true собственной unread fixture. 26690 — предупреждение браузера, не источник notification API. |
| <a id="rq-oracle-010"></a>RQ-ORACLE-010 | [AQ-TEAM-01](#aq-team-01) | [TC-TEAM-007](../test-cases/test-cases-and-data.md) | P2 | W-REL18 описывает восстановление при приглашении, не удаление участника. TASK_NOT_LINKED. | Нормативен DELETE /api/v1/team/member/<id> или /api/v1/team/member с body/params? Чей ID передаётся, какая роль инициатора и точный status/error для отсутствующего участника? Как подтвердить неизменность inventory? Release-правило восстановления при приглашении не определяет удаление. |
| <a id="rq-oracle-011"></a>RQ-ORACLE-011 | [AQ-DUPLICATE-01](#aq-duplicate-01) | [TC-DASH-019](../test-cases/test-cases-and-data.md) | P0 | W-NUM о слайдах, не копиях презентаций. Old duplicate contract/точная задача не установлены. | Какой поддерживаемый duplicate-вход проверять без токена и точный status/body отказа без мутации? Если только UI — какой auth сценарий заменит legacy TC? Нельзя назначать 401 отсутствующему route. |
| <a id="rq-oracle-012"></a>RQ-ORACLE-012 | [AQ-EXPORT-01](#aq-export-01) | [TC-EXP-001](../test-cases/test-cases-and-data.md) | P0 | W-SIZE ФТ.05 + W-REL17; 27832/27904/26304/26316/26320: форматы подтверждены, старый async API — нет. | Формат PPTX подтверждён. Поддерживается ли async API с export_id или TC должен стать UI artifact-сценарием? Дайте method/path/body/response либо UI получение/MIME/критерии структуры. Pending/processing не наследовать без нормы. |
| <a id="rq-oracle-013"></a>RQ-ORACLE-013 | [AQ-EXPORT-01](#aq-export-01) | [TC-EXP-002](../test-cases/test-cases-and-data.md) | P0 | W-SIZE ФТ.05 + W-REL17; 27832/27904/26304/26316/26320: форматы подтверждены, старый async API — нет. | Формат PDF подтверждён. Нормативен server job с export_id либо локальный print/save? Укажите точку запуска/выдачи и связь с 27904; для API — schema/ID/status. Формат не определяет транспорт. |
| <a id="rq-oracle-014"></a>RQ-ORACLE-014 | [AQ-EXPORT-02](#aq-export-02) | [TC-EXP-004](../test-cases/test-cases-and-data.md) | P0 | W-SIZE ФТ.05 + W-REL17; 27832/27904/26304/26316/26320: форматы подтверждены, старый async API — нет. | Есть ли отдельный status resource экспорта? Дайте endpoint, полный enum/переходы, terminal/error payload и polling budget; если нет — каким сценарием заменить TC? Отсутствие status API не отменяет экспорт. |
| <a id="rq-oracle-015"></a>RQ-ORACLE-015 | [AQ-EXPORT-01](#aq-export-01) | [TC-EXP-005](../test-cases/test-cases-and-data.md) | P0 | W-SIZE ФТ.05 + W-REL17; 27832/27904/26304/26316/26320: форматы подтверждены, старый async API — нет. | Как получать готовый файл: download по job ID, ответ запуска, ссылка либо print/save? Укажите auth, срок жизни, MIME/Content-Disposition, повтор и валидность артефакта; редирект/непустое тело не гарантируют файл. |
| <a id="rq-oracle-016"></a>RQ-ORACLE-016 | [AQ-EXPORT-03](#aq-export-03) | [TC-EXP-009](../test-cases/test-cases-and-data.md) | P0 | W-SIZE ФТ.05 + W-REL17; 27832/27904/26304/26316/26320: форматы подтверждены, старый async API — нет. | Какой export-вход и какой отказ без токена: HTTP auth error, redirect или отсутствие UI? Дайте точный контракт и отсутствие артефакта; 401 старого отсутствующего route не oracle. |
| <a id="rq-oracle-017"></a>RQ-ORACLE-017 | [AQ-SHARING-01](#aq-sharing-01) | [TC-SHR-001](../test-cases/test-cases-and-data.md) | P0 | W-SHARE: объект — шаблон; «В работе»/«???». Presentation collaborators не подтверждены. | Есть ли share-link просмотра именно презентации? Укажите создание, права, срок, URL и API schema при наличии API. W-SHARE о передаче шаблона по email не подтверждает этот объект/route. |
| <a id="rq-oracle-018"></a>RQ-ORACLE-018 | [AQ-SHARING-01](#aq-sharing-01) | [TC-SHR-008](../test-cases/test-cases-and-data.md) | P0 | W-SHARE: объект — шаблон; «В работе»/«???». Presentation collaborators не подтверждены. | Как создание share-link презентации отказывает без auth на поддерживаемом входе? Нужны точный status/body либо UI auth transition и отсутствие созданного доступа. Сначала подтвердите маршрут. |
| <a id="rq-oracle-019"></a>RQ-ORACLE-019 | [AQ-SHARING-01](#aq-sharing-01) | [TC-SHR-011](../test-cases/test-cases-and-data.md) | P0 | W-SHARE: объект — шаблон; «В работе»/«???». Presentation collaborators не подтверждены. | Просмотр по ссылке анонимный или только для аккаунтов, какие тарифы/срок/пароль? Укажите видимый контент, запрет editing и post-revoke поведение. 200/301/302 без rendered презентации недостаточно. |
| <a id="rq-oracle-020"></a>RQ-ORACLE-020 | [AQ-SLIDES-01](#aq-slides-01) | [TC-SLD-001](../test-cases/test-cases-and-data.md) | P0 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | Есть ли публичный REST CRUD либо только Editor UI/save? «Пустой» с template_id=1 — действительно пустой слайд или макет? Укажите позицию/новый ID/наследование фона и размера; выбрать нормативный вход. |
| <a id="rq-oracle-021"></a>RQ-ORACLE-021 | [AQ-SLIDES-01](#aq-slides-01) | [TC-SLD-004](../test-cases/test-cases-and-data.md) | P0 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | Каков supported вход удаления и что происходит с последним слайдом? Укажите активный соседний слайд, IDs/order оставшихся и persistence. API 200/success не выводится из UI. |
| <a id="rq-oracle-022"></a>RQ-ORACLE-022 | [AQ-SLIDES-01](#aq-slides-01) | [TC-SLD-007](../test-cases/test-cases-and-data.md) | P0 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | Есть ли отдельный REST список слайдов либо presentation payload? Укажите schema/порядок/поля/права вместо выбора data/slides/total_slides на усмотрение теста. |
| <a id="rq-oracle-023"></a>RQ-ORACLE-023 | [AQ-SLIDES-02](#aq-slides-02) | [TC-SLD-008](../test-cases/test-cases-and-data.md) | P0 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | Какой supported вход создания слайда отказывает без токена? Нужны точный response и отсутствие сущности/мутации. При UI-only — auth сценарий вместо 401 отсутствующего CRUD. |
| <a id="rq-oracle-024"></a>RQ-ORACLE-024 | [AQ-SLIDES-02](#aq-slides-02) | [TC-SLD-010](../test-cases/test-cases-and-data.md) | P0 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | Как связаны presentation ID, slide ID и ownership при удалении чужого слайда? Нужны два изолированных аккаунта, точный denial/error и неизменность обоих payload; статичный «чужой ID=1» не подходит. |
| <a id="rq-oracle-025"></a>RQ-ORACLE-025 | [AQ-ANALYTICS-01](#aq-analytics-01) | [TC-ANLYT-001](../test-cases/test-cases-and-data.md) | P1 | W-ADMIN: другая область. Пользовательский analytics contract и точная задача не найдены в доступном контексте. | Есть ли пользовательская аналитика презентации за 7days? Определите метрики, timezone, календарные/скользящие границы, supported вход/schema. Админские usage counters — другой функционал. |
| <a id="rq-oracle-026"></a>RQ-ORACLE-026 | [AQ-ANALYTICS-01](#aq-analytics-01) | [TC-ANLYT-002](../test-cases/test-cases-and-data.md) | P1 | W-ADMIN: другая область. Пользовательский analytics contract и точная задача не найдены в доступном контексте. | Доступен ли период 30days, каковы timezone и включённость крайних дат? Дайте supported вход/schema и детерминированные просмотры с ожидаемым агрегатом. |
| <a id="rq-oracle-027"></a>RQ-ORACLE-027 | [AQ-ANALYTICS-01](#aq-analytics-01) | [TC-ANLYT-004](../test-cases/test-cases-and-data.md) | P1 | W-ADMIN: другая область. Пользовательский analytics contract и точная задача не найдены в доступном контексте. | Есть ли аналитика слайда, какой ID/событие просмотра? Дайте связь со своей презентацией, метрики/период/supported вход; доступная Вики этого контракта не задаёт. |
| <a id="rq-oracle-028"></a>RQ-ORACLE-028 | [AQ-ANALYTICS-01](#aq-analytics-01) | [TC-ANLYT-005](../test-cases/test-cases-and-data.md) | P1 | W-ADMIN: другая область. Пользовательский analytics contract и точная задача не найдены в доступном контексте. | Для отсутствующей/чужой презентации нужен 404, forbidden либо пустая аналитика? Выберите один контракт/schema; отсутствие статистики существующей презентации — отдельный случай. |
| <a id="rq-oracle-029"></a>RQ-ORACLE-029 | [AQ-ANALYTICS-01](#aq-analytics-01) | [TC-ANLYT-006](../test-cases/test-cases-and-data.md) | P1 | W-ADMIN: другая область. Пользовательский analytics contract и точная задача не найдены в доступном контексте. | Если analytics API поддерживается, каков точный отказ без auth до раскрытия данных? Укажите route/schema/status; исторический 404 отсутствовавшего route не auth bug. |
| <a id="rq-oracle-030"></a>RQ-ORACLE-030 | [AQ-DUPLICATE-01](#aq-duplicate-01) | [TC-DASH-015](../test-cases/test-cases-and-data.md) | P1 | W-NUM о слайдах, не копиях презентаций. Old duplicate contract/точная задача не установлены. | Дублирование поддерживается UI меню или публичным API? Для API подтвердите старый /presentation/<id>/duplicate либо dashboard/presentation/duplicate с id_pres, точную request/response schema нового ID и появление копии. Presentation/copy — другой вход. |
| <a id="rq-oracle-031"></a>RQ-ORACLE-031 | [AQ-DUPLICATE-01](#aq-duplicate-01) | [TC-DASH-017](../test-cases/test-cases-and-data.md) | P1 | W-NUM о слайдах, не копиях презентаций. Old duplicate contract/точная задача не установлены. | При duplicate совпадает только количество или также порядок, содержимое, темы и связи слайдов? Какие slide/item IDs должны быть новыми? Укажите допустимые различия и normative вход; count-only не доказывает структуру. |
| <a id="rq-oracle-032"></a>RQ-ORACLE-032 | [AQ-DUPLICATE-01](#aq-duplicate-01) | [TC-DASH-020](../test-cases/test-cases-and-data.md) | P1 | W-NUM о слайдах, не копиях презентаций. Old duplicate contract/точная задача не установлены. | Для отсутствующего source ID какой точный status/error на согласованном duplicate-входе? Отличается ли чужой ID? Подтвердите отсутствие копии вместо допуска 404/422 на усмотрение теста. |
| <a id="rq-oracle-033"></a>RQ-ORACLE-033 | [AQ-EXPORT-01](#aq-export-01) | [TC-EXP-003](../test-cases/test-cases-and-data.md) | P1 | W-SIZE ФТ.05 + W-REL17; 27832/27904/26304/26316/26320: форматы подтверждены, старый async API — нет. | PNG выдаётся для выбранного слайда, всей презентации отдельными файлами или ZIP? Подтвердите slide_id/job API либо UI вход; укажите структуру выдачи, имена, разрешение и неверный slide_id. |
| <a id="rq-oracle-034"></a>RQ-ORACLE-034 | [AQ-EXPORT-03](#aq-export-03) | [TC-EXP-007](../test-cases/test-cases-and-data.md) | P1 | W-SIZE ФТ.05 + W-REL17; 27832/27904/26304/26316/26320: форматы подтверждены, старый async API — нет. | Для неподдерживаемого docx у согласованного входа нужен API validation error или UI не допускает запрос? Дайте список форматов, точный status/error и отсутствие артефакта. Выберите 400/422 нормативно. |
| <a id="rq-oracle-035"></a>RQ-ORACLE-035 | [AQ-EXPORT-03](#aq-export-03) | [TC-EXP-008](../test-cases/test-cases-and-data.md) | P1 | W-SIZE ФТ.05 + W-REL17; 27832/27904/26304/26316/26320: форматы подтверждены, старый async API — нет. | Как согласованный export-вход отказывает для отсутствующей/чужой презентации? Дайте точный status/error и отсутствие артефакта; fixture должна доказать missing ID вместо магического 999999. |
| <a id="rq-oracle-036"></a>RQ-ORACLE-036 | [AQ-EXPORT-02](#aq-export-02) | [TC-EXP-011](../test-cases/test-cases-and-data.md) | P1 | W-SIZE ФТ.05 + W-REL17; 27832/27904/26304/26316/26320: форматы подтверждены, старый async API — нет. | Каковы лимиты времени/размера/числа слайдов долгого PDF экспорта? Какие progress/terminal/error/retry обязательны и какой артефакт ожидается? Требуется ли async job? «Любое состояние, включая failed» не доказывает успех. |
| <a id="rq-oracle-037"></a>RQ-ORACLE-037 | [AQ-SHARING-01](#aq-sharing-01) | [TC-SHR-002](../test-cases/test-cases-and-data.md) | P1 | W-SHARE: объект — шаблон; «В работе»/«???». Presentation collaborators не подтверждены. | Поддерживается ли edit share-link презентации либо редактировать могут только приглашённые аккаунты? Какие права, владение, сохранение изменений и вход? Read-only шаблон из W-SHARE — другой контракт. |
| <a id="rq-oracle-038"></a>RQ-ORACLE-038 | [AQ-SHARING-01](#aq-sharing-01) | [TC-SHR-003](../test-cases/test-cases-and-data.md) | P1 | W-SHARE: объект — шаблон; «В работе»/«???». Presentation collaborators не подтверждены. | Можно ли отзывать ссылку презентации, с какой задержкой и что увидит уже открывший её получатель? Укажите вход/ответ, post-revoke read-back и повтор. Черновое revoke шаблона с «???» не основание. |
| <a id="rq-oracle-039"></a>RQ-ORACLE-039 | [AQ-SHARING-02](#aq-sharing-02) | [TC-SHR-004](../test-cases/test-cases-and-data.md) | P1 | W-SHARE: объект — шаблон; «В работе»/«???». Presentation collaborators не подтверждены. | Есть ли приглашение соавторов презентации по email, роли и обязательная регистрация? Успех — созданное право, письмо или оба? Дайте supported вход/schema и права на чужую презентацию; не переносить template sharing. |
| <a id="rq-oracle-040"></a>RQ-ORACLE-040 | [AQ-SHARING-02](#aq-sharing-02) | [TC-SHR-005](../test-cases/test-cases-and-data.md) | P1 | W-SHARE: объект — шаблон; «В работе»/«???». Presentation collaborators не подтверждены. | Для invalid-email приглашения соавтора точный отказ возникает в UI до запроса либо на API? Отличите неверный синтаксис от незарегистрированного адреса. Укажите status/schema и отсутствие invitation/email side effect. |
| <a id="rq-oracle-041"></a>RQ-ORACLE-041 | [AQ-SHARING-02](#aq-sharing-02) | [TC-SHR-006](../test-cases/test-cases-and-data.md) | P1 | W-SHARE: объект — шаблон; «В работе»/«???». Presentation collaborators не подтверждены. | Обязан ли владелец презентации видеть список соавторов? Дайте поля/роли/пагинацию, пустое состояние и доступ других ролей. Пункт 13 W-SHARE с «???» не подтверждает collaborators API. |
| <a id="rq-oracle-042"></a>RQ-ORACLE-042 | [AQ-SHARING-01](#aq-sharing-01) | [TC-SHR-009](../test-cases/test-cases-and-data.md) | P1 | W-SHARE: объект — шаблон; «В работе»/«???». Presentation collaborators не подтверждены. | Как создание share-link отказывает для отсутствующей/чужой презентации? Укажите точный status/error и отсутствие ссылки/доступа вместо произвольного 404/422. |
| <a id="rq-oracle-043"></a>RQ-ORACLE-043 | [AQ-SLIDES-01](#aq-slides-01) | [TC-SLD-002](../test-cases/test-cases-and-data.md) | P1 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | Поддерживается ли создание слайда с произвольным elements JSON через API? Дайте schema типов/геометрии/properties, validation/read-back; если UI-only — какой принятый сценарий заменяет POST? |
| <a id="rq-oracle-044"></a>RQ-ORACLE-044 | [AQ-SLIDES-01](#aq-slides-01) | [TC-SLD-003](../test-cases/test-cases-and-data.md) | P1 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | Позиция вставки индексируется с 0 или 1 и как пересчитываются order? Укажите вход и reload persistence. W-NUM подтверждает пересчёт нумерации, но не REST position=0. |
| <a id="rq-oracle-045"></a>RQ-ORACLE-045 | [AQ-SLIDES-01](#aq-slides-01) | [TC-SLD-005](../test-cases/test-cases-and-data.md) | P1 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | Каков вход дублирования слайда, позиция копии, состав контента и правила новых slide/item IDs? Укажите content equality/read-back; нового slide_id недостаточно. |
| <a id="rq-oracle-046"></a>RQ-ORACLE-046 | [AQ-SLIDES-01](#aq-slides-01) | [TC-SLD-006](../test-cases/test-cases-and-data.md) | P1 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | Каковы индексация/границы move/new_position, same-position и пересчёт order? Нормативен REST PUT либо UI drag? Укажите identity и порядок после reload. |
| <a id="rq-oracle-047"></a>RQ-ORACLE-047 | [AQ-SLIDES-02](#aq-slides-02) | [TC-SLD-009](../test-cases/test-cases-and-data.md) | P1 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | Как supported вход создания слайда отказывает для отсутствующей презентации? Укажите точный status/error и отсутствие orphan slide; доказанная missing fixture вместо ID=999999. |
| <a id="rq-oracle-048"></a>RQ-ORACLE-048 | [AQ-ANALYTICS-01](#aq-analytics-01) | [TC-ANLYT-003](../test-cases/test-cases-and-data.md) | P2 | W-ADMIN: другая область. Пользовательский analytics contract и точная задача не найдены в доступном контексте. | Доступен ли 90days, для каких планов/ролей и при каком retention событий? Укажите границы/метрики/агрегат вместо произвольного enum старого теста. |
| <a id="rq-oracle-049"></a>RQ-ORACLE-049 | [AQ-DUPLICATE-01](#aq-duplicate-01) | [TC-DASH-016](../test-cases/test-cases-and-data.md) | P2 | W-NUM о слайдах, не копиях презентаций. Old duplicate contract/точная задача не установлены. | Можно ли задавать new_name при дублировании или нужно отдельное переименование копии? Укажите поле/валидацию/нормализацию и точное default имя; contains «Копия»/«тест» не достаточно. |
| <a id="rq-oracle-050"></a>RQ-ORACLE-050 | [AQ-DUPLICATE-01](#aq-duplicate-01) | [TC-DASH-018](../test-cases/test-cases-and-data.md) | P2 | W-NUM о слайдах, не копиях презентаций. Old duplicate contract/точная задача не установлены. | Можно ли дублировать презентацию в корзине? Выберите отказ без копии либо успешную копию и её deleted state/имя/ID. Укажите состояние исходника и точный error при запрете; «ошибка либо успех» исключить. |
| <a id="rq-oracle-051"></a>RQ-ORACLE-051 | [AQ-EXPORT-02](#aq-export-02) | [TC-EXP-006](../test-cases/test-cases-and-data.md) | P2 | W-SIZE ФТ.05 + W-REL17; 27832/27904/26304/26316/26320: форматы подтверждены, старый async API — нет. | Есть ли отмена экспорта? Где, до какого состояния, какой ответ, судьба job/артефакта и повторная отмена? Если вне scope — нужно явное решение по TC, а не восстановление старого cancel route. |
| <a id="rq-oracle-052"></a>RQ-ORACLE-052 | [AQ-EXPORT-03](#aq-export-03) | [TC-EXP-010](../test-cases/test-cases-and-data.md) | P2 | W-SIZE ФТ.05 + W-REL17; 27832/27904/26304/26316/26320: форматы подтверждены, старый async API — нет. | Разрешена ли презентация без слайдов и её экспорт? Выберите валидный пустой артефакт либо точный validation error; задайте fixture и критерии файла. «200/400/422, лишь бы не 500» исключить. |
| <a id="rq-oracle-053"></a>RQ-ORACLE-053 | [AQ-SHARING-02](#aq-sharing-02) | [TC-SHR-007](../test-cases/test-cases-and-data.md) | P2 | W-SHARE: объект — шаблон; «В работе»/«???». Presentation collaborators не подтверждены. | Можно ли менять права соавтора view → edit и обратно, кем и когда вступают в силу? Укажите вход/payload, read-back реальных разрешений и активную сессию; запрет менять исходный шаблон — другой сценарий. |
| <a id="rq-oracle-054"></a>RQ-ORACLE-054 | [AQ-SHARING-01](#aq-sharing-01) | [TC-SHR-010](../test-cases/test-cases-and-data.md) | P2 | W-SHARE: объект — шаблон; «В работе»/«???». Presentation collaborators не подтверждены. | Можно ли делиться презентацией из корзины и действует ли прежняя ссылка после удаления? Выберите правило, состояние после restore и точные ошибки/read-back; «ошибка либо допускается» исключить. |
| <a id="rq-oracle-055"></a>RQ-ORACLE-055 | [AQ-SLIDES-01](#aq-slides-01) | [TC-SLD-011](../test-cases/test-cases-and-data.md) | P2 | W-NUM: пересчёт при изменении структуры. W-KEY не задаёт blank-action. REST CRUD/лимит не определены. | Каков точный лимит N слайдов, зависимость от плана/типа презентации и отказ N+1 (UI block/API error без частичной записи)? Нужны N−1/N/N+1: цикл до 50 не проверяет предполагаемые 200. |

## Итог самостоятельного разбора оставшихся6 групп

Все6 получили source-ответы в [контрактах](../test-basis/implemented-functional-contracts.md).
Обновлены23 кейса в общем каталоге и уточнён TC-DASH-WIZ-002: реальные
UI/save/duplicate/Responses API входы, негативные ветви и границы oracle.
Исторические формулировки55 RQ выше сохранены как трассировка расследования;
они не являются текущим требованием восстановить старые API и не требуют
обращения к аналитику. Приоритет внешней Вики сохранён.

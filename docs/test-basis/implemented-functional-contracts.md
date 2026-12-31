# Реализованные функциональные контракты: самостоятельный разбор QA

```yaml
freshness_status: current
freshness_provenance: Graphify и точное чтение source snapshots, ранее проверенные версии Вики и контекст задач; не runtime
normative_oracle: false
owner_role: QA/SDET — пользователь и его агент-исполнитель
reviewer_role: QA/SDET — пользователь
review_due: 2026-12-03
source: Editor и Flask как единое приложение; Dashboard/Landing как связанные входы; exact SHA ниже
last_verified: 2026-11-19
acceptance_gate: SOURCE_REVIEWED по поручению пользователя; не приёмка продукта и не новый product PASS
manual_gap: source-разбор завершён; постоянная автоматизация и runtime остаются отдельными открытыми работами
```

## Наш рабочий порядок

Пользователь — единственный QA команды; агент — его помощник и исполнитель.
QA-вики ведём и используем мы. Рабочий реестр — **внутренний backlog QA**, а не
обязательное обращение к аналитику или другой команде. Сначала самостоятельно
ищем ответы во внешней Вики, в ТЗ/чатах связанных и похожих задач, затем в
точной реализации. Если требований нет, фиксируем доказанное **AS_IMPLEMENTED**
со source SHA, входами, ветвями и выходами. По явному требованию расхождение
кода остаётся расхождением, а не молчаливой сменой нормы.

SOURCE_CONFIRMED ниже означает установленную source-цепочку в указанном scope,
не покрытие всех частных исходов исходной группы. SOURCE_CONFIRMED не превращает отсутствие продуктового ограничения в новое требование.
Границы и кандидаты дефектов ниже остаются в нашем backlog автоматизации/runtime.
Все 16 групп получили source-ответ/границу и следующее действие; 55 исходных
кейсов сохранены в [рабочем реестре](../gaps/analyst-questions.md).

## Границы доказательства

Product-клоны только читались: сборка/deploy/runtime не выполнялись. Состояние
стенда и соответствие его этим SHA не утверждаются. Источники Вики и 11 задач
из предыдущего прохода переиспользованы с их версиями/ограничениями; повторная
аттестация всей Вики не заявляется. Удалённый Graphify неполон для монолита;
точные исходники прочитаны дополнительно. Требования от тестовых assertions
не выводятся. Старые API не восстанавливаются ради зелёного гейта.

| Репозиторий | Source SHA |
| --- | --- |
| slider-web-editor | `38cb6ebf1548ff0fb30e6ee47858aa08ae667b04` |
| flask-slider-webeditor | `01974fa8863475fdada9650ae0f49a2e94d83e50` |
| slider-ai-dashboard-frontend | `f8b586fee967d1d614744dbe14823739a84e4854` |
| web_search_yandex | `1c8696a668cb41698e5885b7e13b245ea28b3b7b` |
| slider-ai-frontend-landing | `53e7eb9da1a057cc1511c3c307eea335e6b7f04b` |

## Связанные задачи, найденные по реализации

- [26952](https://tracker.example.internal/workgroups/group/16/tasks/task/view/26952/):
  описание и полный чат прочитаны, status=completed; branch/commit history
  Dashboard связывает UI duplicate с задачей. Критерии включают анимацию,
  блокировку операций pending и открываемость копии. Сообщение976958 различает
  старый dev и t_26952_fix: историческое окружение нельзя объявлять текущим FAIL.
- Номера29655/19566 из старой Git-истории не назначены Bitrix-задачами по одному
  совпадению числа: reader вернул task identity/access_denied. Карточка26178
  оказалась про конкурентные лицензии, не тарифный виджет, и исключена из
  источников цен. Это устранение ложной атрибуции, не blocker source-разбора.

## Ответы по функциональности

<a id="aq-export-01"></a>
### AQ-EXPORT-01: SOURCE_CONFIRMED

Header Guard допускает обработчик при accountType≥2, иначе делает ссылку /plans. Цепочка actionSignal → ScreenshotHelper.downloadFile: PDF → takePdf/системная печать, PPTX → exportToPPTX локальной модели, PNG → takeZip всего списка слайдов в порядке order, slide-NN.png. Это три локальных пути, не один export_id API.

Источники: [slider-web-editor: Guard/clickDownloadHandler](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Header/HeaderEditorItems/Export.tsx), [slider-web-editor: downloadFile](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Editor/ScreenshotHelper.tsx), [slider-web-editor: takePdf/printSameTab](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Editor/utils/pdf.ts), [slider-web-editor: takeZip](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Editor/utils/zip.ts).

Следующее действие QA: Проверять итоговые артефакты и Free guard отдельно от настроек; системный print не объявлять прямым browser download. Противоречие исходного 27662 и поздней принятой print-модели сохранено как история требований, не вопрос внешнему участнику.

<a id="aq-export-02"></a>
### AQ-EXPORT-02: SOURCE_CONFIRMED

В исследованной рабочей цепочке Editor нет серверного export job с ID/status/cancel. Есть локальный pending/progress, ожидание рендера, печати/генерации файла и завершение LoaderStore. Существующий Flask /api/slider_web/export — отдельный legacy вход и не доказывает старые /presentation/<id>/export/status/cancel.

Источники: [slider-web-editor: downloadFile/doAction](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Editor/ScreenshotHelper.tsx), [flask-slider-webeditor: api_slider_web_export](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/api/route.py).

Следующее действие QA: Не восстанавливать выдуманный async API. Проектировать регресс локальной подготовки/ошибки/повтора/артефакта, сохранив IDs старых кейсов как migration backlog.

<a id="aq-export-03"></a>
### AQ-EXPORT-03: SOURCE_CONFIRMED

Негативные сценарии нужно разделить по входам: UI Guard, клиентская генерация и отдельный Flask export. Старое ожидание единого HTTP error для PDF/PNG/PPTX неприменимо ко всем трём локальным операциям. JWT допускает cookie fallback; no-auth означает отсутствие и Bearer, и cookie, с учётом JWT_STRONG_CHECK.

Источники: [slider-web-editor: Guard](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Header/HeaderEditorItems/Export.tsx), [flask-slider-webeditor: api_slider_web_export](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/api/route.py), [flask-slider-webeditor: jwt_required](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/libs/jwt_auth/decorator.py).

Матрица активного UI: неподдерживаемый docx отсутствует среди действий, поэтому HTTP400/422 не является oracle. Для PNG отсутствие снимков явно бросает ошибку в takeZip; ScreenshotHelper ловит её и вызывает reset (IDLE, закрытие modal). PDF catch также reset, PPTX catch reset и finally сбрасывает actionSignal; это не доказательство отсутствия частично созданного артефакта. Успешный вызов print не доказывает сохранение PDF пользователем. Нулевая модель — негативная characterization fixture, а не разрешённый продуктовый формат: универсального validation error для всех форматов код не задаёт. Auth server seam: POST /api/rest_presentation mode=set без Bearer и cookie при Anonymous/user_id=None возвращает HTTP401 до записи. Не использовать отсутствующий export route для проверки auth. Следующая работа — fault-injection на выбранных ветвях и контроль повторного запуска/артефактов; runtime не выполнен.

<a id="aq-sharing-01"></a>
### AQ-SHARING-01: SOURCE_CONFIRMED

Реальный публичный доступ построен на PresentationLink: GET/POST/PUT/DELETE /api/v1/presentation/link и GET /api/v1/presentation/links. POST принимает id/link, PUT id/is_visible, DELETE query id ссылки. Создание/управление проверяют владельца или администратора команды. /api/v2/preview-<slug> без JWT открывает только существующий is_visible link; несуществующая/скрытая ссылка даёт success=false. Старый dashboard/share с access_type не этот контракт.

Источники: [flask-slider-webeditor: api_v1_presentation_link_create/update/delete/links_list](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/api/presentation/route.py), [flask-slider-webeditor: api_v2_preview_page](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/api/presentation/route_v2.py), [slider-ai-dashboard-frontend: presentationLink*](https://gitlab.example.internal/web/front/slider-ai-dashboard-frontend/-/blob/f8b586fee967d1d614744dbe14823739a84e4854/src/shared/api/api.ts).

Следующее действие QA: Мигрировать link cases на реальные операции. Семантику корзины/активной сессии/всех ролей уточнять своим source→UI read-back; не переносить draft sharing шаблона и не считать view/edit enum реализованным.

<a id="aq-sharing-02"></a>
### AQ-SHARING-02: SOURCE_CONFIRMED

В просмотренном route/API scope нет старого /presentation/<id>/collaborators и в Dashboard вместо него существуют ссылки презентации, team membership и отдельные действия шаблонов. Это разные объекты. Факт отсутствия старого seam не означает отсутствия потребности в совместной работе.

Источники: [flask-slider-webeditor: PresentationLink handlers](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/api/presentation/route.py), [flask-slider-webeditor: api_v1_team_add](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/api/team/route.py), [slider-ai-dashboard-frontend: presentation/team/templates endpoints](https://gitlab.example.internal/web/front/slider-ai-dashboard-frontend/-/blob/f8b586fee967d1d614744dbe14823739a84e4854/src/shared/api/api.ts).

Следующее действие QA: Сохранить legacy кейсы как неподключённый контракт, связать с реальными link/team/template сценариями только после семантического сравнения; не зачислять ложное покрытие и не направлять вопрос аналитику по умолчанию.

<a id="aq-slides-01"></a>
### AQ-SLIDES-01: SOURCE_CONFIRMED

Кнопка «Добавить слайд» открывает picker макетов. Templates.handleAddTemplate вызывает addSlide(true), затем ItemStore.addTemplate. Store addSlide создаёт blank-модель с новым maxId, order=count+1 и размером активного слайда; это не обещание пустого UI по «+». cloneSlide копирует свойства/расположение, removeSlide удаляет items и перенумеровывает слайды. REST slides CRUD старых TC этим не является.

Источники: [slider-web-editor: buttonClickHandler](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Editor/SlideList/SlideListActions.tsx), [slider-web-editor: handleAddTemplate](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Editor/SlideList/Templates/Templates.tsx), [slider-web-editor: addSlide/cloneSlide/removeSlide](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/store/SlideStore.ts).

Полная цепочка: lib/useSlide.ts → SlideStore → lib/useSavePresentaion.ts::getSaveObj/assignItemsToSlidesForSave → services/api/export.ts::exportPresentation → POST /api/rest_presentation mode=set → RestPresentation_view.set_mode → api_rest JSON; mode=get возвращает api для повторной загрузки. Порядок слайдов нормализуется с 1; UI deleteSlides запрещает удалять весь набор (в том числе последний слайд), хотя низкоуровневый removeSlide этого ограничения не имеет. cloneSlide создаёт новый slide ID, useSlide копирует допустимые items; cloneSlides/fillSlide обновляют references и branding, поэтому равенство всех item ID не oracle. moveSlides сохраняет slide identities, перенумеровывает order и при same-position не добавляет операции. Source-пути add/save не устанавливают предела 200: TC-SLD-011 переведён в characterization больших наборов, без выдуманного лимита или ожидаемого422. Внешняя Вики «Нумерация» ФТ.06 и критерии3–5 требуют пересчёта при структурных изменениях; критерий6 отдельно требует экспортную parity. Следующая работа — reuse/extend UI операций, content/identity/order и save→get→reload с проверкой нумерации.

<a id="aq-slides-02"></a>
### AQ-SLIDES-02: SOURCE_CONFIRMED

Неавторизованный запрос к выдуманному slides CRUD не проверяет права редактирования. В Editor UI есть readOnly/generation guards; persistence обслуживается общей моделью презентации. Идентичности слайда/презентации нужно проверять на этом реальном seam.

Источники: [slider-web-editor: isDisable](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Editor/SlideList/SlideListActions.tsx), [slider-web-editor: removeSlide/moveSlides](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/store/SlideStore.ts), [flask-slider-webeditor: jwt_required](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/libs/jwt_auth/decorator.py).

Реальный seam — POST /api/rest_presentation с mode/id_pres, для SET обязательны api и cover. jwt_optional + is_unauthorized_rest_presentation_write запрещают анонимную запись HTTP401. GET не требует той же авторизации: get_mode использует is_access_presentation, учитывает public/template visibility и владельца/команду. SET существующей своей либо принадлежащей team_admin_id презентации обновляет запись и version. Для missing либо чужого id_pres создаётся НОВАЯ презентация текущего пользователя, возвращается её presentation_id; старый объект не должен изменяться. Следовательно произвольный403/404 был неверным oracle. Это AS_IMPLEMENTED save-as, а не разрешение удалять чужие слайды. readOnly — отдельный UI guard; в set_mode нет отдельного поля readOnly. Отсутствие orphan items проверять в сериализованном api.slides после удаления и повторной загрузки, а не вымышленным RESTDELETE. Следующая работа — свои два аккаунта, private/public/team fixtures, неизменность оригинала и cleanup вновь созданного объекта.

<a id="aq-duplicate-01"></a>
### AQ-DUPLICATE-01: SOURCE_CONFIRMED

UI вызывает POST /api/v1/dashboard/presentation/duplicate с id_pres. Backend копирует запись api_rest и файлы, создаёт новый DB ID, имя «Копия …» (DB имя ограничивается 47 символами плюс …); параметр new_name этим handler не читается. Ветка отсутствующего source задаёт Non-existent presentation в envelope. Найдена реальная Bitrix26952: анимация/блокировка операций при pending и открываемость копии.

Источники: [slider-ai-dashboard-frontend: duplicatePresentation](https://gitlab.example.internal/web/front/slider-ai-dashboard-frontend/-/blob/f8b586fee967d1d614744dbe14823739a84e4854/src/shared/api/presentation/index.ts), [flask-slider-webeditor: api_v1_duplicate_presentation](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/api/dashboard/route.py), [flask-slider-webeditor: __procedure_dublicate_presentation__](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/libs/presentations/presentation.py), [flask-slider-webeditor: QueryDuplicatePresentation](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/schemes/api/dashboard/dublicate.py).

Handler после JWT и RedisTracker вызывает create_dublicate(None); validator читает сырой request.json.id_pres. Schema alias id не переносится в raw request: alias-only — отдельный кандидат несогласованности, не поддерживаемая альтернатива. Source выбирается по ID без owner/deleted predicate; новая запись наследует original_dict, включая deleted и owner, затем меняет ID/name/created/files/title. Для чужого source это кандидат пробела контроля доступа; не нормализовать его как допустимое право. Для trash отсутствует обещанный403/422: deleted наследуется, значит успешное копирование не гарантирует появление в активном списке. DB name обрезается до47+трёх точек, response.name и api.title используют полное имя «Копия …». new_name не читается. Отсутствующий ID даёт HTTP200 success=false/error=Non-existent presentation. Задача26952 повторно прочитана: completed, полный чат; требует анимацию, блокировку операций pending и возможность открыть копию, но не утверждает правила чужой корзины/alias. Следующая работа — extend существующий duplicate lifecycle, собственные источники, исходные JSON/files unchanged, расхождение response/DB и controlled negative characterization. Source-кандидат доступа не является runtime FAIL.

<a id="aq-analytics-01"></a>
### AQ-ANALYTICS-01: SOURCE_CONFIRMED

Страницы презентации/слайда существуют. getAnalytics и getSlideAnalytics возвращают mockAnalyticsData/mockSlideAnalyticsData, делают void params и имеют TODO реального API. Периоды 7days/30days/90days есть в TS type, но не вызывают настоящую серверную выборку. Старый analytics API и требование фактических просмотров этим не подтверждаются.

Источники: [slider-ai-dashboard-frontend: getAnalytics](https://gitlab.example.internal/web/front/slider-ai-dashboard-frontend/-/blob/f8b586fee967d1d614744dbe14823739a84e4854/src/shared/api/analytics/index.ts), [slider-ai-dashboard-frontend: TAnalyticsPeriod](https://gitlab.example.internal/web/front/slider-ai-dashboard-frontend/-/blob/f8b586fee967d1d614744dbe14823739a84e4854/src/shared/api/analytics/types.ts), [slider-ai-dashboard-frontend: getSlideAnalytics](https://gitlab.example.internal/web/front/slider-ai-dashboard-frontend/-/blob/f8b586fee967d1d614744dbe14823739a84e4854/src/shared/api/slide-analytics/index.ts).

Следующее действие QA: Фиксировать UI как mock-backed поверхность. Проверки реальных событий/периодов/ownership остаются интеграционным пробелом; смена периода без данных не PASS бизнес-аналитики.

<a id="aq-ai-01"></a>
### AQ-AI-01: SOURCE_CONFIRMED

Upload реализован POST /api/v1/gigachat/files, JWT, multipart file и purpose (default general). MIME определяется по filename с fallback application/octet-stream. При upstream 200 возвращается data: GigachatFileInfo с полем id, не file_id. Есть GET list, GET info по file_id и DELETE files с query file_id; upstream failures попадают в error envelope.

Источники: [flask-slider-webeditor: api_v1_gigachat_files_post/info/delete](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/api/gigachat/route.py), [flask-slider-webeditor: RequestBodyGigachatFiles/GigachatFileInfo](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/schemes/gigachat/post.py).

Следующее действие QA: Исправить технический контракт кейса; positive lifecycle создавать на собственной fixture, проверить data.id, info/delete. Код не задаёт локальную таблицу MIME/size limits — ограничения провайдера не выдумывать.

<a id="aq-ai-02"></a>
### AQ-AI-02: SOURCE_CONFIRMED

Активный Editor client использует Responses API: resolveResponsesApiUrl с default /websearch/api/v2/responses_api и configurable override. Отправляется POST data с previous_response_id для продолжения, разбирается ответ. Старый ask(run_id)-polling не является этим пользовательским путём.

Источники: [slider-web-editor: resolveResponsesApiUrl/POST/parseAPIResponse](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/services/yandexAssistant/api.ts), [slider-web-editor: tryGetFragmentForSlide](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/services/yandexAssistant/webSearchForSlide.ts).

Найден локальный web_search_yandex (корпоративный web/back/web_search_yandex), Graphify CURRENT/COMPLETE. app/main.py монтирует /api/v2; app/api/endpoints_v2.py: ask_question_v2 обслуживает POST /responses_api. Префикс /websearch задаётся входной конфигурацией клиента; соответствие deploy не проверено. RequestResponsesAPIv2: обязательные hash_prompt.user (List), reasoning(Dict), store(bool), tools(List[Dict]); model default yandexgpt-lite, temperature0.3, previous_response_id optional. QueryEncodePrompts декодирует hash; неизвестный ключ/число параметров возвращают ошибку. Один запрос вызывает client.responses.create; previous_response_id продолжает разговор, не опрашивает run_id. Успех возвращает объект провайдера (id/status/output); ошибки handler возвращают HTTP200 {succes:false,error:<строка>} — именно succes с одной s в конце. jwt dependency у v2 закомментирована; нельзя переносить401 из Flask на этот route. Отсутствующие обязательные поля валидируются FastAPI до handler; произвольные элементы hash могут дойти до catch. Явного timeout/cancel/job polling в этом handler нет: timeout SDK/прокси нельзя выдумывать по соседнему slider-websearch с timeout90. Клиент parseAPIResponse разбирает output, при token-limit возможен low-context retry; проверка только HTTP200 не покрывает ответ. Следующая работа — new интеграционный контракт v2, valid fixture из client encoder, parse output/citations и error envelope, bounded runner timeout; старый v1ask остаётся другим сервисным входом.

<a id="aq-ai-03"></a>
### AQ-AI-03: SOURCE_CONFIRMED

В topic-mode выбор макетов идёт последовательно; AiMain передаёт previousTemplateId и usedTemplateIds в selectTopicPreviewTemplatePlan. Фильтруются несовместимые с charts/tables шаблоны, затем semantic selection/fallback. Это реальная точка исследования разнообразия, не AI image slot как универсальная предпосылка.

Источники: [slider-web-editor: isTopicMode template selection](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Editor/AiMenu/AiMain.jsx), [slider-web-editor: selectTopicPreviewTemplatePlan](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Editor/AiMenu/utils/topicPreviewTemplateSelection.ts), [slider-web-editor: requestTemplateSemanticSelection](https://gitlab.example.internal/web/front/slider-web-editor/-/blob/38cb6ebf1548ff0fb30e6ee47858aa08ae667b04/src/components/Editor/AiMenu/stages/SlideGeneration/utils/templateSemanticSelection.ts).

requestTemplateSemanticSelection сначала фильтрует kind/slots/source scope. Только для title.contentSourcePolicy=topic исключает previousTemplateId, если после фильтра остаётся альтернатива; единственный совместимый макет сохраняется. Единственный variant при !verbatim выбирается без LLM. usedTemplateIds передаётся в prompt, но не является глобальным запретом повторов. Невалидный semantic response повторяется один раз compact; повторная невалидность бросает TEMPLATE_SELECTION_UNRESOLVED. refine предпочтительных variants при собственной ошибке сохраняет первый валидный выбор. Верхний topicPreviewTemplateSelection имеет fallback построения плана, но не гарантирует успешный выбор при любой ошибке. Поэтому семь повторов нельзя запрещать на синтетическом наборе из одного подходящего layout. В повторно прочитанной задаче28728 (completed, полный чат) конкретные регрессы: «Круги на воде»,6слайдов,диаграмма только на6-м,дословный режим выключен; «Bank A»,промпт «корпоративный шаблон» — до7повторов. Эти oracle сохраняются для исходной библиотеки; source-ограничение не ослабляет принятое требование. Следующая работа — extend исходный корпоративный сценарий, new unit/component матрица topic/source/verbatim,0/1/many candidates, invalid/retry и сохранение валидного выбора.

<a id="aq-pricing-01"></a>
### AQ-PRICING-01: SOURCE_CONFIRMED

/plans получает price list из GET /api/v1/payment/price. collectPlansData исключает Free из набора карточек, группирует name[:duration], понимает month/halfyear/year, формирует рублёвую цену и старую цену из месячной ×6/×12; Corporation — отдельная карточка по запросу. Dashboard modal тоже строится из API, добавляет Corporation. Старое «ровно Free/Pro/Business» не отражает этот render path.

Источники: [slider-ai-frontend-landing: plans page](https://gitlab.example.internal/web/front/slider-ai-frontend-landing/-/blob/53e7eb9da1a057cc1511c3c307eea335e6b7f04b/src/pages/plans.astro), [slider-ai-frontend-landing: collectPlansData](https://gitlab.example.internal/web/front/slider-ai-frontend-landing/-/blob/53e7eb9da1a057cc1511c3c307eea335e6b7f04b/src/blocks/Plans/lib/collectPlansData.ts), [slider-ai-frontend-landing: getPrices](https://gitlab.example.internal/web/front/slider-ai-frontend-landing/-/blob/53e7eb9da1a057cc1511c3c307eea335e6b7f04b/src/api/routes/payment/prices.ts), [flask-slider-webeditor: api_v1_payment_price](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/api/payment/route.py).

Следующее действие QA: Численные цены брать из версионированного price fixture/действующего прайса, не из SEO текста. Тестировать все периоды и совпадение UI/API, отдельно действующую финансовую норму; не утверждать налоговые правила по formatter.

<a id="aq-payment-01"></a>
### AQ-PAYMENT-01: SOURCE_CONFIRMED

Настоящий callback — POST /api/ipn_get_tinkoff, не /api/ipn_tinkoff_payment. OrderId связывается с Transaction; REJECTED/CANCELED и другие перечисленные статусы записываются в TransactionHistory и отвечают строкой OK (обычный HTTP200), а не произвольным 4xx. Для token orders есть отдельная ветка.

Источники: [flask-slider-webeditor: ipn_get_tinkoff](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/payment/route.py), [flask-slider-webeditor: IpnGetTinkoff](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/schemes/payment/pay_licensy.py).

Следующее действие QA: Проверять неизменность лицензии отдельно от изменения истории платежа. Из прочитанного handler не доказана проверка подписи; требование подписанного callback/граница trust остаются отдельным security/source расследованием. Никаких webhook запросов этим разбором не выполнялось.

<a id="aq-notification-01"></a>
### AQ-NOTIFICATION-01: SOURCE_CONFIRMED

Dashboard client markNotificationAsRead вызывает PUT /api/v1/dashboard/notification, body {id}. Backend: missing →404/No existing notification, чужое →403/This notification is not yours, своё unread →seen=true + commit +200, уже seen →200 без повторной записи. Auth выполняет jwt_required.

Источники: [slider-ai-dashboard-frontend: markNotificationAsRead](https://gitlab.example.internal/web/front/slider-ai-dashboard-frontend/-/blob/f8b586fee967d1d614744dbe14823739a84e4854/src/shared/api/notifications/index.ts), [flask-slider-webeditor: api_v1_dashboard_notification_update](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/api/dashboard/route.py), [flask-slider-webeditor: notification errors](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/libs/constants/notification.py).

Следующее действие QA: Исправить POST в TC. Reuse существующего теста, расширить собственной unread fixture и GET read-back seen=true; текущая ветка теста с missing ID не покрывает успех.

<a id="aq-team-01"></a>
### AQ-TEAM-01: SOURCE_CONFIRMED

Удаление/выход: DELETE /api/v1/team/member?user_id=<Users.id>, не path ID. Client передаёт query. Team admin может удалять, участник — выходить сам, admin не может удалить себя. Для отсутствующего Users.id: BaseResponse success=false/error=Error deleting team member с обычным HTTP200 (responseJSON сам код не меняет).

Источники: [slider-ai-dashboard-frontend: deleteTeamMember](https://gitlab.example.internal/web/front/slider-ai-dashboard-frontend/-/blob/f8b586fee967d1d614744dbe14823739a84e4854/src/shared/api/team/index.ts), [flask-slider-webeditor: api_v1_team](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/route/api/team/route.py), [flask-slider-webeditor: DeleteMemberTeamID](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/schemes/api/team/delete.py), [flask-slider-webeditor: responseJSON](https://gitlab.example.internal/web/back/flask-slider-webeditor/-/blob/01974fa8863475fdada9650ae0f49a2e94d83e50/schemes/base.py).

Следующее действие QA: Исправить path/status кейса с явным AS_IMPLEMENTED основанием. Отдельно исследовать cross-team membership predicate и read-back inventory; отсутствие runtime проверки не превращать в безопасный PASS.

## Что исправлено в кейсах

По текущему поручению пользователя AS_IMPLEMENTED служит источником технической
актуализации, а не утверждением нового бизнес-требования. TC-AI-003 переведён
на v1 upload и data.id; TC-NOTIF-002 — на PUT; TC-TEAM-007 — на query user_id
и error envelope. Их постоянное покрытие ещё неполно, gate не становится PASS.
Остальные legacy cases сохраняют историю и требуют нашей семантической миграции
на доказанные пути выше. Нельзя автоматически считать все55 требований
согласованными, автоматизированными или выполненными из-за этой source-сверки.

## Точные дополнительные source-входы шестигруппового разбора

- Editor@38cb6eb: `src/lib/useSlide.ts::deleteSlides/cloneSlide`, `src/lib/useSavePresentaion.ts::getSaveObj`, `src/services/api/export.ts::exportPresentation`, `src/store/SlideStore.ts::fillSlide/cloneSlides/moveSlides`.
- Flask@01974fa8: `import_data/functions/include_func.py: RestPresentation_view.response_user/set_mode/get_mode`, `libs/rest_presentation_auth.py: is_unauthorized_rest_presentation_write`; duplicate source/handler/schema перечислены выше.
- [web_search_yandex: handler](https://gitlab.example.internal/web/back/web_search_yandex/-/blob/1c8696a668cb41698e5885b7e13b245ea28b3b7b/app/api/endpoints_v2.py), [schema](https://gitlab.example.internal/web/back/web_search_yandex/-/blob/1c8696a668cb41698e5885b7e13b245ea28b3b7b/app/schemes/responses_api/post.py), `app/schemes/prompts/post.py: QueryEncodePrompts`, `app/schemes/base.py: BaseResponseModel`. Это local snapshot, а не утверждение о remote main или установленном runtime.
- [Вики: нумерация](https://wiki.example.internal/homepage/slajjder-prezentacii/brending/avtomaticheskaja-numeracija/) и [размер слайда](https://wiki.example.internal/homepage/slajjder-prezentacii/razmer-slajjda/) повторно прочитаны через read-only reader 2026-11-19. Численные параметры экспорта остаются внешней нормой, сброс loader их не проверяет.

Source-разбор всех16 групп выполнен. Открытые действия выше — наши automation/runtime задачи; исторические55 RQ сохраняются для трассировки. Полнота QA-вики отдельно проверяется в [аудите требований](../gaps/wiki-requirement-coverage.md).

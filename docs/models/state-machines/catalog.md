# Каталог state machines

```yaml
document_kind: generated
freshness_status: current
freshness_provenance: deterministic render of validated state-machine manifest
owner_role: QA/SDET State-Machine Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
generated_from: docs/models/state-machines/state-machines.json
```

## Navigation index

| Flow | Title | File | Exact search aliases |
| --- | --- | --- | --- |
| SM-DASHBOARD-PRESENTATION | Presentation/template lifecycle Dashboard | dashboard-presentation-lifecycle.puml |  |
| SM-EDITOR-ERROR-SUPPORT | ErrorModal и обращение в поддержку | editor-error-support-flow.puml | ErrorModal SupportModal<br>UiStore.showError GET_TREE<br>error modal support modal |
| SM-EDITOR-IMAGE-PLACEHOLDER | Режимы image placeholder | editor-image-placeholder-modes.puml |  |
| SM-EDITOR-OFFLINE-MEDIA | Offline media queue и reconnect | editor-offline-media-queue.puml | media queue save reload read-back<br>offline image persists after reconnect<br>offline media reconnect persistence |
| SM-EDITOR-PRESENTATION-PERSISTENCE | Сохранение и hydration презентации | editor-presentation-persistence.puml |  |
| SM-EDITOR-TEMPLATE | Lifecycle презентации и шаблона | editor-template-lifecycle.puml |  |
| SM-PPTX-JOB | PPTX import/export job lifecycle | pptx-import-export-job.puml |  |

## Flows

| Flow | Title | Status | File | Source repositories | Source SHA | Runtime baseline | Last verified | Manual gaps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SM-DASHBOARD-PRESENTATION | Presentation/template lifecycle Dashboard | needs-refresh | dashboard-presentation-lifecycle.puml | flask-slider-webeditor<br>slider-ai-dashboard-frontend | flask-slider-webeditor@12e1f35948f2f01ce0eb4f9743b53d42abf2c943<br>slider-ai-dashboard-frontend@d06094c14f5782d43889c81e4219afbd3bbba551 | API contracts accepted; full UI CRUD and duplicate-click runtime oracle incomplete | 2026-07-28 | Dashboard UI CRUD<br>Disposable fixture ownership<br>Duplicate-click policy |
| SM-EDITOR-ERROR-SUPPORT | ErrorModal и обращение в поддержку | accepted | editor-error-support-flow.puml | flask-slider-webeditor<br>slider-web-editor | flask-slider-webeditor@12e1f35948f2f01ce0eb4f9743b53d42abf2c943<br>slider-web-editor@f9177ee544cc7ffc2c1069bb4490b8945bb2c3e5 | accepted olddev verification 2026-07-24 | 2026-07-28 | Dark-theme contrast oracle<br>Support submit endpoint/retry contract |
| SM-EDITOR-IMAGE-PLACEHOLDER | Режимы image placeholder | accepted | editor-image-placeholder-modes.puml | flask-slider-webeditor<br>slider-web-editor | flask-slider-webeditor@12e1f35948f2f01ce0eb4f9743b53d42abf2c943<br>slider-web-editor@f9177ee544cc7ffc2c1069bb4490b8945bb2c3e5 | accepted olddev verification 2026-07-24 | 2026-07-28 | Accepted retry policy for failed save<br>Task-neutral UI regression for replace, fit mode and reload |
| SM-EDITOR-OFFLINE-MEDIA | Offline media queue и reconnect | needs-refresh | editor-offline-media-queue.puml | flask-slider-webeditor<br>slider-web-editor | flask-slider-webeditor@12e1f35948f2f01ce0eb4f9743b53d42abf2c943<br>slider-web-editor@f9177ee544cc7ffc2c1069bb4490b8945bb2c3e5 | accepted known failure 2026-07-24; mandatory retest pending | 2026-07-28 | Accepted upload request-count oracle is absent<br>Clipboard requirement remains candidate |
| SM-EDITOR-PRESENTATION-PERSISTENCE | Сохранение и hydration презентации | needs-refresh | editor-presentation-persistence.puml | flask-slider-webeditor<br>slider-web-editor | flask-slider-webeditor@12e1f35948f2f01ce0eb4f9743b53d42abf2c943<br>slider-web-editor@f9177ee544cc7ffc2c1069bb4490b8945bb2c3e5 | Exact source flow; atomic product oracle for concurrent save/version recovery incomplete | 2026-07-28 | Concurrent save ordering<br>Unified autosave trigger contract<br>Version restore completion/read-back |
| SM-EDITOR-TEMPLATE | Lifecycle презентации и шаблона | accepted | editor-template-lifecycle.puml | flask-slider-webeditor<br>slider-ai-dashboard-frontend<br>slider-web-editor | flask-slider-webeditor@12e1f35948f2f01ce0eb4f9743b53d42abf2c943<br>slider-ai-dashboard-frontend@d06094c14f5782d43889c81e4219afbd3bbba551<br>slider-web-editor@f9177ee544cc7ffc2c1069bb4490b8945bb2c3e5 | accepted olddev verification 2026-07-24 | 2026-07-28 | Cross-repository UI regression<br>QA-owned template cleanup contract |
| SM-PPTX-JOB | PPTX import/export job lifecycle | needs-refresh | pptx-import-export-job.puml | flask-slider-webeditor<br>pptx-converter-service<br>slider-ai-dashboard-frontend | flask-slider-webeditor@12e1f35948f2f01ce0eb4f9743b53d42abf2c943<br>pptx-converter-service@38048bf9d5d0687180a99a5fbab12467faf36dd7<br>slider-ai-dashboard-frontend@d06094c14f5782d43889c81e4219afbd3bbba551 | Converter API contract accepted; dashboard artifact read-back and cleanup remain gaps | 2026-07-28 | Accepted polling performance budget<br>Dashboard artifact read-back<br>Safe cleanup strategy |

## Transitions

| Flow | Transition | Status | Disposition | Trigger | Guard | Handler/store | API | Persistence | Hydration/oracle | Error/race/cleanup |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-001 | accepted | AUTOMATED | открыть /dashboard/presentations | авторизация валидна | getPresentation query | GET /api/v1/dashboard/presentation?title=my | read-only list | hydration/render: cards/title/cover + pagination<br>oracle: TC-DASH-001/TC-DASHUI-001 | delayed query ждётся bounded assertion |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-002 | accepted | AUTOMATED | list success | response.success | query cache hydrate | GET response 200 | entity ids доступны test fixture | hydration/render: карточки отображены<br>oracle: TC-DASH-001 | duplicate ids в pages должны классифицироваться |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-003 | accepted | AUTOMATED | rename >50 или invalid type | validation fails | editable title/mutation validation | POST /api/v1/presentation/rename может вернуть 422 | исходный title сохранён | hydration/render: validation error, card unchanged<br>oracle: TC-DASH-010/011 | known 502 не маскировать как accepted result |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-004 | accepted | AUTOMATED | create from template | выбран доступный template | handleCreatePresentation | POST /api/rest_presentation, затем GET list | новый presentation_id | hydration/render: Editor route/card после read-back<br>oracle: TC-DASH-006..008/TC-DASHUI-003 | cleanup только disposable presentation |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-005 | accepted | AUTOMATED | submit valid title | 1..50 chars | rename mutation | POST /api/v1/presentation/rename -> GET list | title обновлён | hydration/render: card показывает новый title<br>oracle: TC-DASH-009/012 | stale cache не является persistence proof |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-006 | needs-refresh | TESTABILITY_GAP | duplicate card | source active и доступен | duplicatePresentation -> optimistic temp card | POST /api/v1/presentation/<id>/duplicate -> GET/read-back | новый id и copied slide structure | hydration/render: copy card replaces temp placeholder<br>oracle: TC-DASH-015..017 | temporary id удаляется после settlement |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-007 | needs-refresh | TESTABILITY_GAP | duplicate action повторена до ответа | first mutation pending | duplicate mutation state | возможны два POST duplicate | idempotency не определена | hydration/render: число copies проверяется read-back<br>oracle: TESTABILITY_GAP duplicate-click policy | удалить все QA-owned copies |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-008 | accepted | AUTOMATED | delete + confirm | disposable active presentation | deletePresentation mutation | DELETE /api/v1/dashboard/presentation/<id>, затем GET my/trash | membership перемещён в trash | hydration/render: card исчезает из my и видна в trash<br>oracle: TC-DASH-021/TC-DASHUI-006 | shared entity deletion OUT_OF_SCOPE_WITH_REASON |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-009 | accepted | AUTOMATED | restore | entity находится в trash | restorePresentation mutation | PUT /api/v1/dashboard/presentation/<id> -> GET my | active membership восстановлен | hydration/render: card возвращается<br>oracle: TC-DASH-022 | retry только после terminal error |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-010 | needs-refresh | TESTABILITY_GAP | backend/network error | mutation failed | mutation onError/query rollback | failed create/rename/duplicate/delete/restore | success не предполагается | hydration/render: temp entity removed/error visible<br>oracle: TESTABILITY_GAP unified UI error/retry | manual retry; no blind auto-retry |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-011 | accepted | AUTOMATED | success + reload/read-back | mutation settled | invalidate query -> getPresentation | GET list after mutation | server title/entity state | hydration/render: card reflects persisted state<br>oracle: TC-DASH-009 | eventual consistency bounded by query settlement |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-012 | accepted | AUTOMATED | test cleanup | all created ids QA-owned | delete/restore according fixture contract | DELETE/PUT + GET read-back | baseline membership restored | hydration/render: no residual QA cards<br>oracle: AUTOMATED fixture cleanup evidence | cleanup debt reported separately |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-001 | needs-refresh | TESTABILITY_GAP | invalid/oversized file | client validation fails | file handler -> error config | upload request отсутствует | invalid file не сохранён | hydration/render: ErrorModal above active popover<br>oracle: REQ-EDITOR-ERROR-LAYER-001/004 | temporary file selection очищается |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-002 | accepted | AUTOMATED | открыть Library popover/tree | Library context доступен | useLibraryExplorer.getTree | GET /api/v3/library/tree | до success не предполагается | hydration/render: Library popover остаётся открыт в pending state<br>oracle: TC-EDITOR-ERROR-LIBRARY-LAYER-001 setup | delayed response не закрывает Library context |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-003 | accepted | AUTOMATED | Library tree GET network/backend failure | getTree rejects; catch entered | useLibraryExplorer catch -> UiStore.showError({method: GET_TREE, path: getTree}) | failed GET /api/v3/library/tree | error context session-only | hydration/render: ErrorModal visible above Library popover<br>oracle: REQ-EDITOR-ERROR-LAYER-001; TC-EDITOR-ERROR-LIBRARY-LAYER-001 | console-only error без видимого modal является FAIL |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-004 | needs-refresh | TESTABILITY_GAP | duplicate same error event | modal уже открыт | ModalStore updates current error | новый support request отсутствует | один active error context | hydration/render: один доступный dialog/control set<br>oracle: TESTABILITY_GAP duplicate-event idempotency | stacked invisible dialogs запрещены как test oracle |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-005 | accepted | AUTOMATED | confirmation/close | visible accessible control | modal close action | network request отсутствует | source entity не меняется | hydration/render: пользователь возвращается в исходный popover<br>oracle: REQ-EDITOR-ERROR-LAYER-002/003 | focus return проверяется отдельно |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-006 | accepted | AUTOMATED | «Написать в поддержку» | error id/context доступен | ErrorModal -> SupportModal | до submit request отсутствует | error context передан форме | hydration/render: support form visible<br>oracle: REQ-EDITOR-ERROR-LAYER-006 | cancel должен вернуть исходную ошибку |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-007 | needs-refresh | TESTABILITY_GAP | submit support form | обязательные поля валидны | support submit handler | support request | ticket/message только после success | hydration/render: pending state<br>oracle: TESTABILITY_GAP exact endpoint/response | duplicate submit должен быть bounded |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-008 | needs-refresh | TESTABILITY_GAP | support network/backend error | request terminal failure | form keeps error context | failed support request | ticket creation не доказано | hydration/render: retry/no-retry decision visible<br>oracle: TESTABILITY_GAP support retry policy | не терять исходный error id |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-009 | accepted | AUTOMATED | cancel/back | исходный error context сохранён | close SupportModal -> ErrorModal/context | request отсутствует | session context очищается при final close | hydration/render: исходный context восстановлен<br>oracle: TC-EDITOR-ERROR-SUPPORT-CONTEXT-001 | reload очищает ephemeral modal state |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-010 | needs-refresh | TESTABILITY_GAP | reload/read-back | нет незавершённого submit | application hydration | обычные load requests | ErrorModal не является persisted product entity | hydration/render: editor открывается без stale dialog<br>oracle: TESTABILITY_GAP ephemeral-state reload | stale modal/context не переносится |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-011 | accepted | AUTOMATED | открыть 3D/Sketchfab и выполнить поиск | Sketchfab context и service key доступны | SketchfabPopoverContent.getModels | GET https://api.sketchfab.com/v3/search | поисковый запрос не создаёт product entity | hydration/render: Sketchfab popover остаётся открыт в pending state<br>oracle: TC-EDITOR-ERROR-3D-SKETCHFAB-001 setup | delayed response не закрывает Sketchfab context |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-012 | accepted | AUTOMATED | Sketchfab search 500/network failure | getModels rejects | UiStore.showError method=GET_MODELS path=getModels | failed GET https://api.sketchfab.com/v3/search | error context session-only | hydration/render: «Не удалось получить модели» visible above Sketchfab popover<br>oracle: REQ-EDITOR-ERROR-LAYER-005; TC-EDITOR-ERROR-3D-SKETCHFAB-001 | api.sketchfab.com failure ожидаем; другие 5xx являются FAIL |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-001 | needs-refresh | TESTABILITY_GAP | invalid/unsupported file | validation не пройдена | upload/replace handler прекращает flow | upload и save requests отсутствуют | item не изменён | hydration/render: placeholder остаётся пустым<br>oracle: validation rejection требует request ledger | temporary object URL очищается |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-002 | accepted | MANUAL | загрузка валидного изображения | выбран image placeholder | useLoadImage -> imageReplace -> ItemStore.updateValue | локальная mutation до save | media/crop поля в ItemStore | hydration/render: preview внутри прежней геометрии<br>oracle: REQ-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 | container width/height не меняются |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-003 | accepted | MANUAL | «Вмещение» | media доступно | ImageReplace -> imageReplace(isOriginalReplace=true) | network request не обязателен до save | isOriginalReplace=true + crop geometry | hydration/render: aria-pressed=true для «Вмещение»<br>oracle: TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 | repeated click сохраняет то же состояние |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-004 | accepted | MANUAL | «Обычная вставка» | media доступно | ImageReplace -> imageReplace(isOriginalReplace=false) | network request не обязателен до save | isOriginalReplace=false + recalculated crop | hydration/render: fill preview и aria-pressed<br>oracle: TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 | stale raster invalidated once |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-005 | accepted | MANUAL | возврат к «Вмещение» | та же media entity | imageReplace -> invalidateRasterFile -> action register | без duplicate upload до save | contain geometry повторно вычислена | hydration/render: исходный container сохранён<br>oracle: DEC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 | duplicate action должна быть idempotent по observable state |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-006 | accepted | MANUAL | save/autosave | media и mode сериализованы | getSaveObj -> savePresentation | при local media upload, затем POST /api/rest_presentation mode=set | media + crop + isOriginalReplace | hydration/render: UI остаётся доступен до terminal response<br>oracle: REQ-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 | ordered upload before presentation save |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-007 | needs-refresh | TESTABILITY_GAP | upload/save error | request exception либо success=false | savePresentation status=false | failed upload или POST mode=set | server read-back не доказан | hydration/render: local preview не является PASS<br>oracle: TESTABILITY_GAP retry policy | no implicit product retry; revoke unused local URL |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-008 | accepted | MANUAL | save success + reload | presentation_id известен | cleanIdb -> LoadSlidesStore.fetchPresentation | POST mode=get после mode=set | server payload содержит media и mode | hydration/render: тот же image, geometry и selected mode<br>oracle: TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 | bounded wait для delayed hydration |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-009 | accepted | MANUAL | cleanup/restore fixture | сохранён исходный payload | restore original item/presentation | POST mode=set, затем mode=get read-back | исходное состояние восстановлено | hydration/render: placeholder соответствует snapshot<br>oracle: MANUAL fixture evidence | cleanup failure сообщается отдельно |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-001 | accepted | AUTOMATED | network offline event | Editor открыт | GlobalStateStore.toggleOffline | health/save network unavailable | текущий local store не очищается | hydration/render: user-visible offline modal, работа доступна<br>oracle: REQ-EDITOR-ERROR-OFFLINE-001 | debug-only console не является oracle |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-002 | needs-refresh | TESTABILITY_GAP | invalid media drop | file validation fails | drop handler прекращает add | upload request отсутствует | queue/item не создаётся | hydration/render: user error без потери editor context<br>oracle: TESTABILITY_GAP для exact validation matrix | temporary local resource удаляется |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-003 | accepted | AUTOMATED | валидный image drop | браузер допускает local Blob URL | add media item -> ItemStore | offline upload не завершается | local media snapshot/IDB | hydration/render: изображение видно локально<br>oracle: REQ-EDITOR-OFFLINE-MEDIA-001 | local preview не доказывает server persistence |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-004 | accepted | AUTOMATED | reconnect + save | media остаётся local URL | getSaveObj -> syncUploadedMedia -> uploadLocalMedia | media upload до presentation save | ожидается server src | hydration/render: local item ждёт remote src<br>oracle: TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 | upload max attempts=3; лишние duplicate requests не приняты |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-005 | needs-refresh | TESTABILITY_GAP | upload transient failure | attempts < 3 | uploadLocalMedia retry | повтор media upload | server src ещё не подтверждён | hydration/render: local preview сохраняется<br>oracle: TESTABILITY_GAP retry/backoff/request count | после третьей попытки retry прекращается |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-006 | accepted | AUTOMATED | upload success | remote src не является local URL | syncUploadedMedia -> getSaveObj | POST /api/rest_presentation mode=set после upload | payload содержит remote media src | hydration/render: save terminal response<br>oracle: REQ-EDITOR-OFFLINE-MEDIA-001 | ordered request ledger обязателен |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-007 | accepted | AUTOMATED | upload/save exhausted or remote src absent | после reconnect server read-back не доказан | savePresentation returns false или local media обнуляется | failed upload/POST mode=set | известное отклонение accepted requirement | hydration/render: local image может скрывать failure<br>oracle: DEC-EDITOR-OFFLINE-MEDIA-PERSISTENCE-001 | no product PASS до обязательного retest |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-008 | accepted | AUTOMATED | reload/read-back | save success заявлен | LoadSlidesStore.fetchPresentation | POST /api/rest_presentation mode=get | payload должен содержать server src | hydration/render: image остаётся после reload<br>oracle: TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 | flow needs-refresh пока known failure не закрыт |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-009 | needs-refresh | MANUAL | restore disposable fixture | исходный payload сохранён | restore presentation snapshot | POST mode=set -> mode=get | test media удалена | hydration/render: исходный slide восстановлен<br>oracle: MANUAL cleanup evidence | cleanup debt отделяется от product result |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-001 | accepted | AUTOMATED | открыть Editor/reload | route parsed | LoadSlidesStore.fetchPresentation | POST /api/rest_presentation mode=get | read presentation payload | hydration/render: status PENDING<br>oracle: TC-DASH-012/017 | delayed response не считать empty presentation |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-002 | needs-refresh | TESTABILITY_GAP | presentation_id отсутствует или 0 | new route | setIsNewPresentation -> initNewPresentation | GET отсутствует до save | entity ещё не создана | hydration/render: blank slide initialized<br>oracle: source behavior; product creation oracle требует отдельный flow | abandoned new entity не оставляет server artifact |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-003 | needs-refresh | TESTABILITY_GAP | mode=get success | response structure valid | handlePresentationResponse -> stores | POST mode=get response | server payload loaded | hydration/render: status SUCCESS, slides/items render<br>oracle: TC-DASH-017 structure read-back | isRefetch/wasOffline ветви классифицировать |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-004 | needs-refresh | TESTABILITY_GAP | user edit/autosave event | Editor writable | SlideStore actionStack update | request ещё не отправлен | local state dirty | hydration/render: optimistic edit visible<br>oracle: TESTABILITY_GAP atomic autosave trigger matrix | duplicate events may coalesce |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-005 | needs-refresh | TESTABILITY_GAP | savePresentation | не /rest/preview | getSaveObj serializes settings/slides/items | до serialization network отсутствует | normalized mode=set payload | hydration/render: current UI retained<br>oracle: source behavior, needs-refresh product oracle | invalid local fields normalized or rejected |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-006 | accepted | AUTOMATED | local media detected | isLocalImageUrl(media) | syncUploadedMedia/uploadLocalMedia(max 3) -> exportPresentation | media upload, затем POST /api/rest_presentation mode=set | remote src replaces local URL в payload | hydration/render: local preview remains until terminal response<br>oracle: REQ-EDITOR-OFFLINE-MEDIA-001 where applicable | exhausted upload must not claim persisted media |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-007 | accepted | AUTOMATED | payload ready without local media | getSaveObj complete | exportPresentation | POST /api/rest_presentation mode=set | api/slides/items/groupedItems/settings | hydration/render: pending save state<br>oracle: TC-DASH-012 | concurrent request ordering has TESTABILITY_GAP |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-008 | accepted | AUTOMATED | save success | response.success + presentation_id | cleanIdb -> GlobalSettingsStore.setId -> history.replaceState | POST mode=set response | server id/current payload | hydration/render: route gains presentation_id<br>oracle: TC-DASH-012 | stale response race не имеет accepted oracle |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-009 | needs-refresh | TESTABILITY_GAP | network/backend error | exception либо success=false | savePresentation returns status=false | failed POST mode=set | server commit неизвестен до read-back | hydration/render: local UI не является PASS<br>oracle: TESTABILITY_GAP retry/no-retry and reconciliation | explicit reload/read-back before retry |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-010 | needs-refresh | TESTABILITY_GAP | type/structure load error | normal payload invalid | loadLastAvailablePres | GET versions -> GET version/detail in order | candidate historical version | hydration/render: first parseable version loaded<br>oracle: source behavior; runtime recovery oracle missing | all versions invalid -> ErrorModal |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-011 | needs-refresh | TESTABILITY_GAP | parseable version found | handlePresentationResponse succeeds | versionRestore fire-and-catch | POST /api/v1/presentation/version/restore | restored version requested | hydration/render: recovered slides visible<br>oracle: TESTABILITY_GAP restore completion/read-back | eventual consistency must be verified by reload |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-012 | needs-refresh | MANUAL | cleanup/restore baseline | original payload/version captured | POST baseline mode=set or version restore | restore -> mode=get read-back | fixture baseline | hydration/render: reload equals baseline observable state<br>oracle: MANUAL/fixture cleanup evidence | cleanup failure is separate debt |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-001 | accepted | MANUAL | Dashboard «Новый шаблон» | пользователь авторизован | dashboard action -> Editor new-template state | none; route entry до первого save | entity ещё отсутствует | hydration/render: edit_pres?type_presentation=template<br>oracle: TC-TEMPLATE-CREATE-NEW-001 route entry | уход до save не создаёт template entity |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-002 | needs-refresh | TESTABILITY_GAP | «Сохранить как шаблон» | открыта сохранённая presentation | checkAndExecuteCreateTemplate -> saveAsTemplate | mutation ещё не отправлена | без изменений до успешной validation | hydration/render: остаётся edit_pres<br>oracle: REQ-TEMPLATE-CREATION-FLOW-001 | invalid/empty payload rejection требует отдельного oracle |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-003 | accepted | MANUAL | validation success | save object сформирован | saveAsTemplate -> getSaveObj | saveAsTemplate, затем POST /api/rest_presentation mode=set | template identity + presentation_id | hydration/render: ожидание ответа<br>oracle: TC-TEMPLATE-SAVE-AS-RELOAD-001 | повторный click блокировать либо классифицировать отдельно |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-004 | accepted | MANUAL | backend success | response.success и presentation_id | GlobalSettingsStore.setId -> replacePresUrlWithTemplateUrl | ответ POST mode=set | entity остаётся template | hydration/render: route edit_web_template без type_presentation<br>oracle: DEC-TEMPLATE-CREATION-FLOW-001 | stale response не должен вернуть presentation route |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-005 | needs-refresh | TESTABILITY_GAP | network/backend error | response unsuccessful либо exception | savePresentation возвращает status=false | failed POST /api/rest_presentation | успешная запись не доказана | hydration/render: route не является oracle сохранения<br>oracle: TESTABILITY_GAP для retry policy | auto-retry не принят; пользовательский retry требует fixture |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-006 | needs-refresh | TESTABILITY_GAP | явный повтор save | пользователь подтвердил retry; данные не менялись | повторный saveAsTemplate/getSaveObj | повторный POST mode=set | idempotency template entity не доказана | hydration/render: один template после read-back — требуемый probe<br>oracle: TESTABILITY_GAP duplicate/idempotency | удалить duplicate только при QA-owned fixture |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-007 | accepted | MANUAL | reload | URL содержит presentation_id | LoadSlidesStore.fetchPresentation | POST /api/rest_presentation mode=get | читается та же template entity | hydration/render: isTemplate + edit_web_template<br>oracle: TC-TEMPLATE-SAVE-AS-RELOAD-001 | delayed hydration ожидается до terminal load status |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-008 | accepted | MANUAL | выход в Dashboard | save завершён | backToHome | GET dashboard templates при hydration | template доступен по тому же id | hydration/render: /dashboard/templates?tab=my<br>oracle: TC-TEMPLATE-CREATE-NEW-001 | eventual consistency измеряется bounded wait, не sleep без oracle |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-009 | needs-refresh | OUT_OF_SCOPE_WITH_REASON | завершение теста | entity принадлежит QA fixture | template delete action | delete template endpoint только по fixture contract | QA entity удалена | hydration/render: read-back списка без id<br>oracle: TG-TMPL-001 | shared template deletion OUT_OF_SCOPE_WITH_REASON |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-010 | accepted | MANUAL | первый save нового шаблона | new-template state и валидный save object | savePresentation/getSaveObj | POST /api/rest_presentation mode=set | новая entity с isTemplate и presentation_id | hydration/render: ожидание ответа перед template route<br>oracle: TC-TEMPLATE-CREATE-NEW-001 persistence/read-back | cleanup разрешён только для QA-owned entity |
| SM-PPTX-JOB | TR-PPTX-JOB-001 | needs-refresh | MANUAL | Dashboard import/file select | user authenticated | ImportPresentation/dropzone stores File | request ещё не отправлен | local selection only | hydration/render: filename/progress UI<br>oracle: TC-DASHUI-008 | replace selection revokes prior local state |
| SM-PPTX-JOB | TR-PPTX-JOB-002 | accepted | AUTOMATED | invalid MIME/body/zip или boundary fixture | client/service validation fails | handleFile или convert route validation | POST /pptx_to_web/api/convert returns 400/validation error | Redis job/result не создаётся | hydration/render: error visible; no dashboard card<br>oracle: TC-PPTX-005/006/013, TC-DASHUI-009/010 | uploaded temp file absent/deleted |
| SM-PPTX-JOB | TR-PPTX-JOB-003 | accepted | AUTOMATED | valid PPTX submit | Bearer token + PPTX Content-Type | ImportPresentation -> converter /api/convert | POST convert binary body, optional x-title | new uid + Redis Pending with TTL | hydration/render: upload/progress pending<br>oracle: TC-PPTX-001..003 | temp source path deleted in finally |
| SM-PPTX-JOB | TR-PPTX-JOB-004 | accepted | AUTOMATED | missing/invalid authorization | checkAuthorized != 200 | convert rejects request | POST convert returns 401; status/confirm auth validation 400 by deployed contract | job state unavailable | hydration/render: auth error<br>oracle: TC-PPTX-007/015/016 | no status disclosure without auth |
| SM-PPTX-JOB | TR-PPTX-JOB-005 | accepted | AUTOMATED | convert accepted | valid zip and no conflicting active job | setProcessingStatus(Pending) -> processPromise | POST response success + uid | Redis user record {uid,pending,time} | hydration/render: poll scheduled<br>oracle: TC-PPTX-001 | source saved only when worker concurrency full |
| SM-PPTX-JOB | TR-PPTX-JOB-006 | needs-refresh | TESTABILITY_GAP | duplicate upload while active | current status active/outdated policy | getProcessingStatus + expireTime | POST convert returns 429 | existing job retained | hydration/render: retry timing exposed by error<br>oracle: AUTO-014 / TESTABILITY_GAP performance budget | no blind retry; retry after explicit bounded policy |
| SM-PPTX-JOB | TR-PPTX-JOB-007 | accepted | AUTOMATED | worker pre-processing callback | queued prom starts | loadPptx callback -> setProcessingStatus(Processing) | GET status polling observes processing | Redis Processing | hydration/render: progress continues<br>oracle: TC-PPTX-001 | polling interval configurable; no unbounded loop |
| SM-PPTX-JOB | TR-PPTX-JOB-008 | accepted | AUTOMATED | status poll before terminal result | status pending/processing | getProcessingStatus/getResult | GET /pptx_to_web/api/status | status record unchanged | hydration/render: current status rendered<br>oracle: TC-PPTX-001/AUTO-014 | timeout/429 classified, not product FAIL |
| SM-PPTX-JOB | TR-PPTX-JOB-009 | accepted | AUTOMATED | loadPptx success + result saved | stored result readable | saveResult -> setProcessingStatus(Done) | next GET status returns done + content | serialized content + hasErrors + TTL | hydration/render: data.content.slides available<br>oracle: TB-PPTX-001/TC-PPTX-001 | Done without result falls back to processing |
| SM-PPTX-JOB | TR-PPTX-JOB-010 | accepted | AUTOMATED | converter exception | loadPptx rejects | setProcessingStatus(Failed) + alert/log | GET status returns failed | failed status; failed source may be retained operationally | hydration/render: terminal error<br>oracle: TC-PPTX-005/006 | no implicit retry; new explicit upload creates new uid |
| SM-PPTX-JOB | TR-PPTX-JOB-011 | accepted | AUTOMATED | status with absent/foreign/stale uid | not-found или outdated | getProcessingStatus | GET status returns 404 | unrelated job not exposed | hydration/render: terminal missing state<br>oracle: TC-PPTX-008..010 | user isolation preserved |
| SM-PPTX-JOB | TR-PPTX-JOB-012 | accepted | AUTOMATED | consumer read complete | uid matches current record | confirm-read | POST /pptx_to_web/api/confirm-read | Redis status/result/hasErrors deleted | hydration/render: success response<br>oracle: TC-PPTX-011/014 | repeated confirm is idempotent 200 or accepted 404 contract |
| SM-PPTX-JOB | TR-PPTX-JOB-013 | needs-refresh | TESTABILITY_GAP | Dashboard expects created presentation | conversion content accepted | dashboard import consumption chain | dashboard artifact create/read-back endpoint order not proven here | created presentation identity not fully traced | hydration/render: card appearance requires UI read-back<br>oracle: GAP-PPTX-001/TC-DASHUI-008 | TESTABILITY_GAP, flow status needs-refresh |
| SM-PPTX-JOB | TR-PPTX-JOB-014 | needs-refresh | TESTABILITY_GAP | cleanup/restore | created artifact id known and QA-owned | dashboard delete/restore strategy | cleanup endpoint + GET list read-back | no residual QA artifact | hydration/render: baseline dashboard list<br>oracle: TG-PPTX-001 | unknown artifact id blocks destructive cleanup |

## Functional layers

| Flow | Functional layer |
| --- | --- |
| SM-DASHBOARD-PRESENTATION | dashboard |
| SM-DASHBOARD-PRESENTATION | presentations |
| SM-DASHBOARD-PRESENTATION | templates |
| SM-EDITOR-ERROR-SUPPORT | editor |
| SM-EDITOR-ERROR-SUPPORT | error-handling |
| SM-EDITOR-ERROR-SUPPORT | support |
| SM-EDITOR-IMAGE-PLACEHOLDER | editor |
| SM-EDITOR-IMAGE-PLACEHOLDER | media |
| SM-EDITOR-IMAGE-PLACEHOLDER | templates |
| SM-EDITOR-OFFLINE-MEDIA | editor |
| SM-EDITOR-OFFLINE-MEDIA | media |
| SM-EDITOR-OFFLINE-MEDIA | resilience |
| SM-EDITOR-PRESENTATION-PERSISTENCE | editor |
| SM-EDITOR-PRESENTATION-PERSISTENCE | persistence |
| SM-EDITOR-PRESENTATION-PERSISTENCE | recovery |
| SM-EDITOR-TEMPLATE | dashboard |
| SM-EDITOR-TEMPLATE | editor |
| SM-EDITOR-TEMPLATE | templates |
| SM-PPTX-JOB | conversion |
| SM-PPTX-JOB | dashboard |
| SM-PPTX-JOB | jobs |
| SM-PPTX-JOB | pptx |

## Search aliases

| Flow | Alias / keyword |
| --- | --- |
| SM-EDITOR-ERROR-SUPPORT | ErrorModal SupportModal |
| SM-EDITOR-ERROR-SUPPORT | UiStore.showError GET_TREE |
| SM-EDITOR-ERROR-SUPPORT | error modal support modal |
| SM-EDITOR-OFFLINE-MEDIA | media queue save reload read-back |
| SM-EDITOR-OFFLINE-MEDIA | offline image persists after reconnect |
| SM-EDITOR-OFFLINE-MEDIA | offline media reconnect persistence |

## Endpoints

| Flow | Transition | Endpoint |
| --- | --- | --- |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-001 | GET /api/v1/dashboard/presentation?title=my |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-002 | GET /api/v1/dashboard/presentation?title=my |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-003 | POST /api/v1/presentation/rename |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-004 | POST /api/rest_presentation |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-005 | POST /api/v1/presentation/rename |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-006 | POST /api/v1/presentation/<id>/duplicate |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-007 | POST /api/v1/presentation/<id>/duplicate |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-008 | DELETE /api/v1/dashboard/presentation/<id> |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-009 | PUT /api/v1/dashboard/presentation/<id> |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-010 | feature-specific failed mutation |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-011 | GET /api/v1/dashboard/presentation?title=my |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-001 | none: client validation blocks upload |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-002 | GET /api/v3/library/tree |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-003 | failed GET /api/v3/library/tree |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-004 | none: session modal state |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-007 | support submit endpoint not traced |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-008 | support submit endpoint not traced |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-010 | none: ephemeral modal reload |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-011 | GET https://api.sketchfab.com/v3/search |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-012 | GET https://api.sketchfab.com/v3/search |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-001 | none: client-side file validation |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-006 | POST /api/rest_presentation mode=set |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-007 | POST /api/rest_presentation mode=set |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-008 | POST /api/rest_presentation mode=get |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-009 | POST /api/rest_presentation mode=set -> mode=get |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-002 | none: client-side file validation |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-006 | POST /api/rest_presentation mode=set |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-008 | POST /api/rest_presentation mode=get |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-009 | POST /api/rest_presentation mode=set -> mode=get |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-001 | POST /api/rest_presentation mode=get |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-002 | none until first save |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-003 | POST /api/rest_presentation mode=get |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-004 | none: local action queue |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-005 | none: local serialization |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-006 | media upload -> POST /api/rest_presentation mode=set |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-007 | POST /api/rest_presentation mode=set |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-008 | POST /api/rest_presentation mode=set |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-009 | POST /api/rest_presentation mode=set |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-010 | GET /api/v1/presentation/versions -> version/detail |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-011 | POST /api/v1/presentation/version/restore |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-012 | POST /api/rest_presentation mode=set -> mode=get |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-001 | none: route entry before first save |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-002 | none: client-side validation |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-003 | POST /api/rest_presentation mode=set |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-005 | POST /api/rest_presentation mode=set |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-006 | POST /api/rest_presentation mode=set |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-007 | POST /api/rest_presentation mode=get |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-008 | GET /api/v1/dashboard/templates |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-009 | template cleanup endpoint not approved for shared data |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-010 | POST /api/rest_presentation mode=set |
| SM-PPTX-JOB | TR-PPTX-JOB-002 | POST /pptx_to_web/api/convert |
| SM-PPTX-JOB | TR-PPTX-JOB-003 | POST /pptx_to_web/api/convert |
| SM-PPTX-JOB | TR-PPTX-JOB-004 | POST /pptx_to_web/api/convert; GET status; POST confirm-read |
| SM-PPTX-JOB | TR-PPTX-JOB-005 | POST /pptx_to_web/api/convert |
| SM-PPTX-JOB | TR-PPTX-JOB-006 | POST /pptx_to_web/api/convert |
| SM-PPTX-JOB | TR-PPTX-JOB-007 | GET /pptx_to_web/api/status |
| SM-PPTX-JOB | TR-PPTX-JOB-008 | GET /pptx_to_web/api/status |
| SM-PPTX-JOB | TR-PPTX-JOB-009 | GET /pptx_to_web/api/status |
| SM-PPTX-JOB | TR-PPTX-JOB-010 | GET /pptx_to_web/api/status |
| SM-PPTX-JOB | TR-PPTX-JOB-011 | GET /pptx_to_web/api/status |
| SM-PPTX-JOB | TR-PPTX-JOB-012 | POST /pptx_to_web/api/confirm-read |
| SM-PPTX-JOB | TR-PPTX-JOB-014 | dashboard artifact cleanup endpoint not established |

## Requirements

| Flow | Transition | Requirement |
| --- | --- | --- |
| SM-DASHBOARD-PRESENTATION |  | TB-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-001 | TB-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-002 | TB-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-003 | TB-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-004 | TB-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-005 | TB-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-006 | TB-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-008 | TB-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-009 | TB-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-011 | TB-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-012 | TB-DASH-001 |
| SM-EDITOR-ERROR-SUPPORT |  | REQ-EDITOR-ERROR-LAYER-001 |
| SM-EDITOR-ERROR-SUPPORT |  | REQ-EDITOR-ERROR-LAYER-002 |
| SM-EDITOR-ERROR-SUPPORT |  | REQ-EDITOR-ERROR-LAYER-003 |
| SM-EDITOR-ERROR-SUPPORT |  | REQ-EDITOR-ERROR-LAYER-004 |
| SM-EDITOR-ERROR-SUPPORT |  | REQ-EDITOR-ERROR-LAYER-005 |
| SM-EDITOR-ERROR-SUPPORT |  | REQ-EDITOR-ERROR-LAYER-006 |
| SM-EDITOR-ERROR-SUPPORT |  | REQ-EDITOR-ERROR-LAYER-007 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-001 | REQ-EDITOR-ERROR-LAYER-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-001 | REQ-EDITOR-ERROR-LAYER-004 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-002 | REQ-EDITOR-ERROR-LAYER-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-003 | REQ-EDITOR-ERROR-LAYER-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-005 | REQ-EDITOR-ERROR-LAYER-002 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-005 | REQ-EDITOR-ERROR-LAYER-003 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-006 | REQ-EDITOR-ERROR-LAYER-006 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-009 | REQ-EDITOR-ERROR-LAYER-003 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-009 | REQ-EDITOR-ERROR-LAYER-006 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-011 | REQ-EDITOR-ERROR-LAYER-005 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-012 | REQ-EDITOR-ERROR-LAYER-005 |
| SM-EDITOR-IMAGE-PLACEHOLDER |  | REQ-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-002 | REQ-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-003 | REQ-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-004 | REQ-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-005 | REQ-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-006 | REQ-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-008 | REQ-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-009 | REQ-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-OFFLINE-MEDIA |  | REQ-EDITOR-ERROR-OFFLINE-001 |
| SM-EDITOR-OFFLINE-MEDIA |  | REQ-EDITOR-OFFLINE-MEDIA-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-001 | REQ-EDITOR-ERROR-OFFLINE-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-003 | REQ-EDITOR-OFFLINE-MEDIA-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-004 | REQ-EDITOR-OFFLINE-MEDIA-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-006 | REQ-EDITOR-OFFLINE-MEDIA-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-007 | REQ-EDITOR-OFFLINE-MEDIA-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-008 | REQ-EDITOR-OFFLINE-MEDIA-001 |
| SM-EDITOR-PRESENTATION-PERSISTENCE |  | REQ-EDITOR-OFFLINE-MEDIA-001 |
| SM-EDITOR-PRESENTATION-PERSISTENCE |  | TB-DASH-001 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-001 | TB-DASH-001 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-003 | TB-DASH-001 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-006 | REQ-EDITOR-OFFLINE-MEDIA-001 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-007 | TB-DASH-001 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-008 | TB-DASH-001 |
| SM-EDITOR-TEMPLATE |  | REQ-TEMPLATE-CREATION-FLOW-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-001 | REQ-TEMPLATE-CREATION-FLOW-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-003 | REQ-TEMPLATE-CREATION-FLOW-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-004 | REQ-TEMPLATE-CREATION-FLOW-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-007 | REQ-TEMPLATE-CREATION-FLOW-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-008 | REQ-TEMPLATE-CREATION-FLOW-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-010 | REQ-TEMPLATE-CREATION-FLOW-001 |
| SM-PPTX-JOB |  | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-001 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-002 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-003 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-004 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-005 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-006 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-007 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-008 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-009 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-010 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-011 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-012 | TB-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-013 | TB-PPTX-001 |

## Test cases

| Flow | Transition | Test case |
| --- | --- | --- |
| SM-DASHBOARD-PRESENTATION |  | TC-DASH-001 |
| SM-DASHBOARD-PRESENTATION |  | TC-DASH-006..022 |
| SM-DASHBOARD-PRESENTATION |  | TC-DASHUI-001 |
| SM-DASHBOARD-PRESENTATION |  | TC-DASHUI-003..006 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-001 | TC-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-001 | TC-DASHUI-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-002 | TC-DASH-001 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-003 | TC-DASH-010 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-003 | TC-DASH-011 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-004 | TC-DASH-006..008 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-004 | TC-DASHUI-003 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-005 | TC-DASH-009 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-005 | TC-DASH-012 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-006 | TC-DASH-015..017 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-008 | TC-DASH-021 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-008 | TC-DASHUI-006 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-009 | TC-DASH-022 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-011 | TC-DASH-009 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-012 | TC-DASH-021 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-012 | TC-DASH-022 |
| SM-EDITOR-ERROR-SUPPORT |  | TC-EDITOR-ERROR-3D-SKETCHFAB-001 |
| SM-EDITOR-ERROR-SUPPORT |  | TC-EDITOR-ERROR-CONFIRM-CONTROL-001 |
| SM-EDITOR-ERROR-SUPPORT |  | TC-EDITOR-ERROR-DARK-THEME-001 |
| SM-EDITOR-ERROR-SUPPORT |  | TC-EDITOR-ERROR-INVALID-UPLOAD-BLOCKED-001 |
| SM-EDITOR-ERROR-SUPPORT |  | TC-EDITOR-ERROR-LIBRARY-LAYER-001 |
| SM-EDITOR-ERROR-SUPPORT |  | TC-EDITOR-ERROR-RETURN-CONTEXT-001 |
| SM-EDITOR-ERROR-SUPPORT |  | TC-EDITOR-ERROR-SUPPORT-CONTEXT-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-001 | TC-EDITOR-ERROR-INVALID-UPLOAD-BLOCKED-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-002 | TC-EDITOR-ERROR-LIBRARY-LAYER-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-003 | TC-EDITOR-ERROR-LIBRARY-LAYER-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-005 | TC-EDITOR-ERROR-CONFIRM-CONTROL-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-005 | TC-EDITOR-ERROR-RETURN-CONTEXT-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-006 | TC-EDITOR-ERROR-SUPPORT-CONTEXT-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-009 | TC-EDITOR-ERROR-RETURN-CONTEXT-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-009 | TC-EDITOR-ERROR-SUPPORT-CONTEXT-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-011 | TC-EDITOR-ERROR-3D-SKETCHFAB-001 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-012 | TC-EDITOR-ERROR-3D-SKETCHFAB-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER |  | TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-002 | TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-003 | TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-004 | TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-005 | TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-006 | TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-008 | TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-009 | TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| SM-EDITOR-OFFLINE-MEDIA |  | TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-001 | TC-EDITOR-OFFLINE-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-003 | TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-004 | TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-005 | TC-EDITOR-OFFLINE-UPLOAD-COUNT-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-006 | TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-007 | TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-008 | TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-009 | TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 |
| SM-EDITOR-PRESENTATION-PERSISTENCE |  | TC-DASH-012 |
| SM-EDITOR-PRESENTATION-PERSISTENCE |  | TC-DASH-017 |
| SM-EDITOR-PRESENTATION-PERSISTENCE |  | TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-001 | TC-DASH-012 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-001 | TC-DASH-017 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-003 | TC-DASH-017 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-006 | TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-007 | TC-DASH-012 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-008 | TC-DASH-012 |
| SM-EDITOR-TEMPLATE |  | TC-TEMPLATE-CREATE-NEW-001 |
| SM-EDITOR-TEMPLATE |  | TC-TEMPLATE-SAVE-AS-RELOAD-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-001 | TC-TEMPLATE-CREATE-NEW-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-003 | TC-TEMPLATE-SAVE-AS-RELOAD-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-004 | TC-TEMPLATE-SAVE-AS-RELOAD-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-007 | TC-TEMPLATE-SAVE-AS-RELOAD-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-008 | TC-TEMPLATE-CREATE-NEW-001 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-010 | TC-TEMPLATE-CREATE-NEW-001 |
| SM-PPTX-JOB |  | TC-DASHUI-008..010 |
| SM-PPTX-JOB |  | TC-PPTX-001..016 |
| SM-PPTX-JOB | TR-PPTX-JOB-001 | TC-DASHUI-008 |
| SM-PPTX-JOB | TR-PPTX-JOB-002 | TC-DASHUI-009 |
| SM-PPTX-JOB | TR-PPTX-JOB-002 | TC-DASHUI-010 |
| SM-PPTX-JOB | TR-PPTX-JOB-002 | TC-PPTX-005 |
| SM-PPTX-JOB | TR-PPTX-JOB-002 | TC-PPTX-006 |
| SM-PPTX-JOB | TR-PPTX-JOB-002 | TC-PPTX-013 |
| SM-PPTX-JOB | TR-PPTX-JOB-003 | TC-PPTX-001..003 |
| SM-PPTX-JOB | TR-PPTX-JOB-004 | TC-PPTX-007 |
| SM-PPTX-JOB | TR-PPTX-JOB-004 | TC-PPTX-015 |
| SM-PPTX-JOB | TR-PPTX-JOB-004 | TC-PPTX-016 |
| SM-PPTX-JOB | TR-PPTX-JOB-005 | TC-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-006 | TC-PPTX-012 |
| SM-PPTX-JOB | TR-PPTX-JOB-007 | TC-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-008 | TC-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-009 | TC-PPTX-001 |
| SM-PPTX-JOB | TR-PPTX-JOB-010 | TC-PPTX-005 |
| SM-PPTX-JOB | TR-PPTX-JOB-010 | TC-PPTX-006 |
| SM-PPTX-JOB | TR-PPTX-JOB-011 | TC-PPTX-008..010 |
| SM-PPTX-JOB | TR-PPTX-JOB-012 | TC-PPTX-011 |
| SM-PPTX-JOB | TR-PPTX-JOB-012 | TC-PPTX-014 |
| SM-PPTX-JOB | TR-PPTX-JOB-013 | TC-DASHUI-008 |

## Automation nodes

| Flow | Transition | Automation node |
| --- | --- | --- |
| SM-DASHBOARD-PRESENTATION |  | tests/test_create_presentation.py::test_create_presentation_from_template_prepared_json |
| SM-DASHBOARD-PRESENTATION |  | tests/test_dashboard.py::test_get_my_presentations |
| SM-DASHBOARD-PRESENTATION |  | tests/test_delete_presentation.py::test_delete_presentation_moves_to_trash |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-001 | tests/test_dashboard.py::test_get_my_presentations |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-001 | tests/ui/test_editor_smoke.py::test_dashboard_lists_presentations[chromium] |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-002 | tests/test_dashboard.py::test_get_my_presentations |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-003 | tests/test_presentation_name_length.py::test_rename_dashboard_invalid_type_should_be_422 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-003 | tests/test_presentation_name_length.py::test_rename_dashboard_too_long |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-004 | tests/test_create_presentation.py::test_create_presentation_from_template_prepared_json |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-005 | tests/test_rename_presentation.py::test_rename_presentation_dashboard_and_editor |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-008 | tests/test_delete_presentation.py::test_delete_presentation_moves_to_trash |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-009 | tests/test_dashboard.py::test_restore_presentation |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-011 | tests/test_rename_presentation.py::test_rename_presentation_dashboard_and_editor |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-012 | tests/test_dashboard.py::test_restore_presentation |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-012 | tests/test_delete_presentation.py::test_delete_presentation_moves_to_trash |
| SM-EDITOR-ERROR-SUPPORT |  | tests/ui/test_editor_error_modal_behavior.py::test_editor_error_support_modal_prefills_error_id_and_returns_to_error[chromium] |
| SM-EDITOR-ERROR-SUPPORT |  | tests/ui/test_editor_error_modal_behavior.py::test_editor_library_get_tree_error_is_visible_above_library_popover[chromium] |
| SM-EDITOR-ERROR-SUPPORT |  | tests/ui/test_editor_error_modal_behavior.py::test_editor_sketchfab_search_500_is_visible_to_user[chromium] |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-002 | tests/ui/test_editor_error_modal_behavior.py::test_editor_library_get_tree_error_is_visible_above_library_popover[chromium] |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-003 | tests/ui/test_editor_error_modal_behavior.py::test_editor_library_get_tree_error_is_visible_above_library_popover[chromium] |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-005 | tests/ui/test_editor_error_modal_behavior.py::test_editor_error_support_modal_prefills_error_id_and_returns_to_error[chromium] |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-006 | tests/ui/test_editor_error_modal_behavior.py::test_editor_error_support_modal_prefills_error_id_and_returns_to_error[chromium] |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-009 | tests/ui/test_editor_error_modal_behavior.py::test_editor_error_support_modal_prefills_error_id_and_returns_to_error[chromium] |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-011 | tests/ui/test_editor_error_modal_behavior.py::test_editor_sketchfab_search_500_is_visible_to_user[chromium] |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-012 | tests/ui/test_editor_error_modal_behavior.py::test_editor_sketchfab_search_500_is_visible_to_user[chromium] |
| SM-EDITOR-OFFLINE-MEDIA |  | tests/ui/test_editor_error_modal_behavior.py::test_editor_offline_connection_warning_allows_continuing_work[chromium] |
| SM-EDITOR-OFFLINE-MEDIA |  | tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-drop] |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-001 | tests/ui/test_editor_error_modal_behavior.py::test_editor_offline_connection_warning_allows_continuing_work[chromium] |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-003 | tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-drop] |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-004 | tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-drop] |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-006 | tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-drop] |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-007 | tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-drop] |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-008 | tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-drop] |
| SM-EDITOR-PRESENTATION-PERSISTENCE |  | tests/test_rename_presentation.py::test_rename_presentation_dashboard_and_editor |
| SM-EDITOR-PRESENTATION-PERSISTENCE |  | tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-drop] |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-001 | tests/test_rename_presentation.py::test_rename_presentation_dashboard_and_editor |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-006 | tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-drop] |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-007 | tests/test_rename_presentation.py::test_rename_presentation_dashboard_and_editor |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-008 | tests/test_rename_presentation.py::test_rename_presentation_dashboard_and_editor |
| SM-PPTX-JOB |  | tests/test_pptx_convert.py::test_pptx_convert_valid |
| SM-PPTX-JOB |  | tests/test_pptx_convert_boundary.py::test_pptx_confirm_read_repeated |
| SM-PPTX-JOB |  | tests/test_pptx_convert_extended.py::test_pptx_status_nonexistent_uid |
| SM-PPTX-JOB | TR-PPTX-JOB-002 | tests/test_pptx_convert.py::test_pptx_convert_invalid |
| SM-PPTX-JOB | TR-PPTX-JOB-002 | tests/test_pptx_convert_boundary.py::test_pptx_convert_empty_file |
| SM-PPTX-JOB | TR-PPTX-JOB-003 | tests/test_pptx_convert.py::test_pptx_convert_valid |
| SM-PPTX-JOB | TR-PPTX-JOB-004 | tests/test_pptx_convert_extended.py::test_pptx_confirm_no_auth |
| SM-PPTX-JOB | TR-PPTX-JOB-004 | tests/test_pptx_convert_extended.py::test_pptx_convert_no_auth |
| SM-PPTX-JOB | TR-PPTX-JOB-004 | tests/test_pptx_convert_extended.py::test_pptx_status_no_auth |
| SM-PPTX-JOB | TR-PPTX-JOB-005 | tests/test_pptx_convert.py::test_pptx_convert_valid |
| SM-PPTX-JOB | TR-PPTX-JOB-006 | tests/test_pptx_convert_extended.py::test_pptx_upload_same_file_twice |
| SM-PPTX-JOB | TR-PPTX-JOB-007 | tests/test_pptx_convert.py::test_pptx_convert_valid |
| SM-PPTX-JOB | TR-PPTX-JOB-008 | tests/test_pptx_convert.py::test_pptx_convert_valid |
| SM-PPTX-JOB | TR-PPTX-JOB-009 | tests/test_pptx_convert.py::test_pptx_convert_valid |
| SM-PPTX-JOB | TR-PPTX-JOB-010 | tests/test_pptx_convert.py::test_pptx_convert_invalid |
| SM-PPTX-JOB | TR-PPTX-JOB-010 | tests/test_pptx_convert_extended.py::test_pptx_convert_fake_file |
| SM-PPTX-JOB | TR-PPTX-JOB-011 | tests/test_pptx_convert_extended.py::test_pptx_status_nonexistent_uid |
| SM-PPTX-JOB | TR-PPTX-JOB-011 | tests/test_pptx_convert_extended.py::test_pptx_status_other_user_uid |
| SM-PPTX-JOB | TR-PPTX-JOB-012 | tests/test_pptx_convert_boundary.py::test_pptx_confirm_read_repeated |
| SM-PPTX-JOB | TR-PPTX-JOB-012 | tests/test_pptx_convert_extended.py::test_pptx_confirm_nonexistent_uid |

## Manual gaps

| Flow | Manual gap |
| --- | --- |
| SM-DASHBOARD-PRESENTATION | Dashboard UI CRUD |
| SM-DASHBOARD-PRESENTATION | Disposable fixture ownership |
| SM-DASHBOARD-PRESENTATION | Duplicate-click policy |
| SM-EDITOR-ERROR-SUPPORT | Dark-theme contrast oracle |
| SM-EDITOR-ERROR-SUPPORT | Support submit endpoint/retry contract |
| SM-EDITOR-IMAGE-PLACEHOLDER | Accepted retry policy for failed save |
| SM-EDITOR-IMAGE-PLACEHOLDER | Task-neutral UI regression for replace, fit mode and reload |
| SM-EDITOR-OFFLINE-MEDIA | Accepted upload request-count oracle is absent |
| SM-EDITOR-OFFLINE-MEDIA | Clipboard requirement remains candidate |
| SM-EDITOR-PRESENTATION-PERSISTENCE | Concurrent save ordering |
| SM-EDITOR-PRESENTATION-PERSISTENCE | Unified autosave trigger contract |
| SM-EDITOR-PRESENTATION-PERSISTENCE | Version restore completion/read-back |
| SM-EDITOR-TEMPLATE | Cross-repository UI regression |
| SM-EDITOR-TEMPLATE | QA-owned template cleanup contract |
| SM-PPTX-JOB | Accepted polling performance budget |
| SM-PPTX-JOB | Dashboard artifact read-back |
| SM-PPTX-JOB | Safe cleanup strategy |

## Basis/backlog gap references

| Flow | Transition | Gap ID |
| --- | --- | --- |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-006 | GAP-LEGACY-DUPLICATE-AUTOMATION-001 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-003 | GAP-LEGACY-DUPLICATE-AUTOMATION-001 |

## Documentation consumers

| Flow | Transition | Consumer ID |
| --- | --- | --- |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-007 | DOCREL-DASHBOARD-PRESENTATION-007 |
| SM-DASHBOARD-PRESENTATION | TR-DASHBOARD-PRESENTATION-010 | DOCREL-DASHBOARD-PRESENTATION-010 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-004 | DOCREL-EDITOR-ERROR-SUPPORT-004 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-007 | DOCREL-EDITOR-ERROR-SUPPORT-007 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-008 | DOCREL-EDITOR-ERROR-SUPPORT-008 |
| SM-EDITOR-ERROR-SUPPORT | TR-EDITOR-ERROR-SUPPORT-010 | DOCREL-EDITOR-ERROR-SUPPORT-010 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-001 | DOCREL-EDITOR-IMAGE-PLACEHOLDER-001 |
| SM-EDITOR-IMAGE-PLACEHOLDER | TR-EDITOR-IMAGE-PLACEHOLDER-007 | DOCREL-EDITOR-IMAGE-PLACEHOLDER-007 |
| SM-EDITOR-OFFLINE-MEDIA | TR-EDITOR-OFFLINE-MEDIA-002 | DOCREL-EDITOR-OFFLINE-MEDIA-002 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-002 | DOCREL-EDITOR-PRESENTATION-PERSISTENCE-002 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-004 | DOCREL-EDITOR-PRESENTATION-PERSISTENCE-004 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-005 | DOCREL-EDITOR-PRESENTATION-PERSISTENCE-005 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-009 | DOCREL-EDITOR-PRESENTATION-PERSISTENCE-009 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-010 | DOCREL-EDITOR-PRESENTATION-PERSISTENCE-010 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-011 | DOCREL-EDITOR-PRESENTATION-PERSISTENCE-011 |
| SM-EDITOR-PRESENTATION-PERSISTENCE | TR-EDITOR-PRESENTATION-PERSISTENCE-012 | DOCREL-EDITOR-PRESENTATION-PERSISTENCE-012 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-002 | DOCREL-EDITOR-TEMPLATE-002 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-005 | DOCREL-EDITOR-TEMPLATE-005 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-006 | DOCREL-EDITOR-TEMPLATE-006 |
| SM-EDITOR-TEMPLATE | TR-EDITOR-TEMPLATE-009 | DOCREL-EDITOR-TEMPLATE-009 |
| SM-PPTX-JOB | TR-PPTX-JOB-014 | DOCREL-PPTX-JOB-014 |

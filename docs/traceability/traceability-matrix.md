# Матрица трассируемости

```yaml
freshness_status: non-current
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Traceability Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: bootstrap baseline migrated 2026-07-04; accepted traceability evidence
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: primary traceability source copy
manual_gap: canonical diff-friendly matrix is coverage-matrix.md; non-current historical bootstrap snapshot, kept for history only
```

> **Итоговая reconciliation:** текущий Controller arbitration принял product
> behavior для `55/61` baseline rows. Все wave-local значения `product
> acceptance = 0/61` ниже — исторические snapshots со статусом
> `SUPERSEDED_FOR_CURRENT_TOTAL`. Product acceptance не присваивает permanent
> automation credit: он учитывается отдельно только при наличии точного
> собранного pytest node.

> Расширенная Markdown-матрица принятого bootstrap baseline.
> Повреждённый XLSX первичной миграции удалён из рабочей базы; его история
> доступна в Git.
> Обновлено: 2026-07-02.

## Permanent stage_delta traceability — Wave1

| Baseline row | Исполняемый node | Принятая terminal/automation связь | Ограничение |
| --- | --- | --- | --- |
| `BE-T02` | `tests/test_export_input_contracts.py::test_export_malformed_bearer_returns_typed_401_without_attachment` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `BE-T03` | `tests/test_export_input_contracts.py::test_export_authenticated_get_without_id_returns_404_without_attachment_or_mutation` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `BE-T13` | `tests/test_export_input_contracts.py::test_export_post_returns_explicit_outdated_403_without_artifact_or_source_mutation` | accepted characterization → permanent `stage_delta` | не current product contract |
| `BE-T16` | `tests/test_export_input_contracts.py::test_convertor_rejects_wrong_extension_before_parser_and_creation` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `DASH-AUTH-T02` | `tests/test_dashboard_session_identity.py::test_valid_session_returns_same_sanitized_identity_once` | accepted runtime terminal → permanent `stage_delta` | transition credit only |

Framework inventory Wave1: `1991` nodes, `154 stage_delta`,
`unclassified=0`. Behavior automation и product acceptance остаются `0/61`.

## Permanent stage_delta traceability — Wave2

| Baseline row | Исполняемый node | Принятая terminal/automation связь | Ограничение |
| --- | --- | --- | --- |
| `DASH-PRES-T10` | `tests/ui/test_dashboard_presentation_contracts.py::test_open_exact_owned_presentation_card[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `DASH-PRES-T12` | `tests/ui/test_dashboard_presentation_contracts.py::test_escape_cancels_owned_card_rename_without_persistence[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `DASH-PRES-T13` | `tests/ui/test_dashboard_presentation_contracts.py::test_whitespace_blur_restores_owned_card_without_rename[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `DASH-PRES-T14` | `tests/ui/test_dashboard_presentation_contracts.py::test_utf16_title_boundaries_cancel_without_rename[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `DASH-PRES-T16` | `tests/ui/test_dashboard_presentation_contracts.py::test_owned_presentation_duplicate_has_exact_identity_and_inventory_delta[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |

Framework inventory Wave2: `1996` nodes, `159 stage_delta`, `225 Playwright UI`,
`unclassified=0`. Runtime truth не пересчитан; behavior automation и product
acceptance остаются `0/61`.

## Permanent stage_delta traceability — Wave3

| Baseline row | Исполняемый node | Принятая terminal/automation связь | Ограничение |
| --- | --- | --- | --- |
| `HIST-T02` | `tests/ui/test_editor_history_regression.py::test_public_text_creation_registers_one_reversible_history_action[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `HIST-T04` | `tests/ui/test_editor_history_regression.py::test_new_public_edit_after_undo_truncates_redo_branch[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `HIST-T07` | `tests/ui/test_editor_history_regression.py::test_undo_removes_exact_created_text_identity[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `HIST-T09` | `tests/ui/test_editor_history_regression.py::test_redo_restores_exact_pre_undo_text_identity[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `HIST-T16` | `tests/ui/test_editor_history_regression.py::test_undo_redo_preserves_exact_text_item_snapshot[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |

Framework inventory Wave3: `2001` nodes, `164 stage_delta`, `230 Playwright UI`,
`unclassified=0`. Runtime truth не пересчитан; behavior automation и product
acceptance остаются `0/61`, confirmed bugs — `0`.

## Permanent stage_delta traceability — Wave4

| Baseline row | Исполняемый node | Принятая terminal/automation связь | Ограничение |
| --- | --- | --- | --- |
| `HIST-T01` | `tests/ui/test_editor_history_regression.py::test_hydrated_editor_has_exact_disabled_history_baseline[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `HIST-T08` | `tests/ui/test_editor_history_regression.py::test_disabled_undo_has_no_activation_or_persistence_effect[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `HIST-T10` | `tests/ui/test_editor_history_regression.py::test_one_text_transaction_round_trips_without_api_mutation[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `HIST-T40` | `tests/test_editor_history_cleanup_contract.py::test_owned_history_presentation_cleanup_is_exact_and_fail_closed` | accepted runtime terminal → permanent `stage_delta`; core endpoint `POST /api/rest_presentation` (`mode=get`) | transition credit only |

Framework inventory Wave4: `2005` nodes, `137` test files, `168 stage_delta`,
`233 Playwright UI`, `166` endpoints, `unclassified=0`. Runtime truth не
пересчитан; behavior automation и product acceptance остаются `0/61`,
confirmed bugs — `0`.

## Permanent stage_delta traceability — Wave5

| Baseline row | Исполняемый node | Принятая terminal/automation связь | Ограничение |
| --- | --- | --- | --- |
| `AIP-T01` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_presentation_entry_opens_exact_idle_form_without_generation[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only; superseded literal `Ai` — `NON_CURRENT_ATTRIBUTION_GAP`, не bug |
| `AIS-T01` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_slide_entry_opens_exact_idle_form_without_generation[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |
| `AIS-T02` | `tests/ui/test_editor_ai_entry_guards.py::test_ai_slide_multiline_whitespace_click_is_suppressed_without_generation[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |

Framework inventory Wave5: `2008` nodes, `138` test files, `171 stage_delta`,
`236 Playwright UI`, `166` endpoints, `unclassified=0`. Runtime truth не
пересчитан; cumulative permanent transition nodes — `22`; behavior automation
и product acceptance остаются `0/61`, confirmed bugs — `0`.

## Permanent stage_delta traceability — Wave6

| Baseline row | Исполняемый node | Принятая terminal/automation связь | Ограничение |
| --- | --- | --- | --- |
| `BE-T21` | `tests/test_export_input_contracts.py::test_pptx_to_pdf_get_exposes_exact_required_multipart_form` | accepted runtime terminal → permanent `stage_delta` | transition credit only; form readiness не доказывает conversion |
| `DL-T07` | `tests/ui/test_dashboard_plan_role_guards.py::test_free_no_team_public_templates_match_api_multiset_or_empty_terminal[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only; exact Free + NO_TEAM context |
| `DL-T13` | `tests/ui/test_auth_flow.py::test_test_account_login_profile_dashboard_and_public_logout[chromium]` | accepted runtime terminal → permanent `stage_delta` | transition credit only |

`DL-T06` не входит в accepted automation set: статус
`NON_CURRENT_FIXTURE_TEST_DATA_BLOCKER`, credit `0`, product finding отсутствует.
Framework inventory Wave6: `2011` nodes, `139` test files, `174 stage_delta`,
`238 Playwright UI`, `166` endpoints, `unclassified=0`. Runtime truth не
пересчитан; cumulative permanent transition nodes — `25`; behavior automation
и product acceptance остаются `0/61`, confirmed bugs — `0`.

## Permanent stage_delta traceability — Wave7

| Baseline row | Исполняемый node | Принятая terminal/automation связь | Ограничение |
| --- | --- | --- | --- |
| `AUTH-T03` | `tests/test_auth_extended.py::test_protected_resource_without_auth_returns_typed_401_without_payload` | accepted runtime terminal → permanent `stage_delta` | transition credit only; exact missing-credentials branch |
| `BL-T01` | `tests/test_library_api.py::test_library_upload_without_auth_has_typed_401_and_zero_storage_side_effect` | accepted runtime terminal → permanent `stage_delta` | transition credit only; storage oracle ограничен exact task prefix |

`LIB-T03` исключён из accepted automation set как
`NON_CURRENT_BOUNDARY_EXCLUSION`: ветка зависит от response substitution,
credit `0`, product finding отсутствует. Framework inventory Wave7: `2011`
nodes, `139` test files, `1767 API/helper`, `1835 prod_regression`, `176
stage_delta`, `238 Playwright UI`, `166` endpoints, `unclassified=0`. Runtime
truth не пересчитан; cumulative permanent transition nodes — `27`; behavior
automation и product acceptance остаются `0/61`, confirmed bugs — `0`.

| Требование / test basis | Доказательство | Риск | Тестовое условие | Текущее покрытие | Отсутствующие тесты | Уровень автоматизации | Приоритет |
|-------------------------|----------------|------|------------------|------------------|---------------------|-----------------------|-----------|
| TB-AUTH-001 Вход возвращает access/refresh токены | Socraticode: landing `src/api/routes/auth/login.ts`; slider-autotests `tests/test_stage_actualization_flow.py`; runtime pytest на stage | P0 | Валидные учётные данные на stage возвращают 200 и токенную схему | `test_stage_login_contract`, `test_auth.py` | Положительный сценарий OAuth callback | API + UI | P0 |
| TB-AUTH-002 Контракт refresh token | Socraticode: dashboard `src/shared/api/api.ts` `refreshToken`; slider-autotests models/auth | P0 | Refresh token может выпустить новый access token | `test_stage_refresh_contract`, `test_auth_refresh.py` | Политика rotation/reuse refresh token | API | P0 |
| TB-AUTH-003 Logout и инвалидация access token | Socraticode: backend auth/logout evidence; slider-autotests `tests/test_auth_verify_logout.py` | P0 | После logout старый access_token должен быть недействителен или product contract должен явно разрешать stateless JWT до истечения | `tests/test_auth_verify_logout.py::test_auth_logout` | Строгий runtime gate на token invalidation после logout | API | P0 |
| TB-USER-001 Контракт профиля пользователя | Socraticode: dashboard `API.getUsersMe`; backend user routes; slider-autotests model/user | P0 | Авторизованный профиль содержит ожидаемую форму license/tokens/email | `test_stage_user_profile_contract`, `test_user*.py` | Очистка storage после avatar upload | API | P0 |
| TB-DASH-001 Список презентаций dashboard | Socraticode: dashboard `src/shared/api/api.ts` `presentation`; backend dashboard route evidence | P1 | Пагинированный список `title=my` возвращает success и pagination | `test_stage_dashboard_presentations_contract`, `test_dashboard*.py` | UI-проверки для empty state | API + UI | P1 |
| TB-PAY-001 Price/pay-link/promocode для оплаты | Socraticode: backend `route/api/payment/route.py`; impact map 2026-05-25 | P0 | Контракты price/promocode/pay-link не регрессируют | `test_payments_basic.py`, `test_payments_extended.py` | Tinkoff IPN/callback sandbox | API + contract | P0 |
| TB-PPTX-001 Конвертация/status PPTX | Socraticode: `pptx-converter-service` routes `/api/convert`, `/api/status`, `/api/confirm-read`; deployed path в `slider-autotests` — `/pptx_to_web/api/*`; `test_team_pptx_health_new.py`; impact map исправлен для `/pptx_to_web/api/*` | P2 | Binary PPTX body, Bearer auth, optional `x-title` и `x-upload-uid` status/confirm header ведут себя предсказуемо; Redis status возвращает `pending/processing/done/failed`, `not-found/outdated` как `404`; успешный `done` содержит минимально валидируемый serialized `data.content.slides`; status/confirm без Authorization отклоняются как validation error `400` | `test_pptx_convert*.py`, `test_team_pptx_health_new.py` | Read-back созданного dashboard artifact после валидного PPTX и безопасная cleanup strategy | API + file | P1 |
| TB-EDITOR-001 Endpoint’ы save/export редактора | Socraticode: editor `tests/pages/api/slideList.ts`; backend `/api/rest_presentation`, `/api/slider_web/export` | P1 | Save, slide update/order/delete отправляют ожидаемые payload’ы | API characterization + editor UI tests | Авторизованный smoke мутации редактора на olddev | UI + API | P1 |
| TB-EDITOR-002 Copy/paste и grouped items | Socraticode: editor `src/lib/utils/copyPaste.test.ts`; `tests/ui/test_bug004_crosstab.py` | P0 | Cross-tab copy/paste не приводит к white screen и не теряет граф элементов | UI-тесты есть | Стабильные тестовые данные и политика flaky quarantine | UI | P0 |
| TB-EDITOR-003 Базовое создание контента в Редакторе | Flask assets sourcemap + olddev runtime; debug menu тестового стенда; disposable presentation fixture | P0 | Меню `text/media/shape/table/chart/3d` доступны, базовое создание текста/таблицы/диаграммы/фигуры и локальная загрузка изображения не ломают редактор | `tests/ui/test_editor_content_creation.py`, `tests/ui/test_editor_stable_contracts.py` | Strict read-back созданных объектов, drag/resize/rotate, визуальный oracle save/autosave/export | UI + API cleanup | P0 |
| TB-EDITOR-005 Форматирование по образцу в Редакторе | Wiki/Figma behavior, olddev runtime и принятая доработка текстовых блоков | P1 | Для выделенных участков текста визуальные marks переносятся на выделенный диапазон цели и сохраняются после reload; QA snapshot раскрывает скопированный формат; 14/14 exact Figma states автоматизированы для shape/text, light/dark, default/active/applied | `tests/ui/test_editor_format_painter.py`, `tests/ui/test_editor_format_painter_visual.py`; accepted stage `2d1948b7c`; `slider-autotests/main@b820e29`; Figma targeted `5 PASS`, aggregate `19 PASS / 4 strict XFAIL` | Hyperlink oracle конфликтует между задачами и ожидает решения тимлида/аналитика; whole-block flow остаётся дополнительным regression scope; keyboard focus форматной кисти — известный accessibility gap | UI + API readback + Figma visual oracle | P1 |
| TB-EDITOR-006 SVG color editor | Bitrix 27852, olddev runtime, локальный diff `slider-web-editor`, `svgColorEditorUtils` | P1 | SVG можно загрузить в редактор, открыть `Цвета`, изменить цвет, сохранить кликом вне изображения и повторно открыть панель без возврата к исходным цветам и без placeholder `SVG Preview/Prewiew` | `src/lib/Utils/svgColorEditorUtils.test.js`; принятый результат ручной olddev-проверки | Постоянный pytest требует стабильные `data-testid`/debug read-back для SVG color panel и selected item colors/media | UI + unit + API cleanup | P1 |
| TB-EDITOR-007 Настройки экспорта PDF | Bitrix 27904, SocratiCode/source/runtime analysis 2026-06-29 и retest 2026-07-01, `ExportPreferencesModal.tsx`, `Export.tsx`, `ScreenshotHelper.tsx`, `GlobalSettingsStore.ts`, `pdf.ts`, runtime olddev Chromium | P0 | Платный пользователь открывает `Скачать -> Настройки экспорта`, видит дефолт `150 DPI / safety OFF`, все presets `1200/330/220/150/96/Infinity`, сохраняет настройки, повторно открывает модалку, видит корректную copy-текстовку про глобальное применение настроек для всех презентаций, видит принятый checked/primary visual state, экспорт PDF выходит в system print/save flow через `window.print()` | `/home/qa/slider/slider-autotests/tests/ui/test_editor_pdf_export_settings.py`: `9 passed in 70.71s` 2026-07-01; покрыты menu/modal/defaults/presets/global-copy/primary-button/checked-checkbox/save/reopen/reload/cancel/close/print-flow/zoom/no 5xx/no critical console | `BUG-27904-03` закрыт; OS print/save dialog и inspection реального PDF artifact остаются manual/harness gate; per-presentation scope снят из acceptance по product decision | UI + API cleanup + manual artifact QA | P0 |
| TB-EDITOR-010 Текстовые блоки редактора | Принятые требования, Wiki/Figma, комментарии и runtime | P0/P1 | `title/main/list_bullet/list_number` создаются и редактируются; пустые list-блоки сохраняются как placeholders; toolbar/list/tab/link/undo/reload и scoped formatting покрыты | `tests/ui/test_editor_text_blocks.py`, `tests/ui/test_editor_format_painter.py`, `tests/ui/test_editor_format_painter_visual.py`; accepted stage `2d1948b7c`; delivered `slider-autotests/main@b820e29` | AI исключён из текущей автоматизации; конфликт переноса hyperlink и отсутствие keyboard focus хранятся как известные неблокирующие regression/accessibility gaps | UI + API cleanup/readback + Figma oracle | P0 |
| TB-EDITOR-008 Video-source freshness gate | `../test-basis/video-source-test-basis.md`; принятый каталог видео; актуальные source/runtime/tests | P1 | Любой новый тест/чеклист, основанный на обучающем видео, сначала получает freshness status: `CURRENT_SOURCE_CONFIRMED`, `CURRENT_DOCS_CONFIRMED`, `VIDEO_ONLY_REVIEW_REQUIRED`, `STALE_OR_CONFLICT_RISK`, `OUT_OF_SCOPE_SLIDER_AUTOTESTS` | Постоянная тестовая база; существующие docs/tests по PDF, tables, SVG, crop, gradients остаются более свежими источниками, чем видео | Автоматического guard-а для stale video claims нет; review выполняется вручную в docs-first flow | docs/process | P1 |
| TB-EDITOR-009 Вставка и поведение видео на слайде | Video audit VQA-004; `slider-web-editor` source: `VideoItem` поддерживает `rutube/youtube/vimeo/local`, `autoplay`, `loop`, `startTimeVideo`; `Video.tsx` строит embed URLs; есть source unit tests | P1 | Пользователь добавляет local video или external URL, задаёт autoplay/loop/start time, открывает preview, controls остаются usable, editor health без 5xx/critical console | `tests/ui/test_editor_video_radius.py` закрывает local video radius/controls; error modal tests проверяют видимость пункта `Видео`; полного positive embed gate нет | Local/external video insert positive, preview autoplay/loop/start-time read-back, source-specific failure states | UI + source unit | P1 |
| TB-CHART-001 Chart variants и data links из video-source audit | Video audit VQA-001/VQA-002; `slider-web-editor`: `src/lib/Chart/variants.tsx`, `src/model/Item/chart.ts`, `slider-chart-editor.js` chart registration/data links strings; `slider-autotests` editor content smoke | P1 | Source-confirmed chart groups доступны в editor UI, создают корректный chart item, data links/update flow не ломает presentation/editor state | `tests/ui/test_editor_content_creation.py`, `tests/ui/test_editor_stable_contracts.py` покрывают chart menu/basic creation | Variant-by-variant UI/read-back, Excel-like data-link update, chart data artifact oracle | UI + file + debug/read-back | P1 |
| TB-AI-003 Voice assistant, AI charts and custom-template generation from video audit | Video audit VQA-003/VQA-010/VQA-014; `slider-web-editor`: `useSpeechRecognition.ts`, `AIEditorIntegration.ts`, `functionsList.ts`; existing AI transport docs/tests | P0/P1 | Голос/AI-команда не считается покрытой по видео: нужен source/runtime proof browser permission, transcript, AI tool-call, created/updated artifact and cleanup | `tests/ui/test_ai_contracts.py`, `tests/ui/test_editor_dashboard_ai_layer.py` покрывают часть UI/transport, но не full voice/custom template/artifact quality | SpeechRecognition permission/error states, command -> function call, AI chart from PPTX/XLSX/voice, custom-template generated artifact read-back | UI + AI transport + future eval/manual oracle | P0/P1 |
| TB-EDITOR-004 Совпадение Flask Editor assets с деплоем | `BUILD_OUT_DIR` + olddev runtime files; sourcemap с `sourcesContent` | P0 | Локальные Flask assets совпадают с deployed olddev, sourcemap пригоден для SDET-разведки, report не раскрывает source content | `scripts/editor_assets_audit.py`, `tests/test_editor_assets_audit.py` | Live runtime gate требует сеть вне sandbox; full sourcemap semantic diff пока manual | sourcemap + helper tests | P0 |
| TB-AI-001 UI и transport AI в дашборде/Редакторе | Runtime olddev `/dashboard/create_ai`, AI-меню Редактора, AI network routes | P0 | UI-контракты доступны; дашборд/Редактор отправляют реальные AI-запросы, backend/provider отвечает без ошибки, UI не падает | `tests/ui/test_ai_contracts.py`, `tests/ui/test_editor_dashboard_ai_layer.py` | Полная цепочка утверждения структуры -> генерация презентации, image/slide/translation transport smoke | UI + real AI transport | P0 |
| TB-AI-002 Трассируемость prompt и слой качества AI | Source-level prompt hash model `/ai/v3/prompt_decode`; AI quality strategy docs | P0/P1 | Encoded prompt tuples можно декодировать для capture/eval слоя; semantic quality отделена от transport smoke | `tests/test_ai_prompt_decode_contract.py`, `docs/analysis/AI_Quality_Evaluation_Strategy.md` | Dataset fixtures, evaluator rubric, prompt/response/artifact envelope, thresholds | API + future eval | P0/P1 |
| TB-LANDING-001 Public landing smoke | Runtime CDP snapshot 2026-05-25; landing auth/captcha evidence из Socraticode | P1 | Landing рендерит H1/CTA и ключевые legal links | `tests/ui/test_public_smoke.py`; CDP snapshot | DevTools issue по `autocomplete` требует triage | UI + CDP | P1 |
| TB-SEC-001 Заголовки безопасности | Runtime `security_headers_check.py https://staging.example.internal` | P1 | Обязательные браузерные security headers присутствуют | Скрипт есть | Pytest gate или утверждённое release exception | Security | P1 |
| TB-WEBSEARCH-001 Проверки Web Search health/ask/responses | Socraticode: web_search `app/api/endpoints.py`, `endpoints_v2.py` | P1 | `/health`, `/ask`, `/responses_api`, `/api/v2/responses_api` обрабатывают валидные/невалидные тела | `test_critical14_audit.py` | Ожидание по auth/JWT для v2 | API + security | P1 |

## Non-current observation/retraction traceability

Эта таблица не является accepted requirement/test-case matrix. Она связывает
санитизированные observations с отдельным lifecycle retraction.

| Baseline row | Finding | Reproduction | Priority / severity | Effective context | UI reachability | Current state | Readiness / permanent regression |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `BE-T10` | `OBS-BACKEND-EXPORT-FREE-BODYLESS-GET-001` | [`REPRO-BACKEND-EXPORT-FREE-BODYLESS-GET-001`](../bug-reproductions/backend-export-free-bodyless-get.md) | `P2 / severity N/A` | `Free + NO_TEAM` | `ABSENT` | `RETRACTED / INVALID_EXPECTED_BEHAVIOR` | terminal characterization credit `1`; confirmed bug и permanent regression отсутствуют; P0/P1 readiness не затронута |

## Примечания

- `confidence=high` для строк, подтверждённых Socraticode и выполненными тестами.
- `confidence=medium` для строк, где поведение видно из evidence исходников, но runtime на olddev зависит от внешнего провайдера или изменяемых данных.
- Покрытие означает «тест существует», а не «качество достаточно».

## Accepted43 provenance

Источник transfer: `accepted43-design-linkage.json` → baseline source index → baseline ledger → test basis/cases/coverage map. Aggregate SHA-256: `651837e90923fc523a17b8cd27d70b1eb5535085611d0c3ca9249ecb375ea1e3`; прежнее членство `EF-NUM-001/002` доказано отдельным immutable membership artifact.

## Старые презентации: группы и декодирование текста

| Требование | Принятые сценарии | Автоматизация | Граница |
|---|---|---|---|
| Изображения групп, декодирование символов, ввод после разгруппировки | [LEGACY-GROUP-IMAGES, LEGACY-TEXT-DECODE, LEGACY-UNGROUP-EDIT](../test-cases/editor-legacy-group-content.md) | `tests/ui/test_editor_text_blocks.py::test_reported_legacy_content_renders_and_survives_reopen[chromium-705897-14]`, `tests/ui/test_editor_text_blocks.py::test_reported_legacy_content_renders_and_survives_reopen[chromium-717514-45]`, `tests/ui/test_editor_text_blocks.py::test_reported_legacy_text_after_ungroup_accepts_input_and_persists[chromium]` | 6 PASS в Chrome/Яндекс; прямой ввод внутри сохранённой группы — отдельное ограничение, не PASS |

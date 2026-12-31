# Матрица покрытия требований

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block; 2026-12-10 re-checked pytest node references and recomputed pytest_test_files/mapped_endpoints from slider-autotests main@b8e0ef63
owner_role: QA/SDET Traceability Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: normalized coverage evidence, slider-autotests catalogs and accepted runtime decisions
last_verified: 2026-12-10
acceptance_gate: accepted QA knowledge transfer; rejected product candidates remain explicitly non-current
test_surface: требования -> компоненты/quality domains -> тест-кейсы -> автотесты -> пробелы; state-machine route
manual_gap: quality matrix отражает permanent artifacts, но не доказывает runtime PASS или отсутствие дефектов
```

Эта таблица является основной diff-friendly матрицей для командной QA-базы.
Повреждённый XLSX первичной миграции не используется как канонический источник
и удалён из рабочей базы; история доступна в Git.

## Функциональная и quality-классификация

Functional component, quality domain и lifecycle layer являются независимыми
измерениями. Выбор родительского компонента включает все дочерние области;
Security и Performance не становятся lifecycle layers.

Источник snapshot: `slider-autotests qa/functional-quality-catalog@233999e`
(исторический; каталог удалён из `slider-autotests`). Сверка 10.12.2026 на
`main@b8e0ef63` подтвердила существование всех pytest node-ссылок реестра;
счётчики ниже не пересчитывались и являются значениями snapshot-а 2026-08-28.

```yaml
pytest_test_files: 80
mapped_endpoints: 153
classified_security_files: 6
k6_artifacts: 7
```

Методология пересчёта 10.12.2026 на `slider-autotests main@b8e0ef63`:
`pytest_test_files` — число различных файлов с собранными тестами по
`pytest --collect-only -q` (1596 собранных тестов; всего tracked
`test_*.py` файлов 217, остальные не собираются); `mapped_endpoints` — число
записей `endpoint_index` в `impact_mapping.json` (153). Поля
`classified_security_files` и `k6_artifacts` не пересчитывались и остаются
значениями snapshot-а 2026-08-28.

| Component | Functional | Security | Performance | Permanent evidence / gaps |
| --- | --- | --- | --- | --- |
| `editor-tables` | COVERED | MISSING | MISSING | Functional UI nodes существуют; security и performance artifacts отсутствуют |

`MISSING` означает coverage gap, а не наличие продуктового дефекта.
Агрегированный статус строится только из permanent artifact refs: task IDs,
raw evidence, `.reports` и session paths в матрицу не попадают.

## Канонический state-machine маршрут

Для функционального слоя используйте generated
[`catalog.md`](../models/state-machines/catalog.md): он ведёт к flow `.puml` и
постоянному `TR-*` transition. Поля transition в manifest связывают его с
requirement, test case и точным automation node; при невозможности
автоматизации остаётся manual gap.

```text
functional layer → catalog.md → flow .puml → transition ID
→ requirement → test case → automation/manual gap
```

Каталог является воспроизводимой проекцией manifest, а не самостоятельной
матрицей. Поэтому status catalog не заменяет runtime evidence: stale catalog
блокирует QA docs gate, а отсутствие PlantUML получает отдельный статус
`PLANTUML TOOLING BLOCKED`.

| Requirement ID | Источник / доказательство | Checklist IDs | Test Case IDs | Автоматизация | Manual / GAP / AUTO | Статус покрытия | Last verified |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TB-AUTH-001 | Login API/source/runtime stage | AUTH-001..014, SEC-009 | TC-AUTH-001..014 | `tests/test_stage_actualization_flow.py`, `tests/test_auth*.py` | OAuth callback manual gap | strict + manual gap | 2026-07-02 |
| TB-AUTH-002 | Refresh token contract | AUTH-009..011 | TC-AUTH-009..011 | `tests/test_auth_refresh.py` | rotation/reuse policy | partial | 2026-07-02 |
| TB-AUTH-003 | Logout/token invalidation | AUTH-017, SEC-010 | linked auth cases | `tests/test_auth_verify_logout.py` | strict invalidation gate | xfail/partial | 2026-07-02 |
| TB-USER-001 | Profile API/source/runtime | USER-001..009 | TC-USER-001..009 | `tests/test_user*.py`, stage profile smoke | avatar cleanup, name update read-back | partial | 2026-07-02 |
| TB-DASH-001 | Dashboard presentations API | DASH-001..026, DASHUI-001..015 | TC-DASH-001..026, TC-DASHUI-001..015 | `tests/test_dashboard*.py`, `tests/ui/test_editor_smoke.py` | UI empty state, опасные действия без sandbox | partial | 2026-07-02 |
| TB-TMPL-001 | Templates API | TMPL-001..010 | TC-TMPL-001..008 | `tests/test_templates*.py` | mutable template cleanup | partial | 2026-06-04 |
| TB-PAY-001 | Price/pay-link/promocode | PAY-001..012 | TC-PAY-001..012 | `tests/test_payments_basic.py`, `tests/test_payments_extended.py` | Tinkoff IPN/callback sandbox | partial | 2026-07-02 |
| TB-PPTX-001 | PPTX convert/status/confirm | PPTX-001..016 | TC-PPTX-001..016 | `tests/test_pptx_convert*.py`, `tests/test_team_pptx_health_new.py` | dashboard artifact read-back, cleanup strategy | partial | 2026-07-02 |
| TB-PPTX-002 | PPTX extended import/export round-trip, Bitrix 28340 | linked requirements: hyperlinks, tables, layers/groups, slide size, gradients, text/lists, numeration, branding | 33 collected task-specific nodes | `tests/test_pptx_import_fidelity.py`, `tests/ui/test_editor_pptx_fidelity.py` в `slider-autotests/main@b5d0de3` | effective `31 PASS / 2 strict XFAIL`; gradient regressions закрыты; [известный дефект global logo 27898](../gaps/pptx-import-export-accepted-with-known-logo-defect.md) | accepted with known external defect | 2026-08-31 |
| TB-EDITOR-BOOL-001 | [Булевы операции и порядок выбора](../test-basis/editor-boolean-operations.md) | Wiki intersection/style contract; Bitrix 28478 acceptance provenance | `EBO-CHK-001..009`; `EBO-TC-001..010` | `tests/ui/test_editor_boolean_operations.py`, 40 nodes в `slider-autotests/main@cfd224bc` | стиль первой фигуры `8/8 PASS`; targeted contract `19 PASS`; исправление disjoint contours `2/2 PASS`; [кейсы](../test-cases/editor-boolean-operations.md) | accepted | 2026-08-31 |
| TB-EXP-001 | Export PPTX/PDF/PNG/status/download | EXP-001..012, SAN-014A | TC-EXP-001..012, PDF-SET/PDF-EXP/PDF-REG | `tests/test_export*.py`, `tests/ui/test_editor_pdf_export_settings.py` | PDF artifact автоматизирован; OS print/save и прочие прежние gaps остаются, см. [PDF findings](../gaps/editor-pdf-export-accepted-with-findings.md) | PDF accepted with findings; прочие форматы без нового verdict | 2026-09-05 |
| TB-SHR-001 | Sharing/collaboration | SHR-001..011 | TC-SHR-001..011 | sharing API tests | post-revoke, invite/read-back, trashed contract | skip-prone partial | 2026-06-04 |
| TB-SLD-001 | Slide CRUD/order/limits | SLD-001..011 | TC-SLD-001..011 | slide management tests | save/read-back, reorder after reload, no-auth for all operations | skip-prone partial | 2026-06-04 |
| TB-TEAM-001 | Team list/invite/delete | TEAM-001..011 | TC-TEAM-001..011 | team API tests | business-license fixtures, safe cleanup | partial | 2026-06-04 |
| TB-AI-001 | Dashboard/Editor AI transport; Bitrix 28568/28596 | AI-001..012, explicit quoted text, automatic illustration prompt | TC-AI-001..012 + task regression | `tests/ui/test_ai_contracts.py`, `tests/ui/test_editor_dashboard_ai_layer.py` в `slider-autotests/main@0c0f147` | explicit request PASS; полный Dashboard→AI→template→Yandex Art→presentation JSON PASS; AI quality остаётся отдельным слоем | accepted task scope / broader AI partial | 2026-09-08 |
| TB-AI-002 | Prompt traceability and AI quality | AI quality strategy | AI quality cases | `tests/test_ai_prompt_decode_contract.py` | dataset, rubric, evaluator thresholds | not automated | 2026-07-02 |
| TB-NOTIF-001 | Notifications list/read/pagination | NOTIF-001..004 | TC-NOTIF-001..004 | notification API tests | unread fixture and `seen=true` read-back | partial | 2026-06-04 |
| TB-ROLE-001 | Roles and permissions | ROLE-001..006, SEC access control | TC-ROLE-001..006 | `tests/test_roles_api.py` | admin/right fixtures, non-admin escalation bug | xfail-known-bug | 2026-06-04 |
| TB-FONT-001 | User fonts | FONT-001..015 | FONT test cases | `tests/test_fonts.py`, `tests/test_recent_fonts.py`, `tests/test_auth_token_contracts.py`, `tests/test_ai_endpoint_contracts.py` | multipart/raw-body contract, delete/isolation read-back | partial | 2026-07-16 |
| TB-HIST-001 | History/audit | HIST cases | history/audit cases | history API tests | JWT-only contract, audit trail end-to-end | xfail/partial | 2026-06-04 |
| TB-LIB-001 | Library API и folder lifecycle | LIB-001..012, SAN-042/SAN-067J | TC-EDITOR-LIBRARY-* | `tests/test_library_api.py`, `tests/ui/test_editor_library_folders.py` | folder name, rename, nested upload и create-input autofocus подтверждены UI/API read-back | accepted | 2026-07-22 |
| TB-CRON-001 | Cron endpoints | CRON security checks | cron cases | cron characterization tests | service-secret/IP gate | security gap | 2026-06-04 |
| TB-ANLYT-001 | Analytics | ANLYT-001..006 | analytics cases | `tests/test_analytics.py` | positive endpoints on stage, no-auth `401` | product decision | 2026-06-04 |
| TB-SUP-001 | Support form | SUP-001..003 | TC-SUP-001..003 | dashboard/email sender tests | empty required fields validation | xfail-known-bug | 2026-06-04 |
| TB-SEC-001 | Browser/API security | SEC-001..014 | TC-SEC-001..010 | XSS, SQLi, IDOR, JWT, protected endpoints tests | headers, CSRF, rate-limit, expired JWT fixture | partial | 2026-07-02 |
| TB-LANDING-001 | Public landing UI | LAND-001..020 | TC-LAND-001..010 | `tests/ui/test_public_smoke.py`, responsive/auth UI tests | templates/plans/payment/blog/gallery/B2B/404 | partial | 2026-06-04 |
| TB-EDITOR-001 | Editor save/export endpoints | EDIT API/UI checks | TC-EDIT-001..018 | editor API characterization + UI smoke | authorized mutation smoke | partial | 2026-07-02 |
| TB-EDITOR-002 | Copy/paste grouped items | EDIT copy/paste checks | TC-EDIT-024 | `tests/ui/test_bug004_crosstab.py` | flaky quarantine policy, stable data | partial | 2026-07-02 |
| TB-EDITOR-003 | Editor content creation | EDIT-001..061 | TC-EDIT-001..035 | `tests/ui/test_editor_content_creation.py`, `tests/ui/test_editor_stable_contracts.py` | strict read-back, drag/resize/rotate, visual oracle | partial | 2026-07-02 |
| TB-EDITOR-004 | Flask Editor assets baseline | assets/SDET checks | assets audit cases | `scripts/editor_assets_audit.py`, `tests/test_editor_assets_audit.py` | live runtime network gate | strict helper + manual runtime | 2026-06-11 |
| TB-EDITOR-005 | Format painter; provenance: Bitrix 27018 | editor formatting checklist | manual format-painter matrix | `tests/ui/test_editor_format_painter.py` | strict visual/read-back hardening | accepted with gaps | 2026-06-17 |
| TB-EDITOR-006 | SVG color editor, Bitrix 27852 | targeted editor checklist | SVG color cases | product unit tests + temporary olddev probe | stable test ids/read-back | accepted with gaps | 2026-06-17 |
| TB-EDITOR-007 | PDF export settings, Bitrix 27904 | PDF-SET/PDF-VIS/PDF-EXP/PDF-SIZE/PDF-OFFLINE | PDF cases + TC-EXP-002 | `tests/ui/test_editor_pdf_export_settings.py` | [Принятая реализация и сохранённые наблюдения](../gaps/editor-pdf-export-accepted-with-findings.md); offline targeted1PASS/48.18с, коллекция61узел; полный aggregate относится к предыдущему состоянию | accepted | 2026-09-08 |
| TB-EDITOR-008 | Video-source freshness gate | docs/process checklist | video audit cases | docs review gate | automatic stale-video guard absent | docs gate | 2026-07-02 |
| TB-EDITOR-009 | Video insert/preview | video/editor checks | video cases | `tests/ui/test_editor_video_radius.py` | full local/external insert + preview read-back | partial | 2026-07-02 |
| TB-EDITOR-010 | Text blocks accepted behavior; Bitrix 28560/28564 | CHK-EDITOR-TEXT-* + legacy HTML/clipboard sanitizer matrix | TC-EDITOR-TEXT-* + TEXT-SAVE-01..15 | `tests/ui/test_editor_text_blocks.py` в `slider-autotests/main@ab94a2d` | 8 legacy HTML классов и 3 Word/HTML clipboard sanitizer класса PASS; direct API literal не считается sanitizer input | accepted | 2026-09-25 |
| TB-EDITOR-011 | Пользовательские error/offline modal | EDIT-051..061, SAN-061/SAN-062/SAN-067/SAN-067I | TC-EDITOR-OFFLINE-001 | `tests/ui/test_editor_error_modal_behavior.py` | online recovery/sync и устаревшие Library/Sketchfab automation paths остаются gaps | accepted with gaps | 2026-07-22 |
| TB-EDITOR-012 | Клавиатурная навигация web-таблиц | EDIT-062..064, SAN-067K | TC-EDITOR-TABLE-KEYBOARD-001..003 | `tests/ui/test_editor_tables_keyboard.py` | save/reload, undo/redo и range clipboard остаются в AUTO-092 | accepted | 2026-07-22 |
| TB-EDITOR-013 | Шрифт текста одиночной и групповой фигуры | EDIT-065..068, SAN-067L | TC-EDITOR-SHAPE-FONT-001..003 | manual retest; permanent node создаётся после green retest | persistence, sidebar sync и group panel ожидают доработку; AUTO-097 | conditionally accepted / retest required | 2026-07-22 |
| TB-EDITOR-014 | Сохранение презентации после refresh access token | `REQ-EDITOR-AUTH-SAVE-REFRESH-001` | `TC-EDITOR-AUTH-SAVE-REFRESH-001` | manual redacted Network trace | управляемая token-expiry fixture и server-side identity diagnostics | confirmed bug / manual retest required | 2026-07-23 |
| TB-EDITOR-015 | Автоматическая нумерация слайдов | `REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-*` | `TC-EDITOR-SLIDE-NUMERATION-*` | 23 UI-инстанса `tests/ui/test_editor_release_candidate_features.py` + `tests/test_pptx_convert.py::test_pptx_convert_preserves_automatic_numeration` | ручное перемещение блока: конфликт Figma/Wiki; default typography: strict known issue | automation integrated / product rework pending | 2026-08-27 |
| TB-EDITOR-016 | Управление слоями Editor | `REQ-EDITOR-LAYERS-CANDIDATE-001-*` | `TC-EDITOR-LAYERS-*` | 34 UI-инстанса `tests/ui/test_editor_layers.py`; branding scope в `tests/ui/test_editor_release_candidate_features.py` | atomic aggregate 10 PASS; full receipt 32 PASS + 2 test-synchronization FAIL, оба targeted PASS после payload read-back; logo и numeration PASS | accepted | 2026-08-31 |
| TB-EDITOR-017 | Нативные таблицы, Bitrix 27102, 28396 и 28556 | требования и комментарии задач 27102/28396/28556 | атомарные table cases: структура, форматирование, resize, persistence, clipboard и PPTX | `tests/ui/test_editor_tables_*.py`, `tests/ui/test_html_table_paste.py`, `framework_tests/test_editor_chart_table_parity.py` в `slider-autotests/main@5d1c81b` | 28556: повторный shrink/grow, дробная геометрия, Shift-resize, глифы `W`/`漢`/`🧩`, Undo/Redo/reload и разные размеры шрифта ячеек PASS; поворот таблицы намеренно недоступен; Edge и реальный legacy payload остаются границами окружения/данных | accepted / product PASS | 2026-09-24 |
| TB-EDITOR-018 | Календарь Gantt, Bitrix 27856 | требования, Figma и комментарии задачи 27856 | calendar interaction и persistence cases | `tests/ui/test_editor_gantt_calendar.py`; ручная persistence-приёмка `3/3 PASS` на `slider-web-editor/stage@ae037f8f` | прежние automated failures вызваны reload до подтверждённого persistence; strict XFAIL ожидают технического lifecycle cleanup, но не являются current product defects | accepted / product PASS | 2026-09-01 |
| TB-EDITOR-019 | Расширенное редактирование градиента и состояния слоёв, Bitrix 28600 | карточка задачи, видео и реализация `slider-web-editor/stage@18dbbe13e306` | градиент; table boundaries; hide/save/reload для основных, complex и branding объектов; lock/save/reload | `tests/ui/test_editor_shape_style_transitions.py`, `tests/ui/test_editor_layers.py`, `tests/ui/test_editor_release_candidate_features.py` в `slider-autotests/main@21537ad` | финальный layer-state aggregate `16/16 PASS`; 3D visibility дополнительно подтверждена вручную | accepted / product PASS | 2026-09-09 |
| TB-EDITOR-020 | Кастомные шрифты редактора, Bitrix 28692 | карточка и чат задачи 28692, уточнения пользователя, реализация `slider-web-editor/stage@aa325f32a` | загрузка своего шрифта в настройках стиля, применение к стилю «Основной текст», отражение в превью, сохранение, удаление, восстановление повреждённого в IDB шрифта | `tests/ui/test_editor_custom_fonts.py` в `slider-autotests/main@c92ce96` | 2 PASS + strict XFAIL `BUG-28692-OTF-CONSOLE-AFTER-CANCEL` (P3, другая задача); непокрыто: шаблон, PPTX с кастомным шрифтом, Яндекс/EDGE и Windows | accepted / product PASS | 2026-09-18 |
| TB-EDITOR-021 | Окно ошибки при генерации изображения, Bitrix 28614 | карточка и чат задачи 28614, макет Figma 14512-98114 | отклонение промпта моделью: окно с точным текстом, кнопка отправки disabled до правки промпта, соответствие макету | `tests/ui/test_ai_contracts.py::test_editor_image_ai_prompt_rejection_locks_submit[chromium]` в `slider-autotests/main@c92ce96` | 1 PASS; реальное отклонение промпта моделью (цензура) остаётся ручным кейсом | accepted / product PASS | 2026-09-18 |
| TB-EDITOR-022 | Баги интерфейса Editor, Bitrix 28444 | действующие пункты 1–4 и комментарий о ресайзерах; зачёркнутый пункт 5 исключён | TC-EDITOR-28444-01..05 | `tests/ui/test_editor_stable_contracts.py` (диаграммы, 3D), `tests/ui/test_editor_template_capabilities.py::test_template_image_settings_typography[chromium]` в `slider-autotests/main@386c6e2` | Иконка токенов 20×20 при загрузке и положение ресайзеров при 90%/108% подтверждены runtime и остаются ручными визуальными проверками; Figma-панель подтверждена пользователем без pixel-perfect критерия; aggregate 3 PASS | accepted / product PASS | 2026-09-21 |
| TB-EDITOR-023 | Hover текста с зажатым Shift, Bitrix 29166 | принятый пользовательский контракт: слово в текстовом блоке не подсвечивает объект жёлтым при Shift-hover | `TC-EDITOR-TEXT-SHIFT-HOVER-001..002` | `tests/ui/test_editor_text_shift_hover_regression.py` (3 ноды: защита текста, негатив без Shift, нетекстовый объект) в `slider-autotests/main@7ea8df1`; oracle — DOM `data-shift-hover-disabled` + `pointer-events: none` | [кейсы](../test-cases/editor-text-shift-hover.md); 3 passed headless на olddev | accepted / permanent autotest | 2026-11-17 |
| TB-CHART-002 | Верхний регистр меток диаграммы, Bitrix 29060 | принятый Figma и пользовательский контракт пяти областей панели диаграммы | `TC-EDITOR-CHART-LABEL-UPPERCASE-001..003` | `tests/ui/test_editor_chart_uppercase_regression.py` (4 ноды: пять областей, обе стороны, Enter, persistence 5 путей isUppercase) в `slider-autotests/main@7ea8df1` | [кейсы](../test-cases/editor-chart-uppercase-toggle.md); 4 passed headless на olddev; Figma-визуал — дополнительная ручная проверка | accepted / permanent autotest | 2026-11-17 |
| TB-EDITOR-024 | Замена фона слайда через общий медиа-пикер; уточнённый oracle AC5 и Figma 505:34691 | `REQ-EDITOR-SLIDE-BACKGROUND-MEDIA-001` | `TC-EDITOR-SLIDE-BACKGROUND-MEDIA-001..012` | `tests/ui/test_editor_slide_background_picker.py` (14 UI/E2E-узлов) и `framework_tests/test_slide_background_helpers.py` (9 офлайн-контрактов) в `slider-autotests/main@792ed9a` | [кейсы](../test-cases/editor-slide-background-media-picker.md); 28/28 PASS в Chrome и Яндекс после адресных повторов; `DESIGN_BASELINE_UNKNOWN`, `ACCEPTABLE_RENDERING_VARIANCE` и `AC12_SOURCE_BASELINE_GAP` сохранены как ограничения | accepted / permanent autotest | 2026-11-23 |
| TB-CHART-003 | Визуальное соответствие диаграммы, Bitrix 29062 | 8 замечаний Дизайнера и Figma 367:140847/367:148108/970:37650/3903:86827 | `TC-EDITOR-CHART-29062-001..008` и регресс затронутых chart UI-путей | `tests/ui/test_editor_chart_ui_visual_conformance.py` (19 нод) и 7 reviewed baseline в `slider-autotests/main@957c528`; oracle — computed style, DOM-геометрия, Figma и component screenshots | [кейсы](../test-cases/editor-chart-29062-visual-conformance.md); Chrome 19 PASS, Яндекс/Edge по 14 PASS + 5 Chromium-only visual skip; пользователь принял 10% changed-pixel tolerance только для toolbar baseline; продуктовых дефектов нет | accepted / product PASS | 2026-12-01 |
| TB-CHART-001 | Chart variants/data links | chart/editor checks | chart cases | editor content/stable contract tests | variant-by-variant and data-link oracle | partial | 2026-07-02 |
| TB-WEBSEARCH-001 | Web Search health/ask/responses | Web Search checks | WS cases | `test_critical14_audit.py` | auth/JWT product decision for v2 | partial | 2026-07-02 |

### Трассируемость Text Blocks

| Requirement ID | Scenario ID | Checklist ID | Manual ID | Test Case ID | Pytest node | Profile | Layer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| REQ-EDITOR-TEXT-UNDO-HEADER-001 | SCN-EDITOR-TEXT-UNDO-HEADER-001 | CHK-EDITOR-TEXT-UNDO-HEADER-001 | MAN-EDITOR-TEXT-UNDO-HEADER-001 | TC-EDITOR-TEXT-UNDO-HEADER-001 | tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_header_undo_redo_after_blur_restores_text_content[chromium-title] | text-blocks | stage_delta |
| REQ-EDITOR-TEXT-UNDO-KEYBOARD-001 | SCN-EDITOR-TEXT-UNDO-KEYBOARD-001 | CHK-EDITOR-TEXT-UNDO-KEYBOARD-001 | MAN-EDITOR-TEXT-UNDO-KEYBOARD-001 | TC-EDITOR-TEXT-UNDO-KEYBOARD-001 | tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_keyboard_undo_redo_after_blur_restores_text_content[chromium-title] | text-blocks | stage_delta |
| REQ-EDITOR-TEXT-EDIT-PERSISTENCE-001 | SCN-EDITOR-TEXT-EDIT-PERSISTENCE-001 | CHK-EDITOR-TEXT-EDIT-PERSISTENCE-001 | MAN-EDITOR-TEXT-EDIT-PERSISTENCE-001 | TC-EDITOR-TEXT-EDIT-PERSISTENCE-001 | tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_keeps_text_content[chromium-title] | text-blocks | stage_delta |
| REQ-EDITOR-TEXT-RELOAD-PERSISTENCE-001 | SCN-EDITOR-TEXT-RELOAD-PERSISTENCE-001 | CHK-EDITOR-TEXT-RELOAD-PERSISTENCE-001 | MAN-EDITOR-TEXT-RELOAD-PERSISTENCE-001 | TC-EDITOR-TEXT-RELOAD-PERSISTENCE-001 | tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_and_reload_keep_text_content[chromium-title] | text-blocks | stage_delta |

### Трассируемость принятых Editor interaction contracts

| Requirement ID | Checklist ID | Test Case ID | Pytest node | Layer | Статус |
| --- | --- | --- | --- | --- | --- |
| REQ-EDITOR-LIBRARY-FOLDER-NAME-001 | LIB-009 / SAN-067J | TC-EDITOR-LIBRARY-FOLDER-NAME-001 | `tests/ui/test_editor_library_folders.py::test_editor_library_folder_names_preserve_inner_dir_segments[chromium]` | stage_delta | accepted |
| REQ-EDITOR-LIBRARY-FOLDER-RENAME-001 | LIB-010 / SAN-067J | TC-EDITOR-LIBRARY-FOLDER-RENAME-001 | `tests/ui/test_editor_library_folders.py::test_editor_library_rename_preserves_inner_dir_segment[chromium]` | stage_delta | accepted |
| REQ-EDITOR-LIBRARY-FOLDER-UPLOAD-001 | LIB-011 / SAN-067J | TC-EDITOR-LIBRARY-FOLDER-UPLOAD-001 | `tests/ui/test_editor_library_folders.py::test_editor_library_upload_stays_in_nested_folder[chromium]` | stage_delta | accepted |
| REQ-EDITOR-LIBRARY-CREATE-FOCUS-001 | LIB-012 | TC-EDITOR-LIBRARY-CREATE-FOCUS-001 | `tests/ui/test_editor_library_folders.py::test_editor_library_create_input_receives_focus[chromium]` | stage_delta | accepted limitation / xfail |
| REQ-EDITOR-ERROR-OFFLINE-001 | EDIT-054 / SAN-067I | TC-EDITOR-OFFLINE-001 | `tests/ui/test_editor_error_modal_behavior.py::test_editor_offline_connection_warning_allows_continuing_work[chromium]` | stage_delta | accepted |
| REQ-EDITOR-TABLE-TAB-SELECTION-001 | EDIT-062 / SAN-067K | TC-EDITOR-TABLE-KEYBOARD-001 | `tests/ui/test_editor_tables_keyboard.py::test_editor_table_tab_selects_next_cell_until_enter_starts_editing[chromium]`, `...::test_editor_table_shift_tab_selects_previous_cell_until_enter_starts_editing[chromium]` | stage_delta | accepted |
| REQ-EDITOR-TABLE-HORIZONTAL-NAV-001 | EDIT-063 / SAN-067K | TC-EDITOR-TABLE-KEYBOARD-002 | `tests/ui/test_editor_tables_keyboard.py::test_editor_table_horizontal_arrows_move_between_cells_at_text_boundaries[chromium]` | stage_delta | accepted |
| REQ-EDITOR-TABLE-VERTICAL-NAV-001 | EDIT-064 / SAN-067K | TC-EDITOR-TABLE-KEYBOARD-003 | `tests/ui/test_editor_tables_keyboard.py::test_editor_table_vertical_arrows_move_between_rows_at_text_boundaries[chromium]` | stage_delta | accepted |
| REQ-EDITOR-SHAPE-FONT-PERSISTENCE-001 | EDIT-065 / SAN-067L | TC-EDITOR-SHAPE-FONT-001 | manual retest; AUTO-097 | not automated | conditionally accepted / rework pending |
| REQ-EDITOR-SHAPE-FONT-SYNC-001 | EDIT-066 / SAN-067L | TC-EDITOR-SHAPE-FONT-002 | manual retest; AUTO-097 | not automated | conditionally accepted / rework pending |
| REQ-EDITOR-GROUP-FONT-PANEL-001, REQ-EDITOR-GROUP-FONT-HISTORY-001 | EDIT-067..068 / SAN-067L | TC-EDITOR-SHAPE-FONT-003 | manual retest; AUTO-097 | not automated | conditionally accepted / rework pending |
| REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-CONTENT-SCOPE | NUM-STATE / NUM-SCOPE | TC-EDITOR-SLIDE-NUMERATION-CONTENT-SCOPE-001 | `test_editor_global_numeration_is_saved_immediately`, `test_editor_numeration_off_then_current_scope_has_exact_slide_set`, `test_editor_new_slide_inherits_global_numeration_and_live_order`, `test_editor_off_created_slides_receive_full_sequence_in_edit_mode` | stage_delta | automated / rework baseline |
| REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-TITLE-VISIBILITY | NUM-TITLE | TC-EDITOR-SLIDE-NUMERATION-TITLE-VISIBILITY-001 | `test_editor_title_numeration_can_be_enabled_and_disabled_independently`, `test_editor_preview_preserves_numeration_sequence`, `test_editor_public_link_view_preserves_numeration_sequence` | stage_delta | automated / FT.17 modes corrected |
| REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-STRUCTURAL-ORDER | NUM-STRUCT | TC-EDITOR-SLIDE-NUMERATION-STRUCTURAL-ORDER-001 | `test_editor_duplicate_recalculates_canvas_numeration_live`, `test_editor_deleting_first_slide_recalculates_global_numeration`, `test_editor_moving_last_slide_to_first_recalculates_global_numeration` | stage_delta | automated / transient duplicate state stabilized |
| REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-LOCAL-OVERRIDE | NUM-TEXT / NUM-VISUAL | TC-EDITOR-SLIDE-NUMERATION-LOCAL-OVERRIDE-001 | `test_editor_empty_numeration_text_persists_after_reload`, `test_editor_numeration_text_wraps_grows_and_persists`, `test_editor_minimal_and_unicode_numeration_text_persist`, `test_editor_default_numeration_placeholder_matches_accepted_layout`, `test_editor_numeration_tooltip_is_below_trigger` | stage_delta | automated + Figma/Wiki movement oracle gap |
| REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-HISTORY-PERSISTENCE | NUM-HISTORY / NUM-NFR | TC-EDITOR-SLIDE-NUMERATION-HISTORY-PERSISTENCE-001 | `test_editor_local_numeration_text_undo_redo_and_reload`, `test_editor_numeration_transitions_do_not_reload_main_frame`, `test_editor_default_numeration_typography_matches_requirement` | stage_delta / known issue | one strict xfail: Wiki 10 px Regular vs runtime 20 px |
| REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-EXPORT-PARITY | NUM-EXPORT | TC-EDITOR-SLIDE-NUMERATION-EXPORT-PARITY-001 | `test_editor_numeration_export_artifact_contract`, `tests/test_pptx_convert.py::test_pptx_convert_preserves_automatic_numeration` | stage_delta | automated artifact contract; product verdict remains REJECT |
| REQ-EDITOR-LAYERS-CANDIDATE-001-INVENTORY | LAY-INVENTORY | TC-EDITOR-LAYERS-INVENTORY-001 | `test_layers_panel_lists_seeded_object_types_on_separate_slides`, `test_created_complex_content_is_persisted_and_listed_as_layer` | stage_delta | 3 PASS; text/shape/image/table/chart |
| REQ-EDITOR-LAYERS-CANDIDATE-001-VISIBILITY | LAY-VISIBILITY | TC-EDITOR-LAYERS-VISIBILITY-001 | `test_layer_visibility_transition_for_each_primary_object_type`, `test_created_complex_layer_visibility_round_trip_persists_across_reload`, `test_media_layer_visibility_round_trip_persists_across_reload`, `test_extended_media_layer_visibility_transition` | stage_delta | hide/show persisted for text, shape, image, table, chart, video, embed and model3d |
| REQ-EDITOR-LAYERS-CANDIDATE-001-LOCK | LAY-LOCK | TC-EDITOR-LAYERS-LOCK-001 | `test_layer_lock_transition_for_each_primary_object_type`, `test_extended_media_layer_lock_transition`, `test_locked_layer_cannot_be_selected_from_layers_panel` | stage_delta | transitions and locked-panel non-selection PASS |
| REQ-EDITOR-LAYERS-CANDIDATE-001-ORDER-NAME | LAY-ORDER / LAY-NAME | TC-EDITOR-LAYERS-ORDER-NAME-001 | `test_layer_order_matches_zindex_and_context_reorder_persists`, `test_layer_drag_and_drop_reorder_persists`, `test_deleted_layer_number_is_not_reused`, `test_layer_custom_name_boundary_and_fallback_persist` | stage_delta | automated / passed |
| REQ-EDITOR-LAYERS-CANDIDATE-001-GROUP | LAY-GROUP | TC-EDITOR-LAYERS-GROUP-001 | `test_group_layers_hide_lock_and_ungroup_preserve_children`, `test_non_groupable_layer_type_suppresses_group_action` | stage_delta | 4 PASS + manual context-menu oracle |
| REQ-EDITOR-LAYERS-CANDIDATE-001-SLIDE-ISOLATION | LAY-SLIDE-ISOLATION | TC-EDITOR-LAYERS-SLIDE-ISOLATION-001 | `test_duplicated_slide_layers_have_independent_hide_and_lock_state` | stage_delta | automated / passed |
| REQ-EDITOR-LAYERS-CANDIDATE-001-BRANDING-SCOPE | LAY-BRANDING-SCOPE | TC-EDITOR-LAYERS-BRANDING-SCOPE-001 | `test_editor_hiding_global_branding_layer_affects_only_current_slide` | stage_delta | logo и numeration PASS после reload; локальное изменение не затрагивает другие слайды |

## Правило обновления

1. Новая строка добавляется только после принятой задачи или подтверждённого
   baseline-аудита.
2. `skip-prone`, `xfail-known-bug` и `manual gate` не считаются полным
   автоматизированным покрытием.
3. При добавлении автотеста обновляются `Automation`, `Manual / GAP / AUTO` и
   `Last verified`; если автотест невозможен, указывается причина блокировки.
## Knowledge ledger summary

| Requirement family | Scenario set | Permanent automation | Decision |
| --- | --- | --- | --- |
| REQ-EDITOR-GROUP-RESIZE-LINES-001 | SCN-EDITOR-GROUP-RESIZE-LINES-* | 4 exact `test_editor_group_line_resize.py` nodes | oracle v2 / UI not_run |
| REQ-EDITOR-SLIDE-SIZE-001..009 | SCN-EDITOR-SLIDE-* | fit/no-scale/centering nodes + manual gaps | mixed / centering FAIL |
| REQ-EDITOR-GROUP-GRADIENT-READONLY-001 | SCN-EDITOR-GROUP-GRADIENT-MENU-READONLY-001 | manual/runtime characterization; permanent node отсутствует | accepted / automation gap |
| REQ-EDITOR-ERROR-LAYER-001..007 | SCN-EDITOR-ERROR-* | `tests/ui/test_editor_error_modal_behavior.py` exact nodes in ledger | product accepted / one locator drift |
| REQ-TEMPLATE-CREATION-FLOW-001 | SCN-TEMPLATE-CREATE-NEW-001, SCN-TEMPLATE-SAVE-AS-RELOAD-001 | manual accepted + соседний Template API regression | accepted / cross-repository UI gap |
| REQ-EDITOR-OFFLINE-MEDIA-001 | SCN-EDITOR-OFFLINE-DROP-PERSISTENCE-001 | exact drop node + manual 51-character boundary | known issue / retest required |
| REQ-EDITOR-LIBRARY-NAME-LIMIT-001..002; REQ-EDITOR-OFFLINE-MEDIA-002; REQ-EDITOR-MEDIA-FILENAME-001; REQ-EDITOR-OFFLINE-REQUESTS-001 | SCN-EDITOR-LIBRARY-*, SCN-EDITOR-OFFLINE-CLIPBOARD-*, SCN-EDITOR-MEDIA-* | candidate coverage; не normative oracle | historical / mixed |

## Оформление и структура списков

| Requirement | Scenario | Test case | Automation | Покрытие |
| --- | --- | --- | --- | --- |
| REQ-EDITOR-LIST-MARKER-STYLE-001 | SCN-EDITOR-LIST-MARKER-STYLE-001 | TC-EDITOR-LIST-MARKER-STYLE-001 | `tests/ui/test_editor_format_painter.py::test_format_painter_list_marker_matches_first_character[chromium-bullet]`<br>`tests/ui/test_editor_format_painter.py::test_format_painter_list_marker_matches_first_character[chromium-ordered]` | stage_delta / PASS, Chrome и Яндекс, 2026-10-15 |
| REQ-EDITOR-IMAGE-UPLOAD-ERROR-LOCAL-001 | SCN-EDITOR-IMAGE-UPLOAD-ERROR-001 | TC-EDITOR-IMAGE-UPLOAD-ERROR-LOCAL-001 | `tests/ui/test_editor_image_upload_error_modal.py::test_local_image_upload_shows_error_modal[chromium-unsupported_qa.txt]` | stage_delta / PASS, Chrome, 2026-10-28 |
| REQ-EDITOR-IMAGE-UPLOAD-ERROR-LIBRARY-001 | SCN-EDITOR-IMAGE-UPLOAD-ERROR-001 | TC-EDITOR-IMAGE-UPLOAD-ERROR-LIBRARY-001 | `tests/ui/test_editor_image_upload_error_modal.py::test_library_image_upload_shows_error_modal[chromium]` | stage_delta / PASS, Chrome, 2026-10-28 |
| REQ-EDITOR-LIST-HISTORY-001 | SCN-EDITOR-LIST-HISTORY-001 | TC-EDITOR-LIST-HISTORY-001 | `tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-history-bullet]`<br>`tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-history-ordered]` | stage_delta / PASS, Chrome и Яндекс, 2026-10-15 |
| REQ-EDITOR-LIST-NESTING-PERSISTENCE-001 | SCN-EDITOR-LIST-NESTING-PERSISTENCE-001 | TC-EDITOR-LIST-NESTING-PERSISTENCE-001 | `tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-nested-bullet]`<br>`tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-nested-ordered]` | stage_delta / PASS, Chrome и Яндекс, 2026-10-15 |
| REQ-EDITOR-LIST-MIXED-PERSISTENCE-001 | SCN-EDITOR-LIST-MIXED-PERSISTENCE-001 | TC-EDITOR-LIST-MIXED-PERSISTENCE-001 | `tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-mixed-bullet]`<br>`tests/ui/test_editor_format_painter.py::test_format_painter_list_history_and_structure[chromium-mixed-ordered]` | stage_delta / PASS, Chrome и Яндекс, 2026-10-15 |
| REQ-EDITOR-FORMAT-PAINTER-RANGE-PERSISTENCE-001 | SCN-EDITOR-FORMAT-PAINTER-RANGE-PERSISTENCE-001 | TC-EDITOR-FORMAT-PAINTER-RANGE-PERSISTENCE-001 | `tests/ui/test_editor_format_painter.py::test_editor_format_painter_atomic_marks_scope_to_range_only[chromium]` | stage_delta / PASS, Chrome и Яндекс, 2026-10-15 |

## Логические операции и фотоконтейнеры

| Requirement | Scenario | Test case | Automation | Покрытие |
| --- | --- | --- | --- | --- |
| REQ-EDITOR-BOOLEAN-FIGURE-GEOMETRY-001 | SCN-EDITOR-BOOLEAN-GEOMETRY-001 | TC-EDITOR-BOOLEAN-FIGURE-GEOMETRY-001 | `tests/ui/test_editor_boolean_image_operations.py::test_boolean_geometry_and_reopen[chromium-union]` | stage_delta / PASS, Chrome и Яндекс, 2026-10-28 |
| REQ-EDITOR-BOOLEAN-IMAGE-001 | SCN-EDITOR-BOOLEAN-IMAGE-001 | TC-EDITOR-BOOLEAN-IMAGE-001 | `tests/ui/test_editor_boolean_image_operations.py::test_raster_shape_operations_available[chromium-union]` | stage_delta / PASS, Chrome и Яндекс, 2026-10-28 |
| REQ-EDITOR-BOOLEAN-INTERSECT-DISABLED-001 | SCN-EDITOR-BOOLEAN-INTERSECT-DISABLED-001 | TC-EDITOR-BOOLEAN-INTERSECT-DISABLED-001 | `tests/ui/test_editor_boolean_image_operations.py::test_disjoint_intersection_disabled[chromium]` | stage_delta / PASS, Chrome и Яндекс, 2026-10-28 |
| REQ-EDITOR-BOOLEAN-IMAGE-FILL-001 | SCN-EDITOR-BOOLEAN-IMAGE-FILL-001 | TC-EDITOR-BOOLEAN-IMAGE-FILL-001 | `tests/ui/test_editor_boolean_image_operations.py::test_image_fill_rotation_and_fragments[chromium-subtract]` | stage_delta / PASS, Chrome и Яндекс, 2026-10-28 |
| REQ-EDITOR-TEMPLATE-IMAGE-CONTAINER-SHAPE-001 | SCN-EDITOR-TEMPLATE-IMAGE-CONTAINER-001 | TC-EDITOR-TEMPLATE-IMAGE-CONTAINER-SHAPE-001 | `tests/ui/test_editor_boolean_image_controls.py::test_shaped_photo_template_container_available[chromium]` | stage_delta / PASS, Chrome и Яндекс, 2026-10-28 |
| REQ-EDITOR-TEMPLATE-IMAGE-CONTAINER-RASTER-001 | SCN-EDITOR-TEMPLATE-IMAGE-CONTAINER-001 | TC-EDITOR-TEMPLATE-IMAGE-CONTAINER-RASTER-001 | `tests/ui/test_editor_boolean_image_controls.py::test_raster_template_container_roundtrip[chromium]` | stage_delta / PASS, Chrome и Яндекс, 2026-10-28 |
| REQ-EDITOR-OPACITY-UI-001 | SCN-EDITOR-OPACITY-UI-001 | TC-EDITOR-OPACITY-UI-001 | `tests/ui/test_editor_boolean_image_controls.py::test_ui_opacity_survives_load_save_and_union[chromium]` | stage_delta / PASS, Chrome, 2026-10-28 |

[Принятый контракт и тестовые данные](../test-cases/editor-boolean-image-operations.md).

[Принятый контракт и тестовые данные](../test-cases/editor-list-format-persistence.md).

## Изменение ширины повёрнутого текста

[Принятый контракт и точные pytest nodes всех 12 кейсов](../test-cases/editor-rotated-text-resize.md).
Модуль `tests/ui/test_editor_rotated_text_resize.py`, слой `stage_delta`.
Stage 38cb6ebf1, Chrome и Яндекс Браузер: по 24 PASS, 2026-11-19.

## Замена фона слайда через общий медиа-пикер

Принятая трассируемость: [кейсы](../test-cases/editor-slide-background-media-picker.md).
Слой `stage_delta`, постоянные узлы в `slider-autotests/main@792ed9a`.

| Requirement ID | Checklist ID | Test Case ID | Pytest node | Статус |
| --- | --- | --- | --- | --- |
| REQ-EDITOR-SLIDE-BACKGROUND-MEDIA-001 | EDIT-035 | TC-EDITOR-SLIDE-BACKGROUND-MEDIA-001 | `tests/ui/test_editor_slide_background_picker.py::test_shape_media_does_not_change_slide[chromium]` | accepted |
| REQ-EDITOR-SLIDE-BACKGROUND-MEDIA-001 | EDIT-035 | TC-EDITOR-SLIDE-BACKGROUND-MEDIA-003 | `tests/ui/test_editor_slide_background_picker.py::test_catalog_background_is_rendered_and_saved[chromium-giphy]` | accepted |
| REQ-EDITOR-SLIDE-BACKGROUND-MEDIA-001 | EDIT-035 | TC-EDITOR-SLIDE-BACKGROUND-MEDIA-006 | `tests/ui/test_editor_slide_background_picker.py::test_local_background_history_and_reopen[chromium]` | accepted |
| REQ-EDITOR-SLIDE-BACKGROUND-MEDIA-001 | EDIT-035 | TC-EDITOR-SLIDE-BACKGROUND-MEDIA-007 | `tests/ui/test_editor_slide_background_picker.py::test_export_contains_selected_slide_background[chromium]` | accepted |
| REQ-EDITOR-SLIDE-BACKGROUND-MEDIA-001 | EDIT-035 | TC-EDITOR-SLIDE-BACKGROUND-MEDIA-009 | `tests/ui/test_editor_slide_background_picker.py::test_background_picker_matches_updated_figma[chromium]` | FACT с DESIGN_BASELINE_UNKNOWN |
| REQ-EDITOR-SLIDE-BACKGROUND-MEDIA-001 | EDIT-035 | TC-EDITOR-SLIDE-BACKGROUND-MEDIA-010 | `tests/ui/test_editor_slide_background_picker.py::test_media_entry_exposes_video_tab[chromium]` | accepted |

Полный перечень узлов и ограничений — в принятом документе кейсов; визуальный
узел не превращает `DESIGN_BASELINE_UNKNOWN` в pixel-perfect oracle.

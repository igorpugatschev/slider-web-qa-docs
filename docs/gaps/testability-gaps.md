# Пробелы тестируемости

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: normalized gap analysis, accepted editor evidence and automation backlog
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: hooks, fixtures, read-back contracts and manual-only blockers
manual_gap: требует согласования с frontend/backend/product owners
```

Эти gaps не всегда являются product bugs. Чаще это отсутствие стабильных
контрактов, без которых автотест будет хрупким или опасным для данных.

| ID | Область | Что мешает автоматизации | Что нужно |
| --- | --- | --- | --- |
| TG-EDITOR-001 | Canvas selection | нет стабильного `selected-object`/`element-{id}`/geometry read-back | test ids and debug read-back selected item |
| TG-EDITOR-002 | Drag/resize/crop | handles определяются координатно, oracle нестабилен | `resize-handle-*`, `crop-handle-*`, before/after geometry |
| TG-EDITOR-003 | SVG color panel | color bubbles and selected colors читаются только через DOM/computed-style | `svg-color-*` hooks and selected item media read-back |
| TG-EDITOR-004 | Tables | нужен table read-back для cells/merged/style/save/reload | DOM/debug contract or API artifact oracle |
| TG-EDITOR-005 | PDF artifact | Артефакт автоматизирован через реальный print DOM и Chromium; системный OS print/save dialog остаётся вне этой автоматизации | [Реализованный harness и ограничения](editor-pdf-export-accepted-with-findings.md) |
| TG-EDITOR-006 | Video insert | нет полного local/external video preview/read-back oracle | fixtures, permission/network handling, preview state |
| TG-EDITOR-007 | AI/voice | browser permissions, budget guard and generated artifact read-back absent | controlled AI account, evaluator envelope, permission fixtures |
| TG-DASH-001 | Dashboard destructive actions | rename/delete/account/subscription unsafe without isolated data | sandbox accounts and cleanup contracts |
| TG-PAY-001 | Payment callbacks | external money/callback flow | Tinkoff sandbox and callback receiver |
| TG-OAUTH-001 | OAuth callbacks | real providers unstable for automation | provider mocks or lower-env OAuth apps |
| TG-PPTX-001 | PPTX artifact | created dashboard artifact cleanup/read-back unclear | disposable presentation strategy |
| TG-SEC-001 | Rate-limit | quota may affect shared env | agreed endpoint, limits and test quota |
| TG-FONT-001 | Fonts | upload/delete/read-back can mutate user data | isolated account, font fixtures and cleanup |
| TG-TMPL-001 | Templates | delete/team actions mutate shared templates | QA-owned templates and cleanup |
| TG-TMPL-LEGACY-001 | Миграция режима изображения в старых шаблонах | Реального шаблона до 16.07.2026 нет в доступных данных; создание такого шаблона через текущий UI не воспроизводит исторические данные | Архивный обезличенный fixture или контролируемый снимок шаблона до миграции с владельцем и ожидаемым режимом; затем сквозной прогон `TC-EDITOR-TEMPLATE-IMAGE-FIT-001` |

## Как использовать

1. Если testability gap закрыт, обновить `coverage-gaps.md`,
   `automation-backlog.md` и `traceability/coverage-matrix.md`.
2. Если gap остаётся, тест-кейс может быть `manual-only`, но не `strict`.
3. В acceptance отчёте указывать, это product defect или limitation of
   testability.
## Актуальные testability gaps

| Gap | Функциональность | Причина | Следующее доказательство |
| --- | --- | --- | --- |
| GAP-EDITOR-ERROR-DARK-THEME-001 | ErrorModal dark theme | Нет принятого contrast oracle | вычисляемый contrast и visual acceptance |

## QA-base gaps 2026-08-13

- `DASH-AUTH-004`: нужен task-owned refresh-denial fixture, observable replay=0 и cleanup; owner Dashboard Auth + QA.
- `EF-AUTH-003`: нужен публичный stable re-auth marker и invalid-session fixture; owner Editor Auth + QA.
- `LAND-BASE-003-01`: исторические pre-product orchestration failures дополнены
  `PROBE_BUG / CAPTCHA_VARIANT_NOT_BOUND`; active CAPTCHA variant не наблюдался,
  product verdict и runtime credit не выданы. Следующая ревизия должна применять
  branch-neutral public locator либо сначала наблюдать source-selected variant.

## Кастомные шрифты в UI-сессиях (28746, 01.10.2026)

**Симптом:** в автоматизированной UI-сессии клиент не запрашивает каталог пользовательских шрифтов
(`GET /api/v2/fonts/user` отсутствует в сети) и не загружает бинарники из `customFontFamilies`
презентации (`/static/cloud/fonts/...` — 0 запросов), хотя код-путь существует
(`FileStore.syncUserFonts` → `getUserFontsApi`, `applyUserFontsList`, `SliderFonts` IDB) и API
отвечает штатно (`POST /api/v1/fonts` → 200 `{success:true,data:{id,name,url}}`).
**Следствие:** выбор кастомного семейства в настройках стиля не воспроизводится автоматически;
UI-сценарии шрифтов переводятся в manual/skip с причиной.
**Что проверяется автоматически:** API-контракт (12 passed), персистенция payload, содержимое
экспортированного PPTX. **Ручной оракул:** загрузка/применение/сохранение/удаление начертаний (владелец).
**Evidence:** CDP-пробы 01.10.2026 (3 сценария), `.reports/qa-28746/qa-evidence-stage.json`.

## GAP-EDITOR-MEDIA-ACTUAL-FILENAME-READBACK-001: source-разбор завершён

Прежняя формулировка об отсутствии read-back была неполной. Flask@01974fa8
имеет GET `/api/v1/library/file/meta?src=...` (db_src/href/name_file) и
GET `/api/v1/library/file/download?src=...`. Physical basename — UUID.ext;
name_file и original multipart name отдельны. Upload возвращает id_file/src;
сопоставить их со своей записью через authenticated tree, затем читать только
этот src. Metadata endpoint публичный, поэтому сам по себе owner auth не доказывает.

Статус: SOURCE_SEAM_FOUND, runtime NOT_VERIFIED. Требование
`REQ-EDITOR-MEDIA-FILENAME-001-SERVER-FILENAME-READBACK` переведено в
AUTOMATION_GAP, не в PASS. Владелец — QA/SDET; trigger — при разрешённом testing
реализовать own upload/tree/meta/download/rename/delete lifecycle и подтвердить
exact bytes/path и cleanup absence. [Подробности](requirements-without-scenarios-reconciliation.md#req-editor-media-filename-001-server-filename-readback).

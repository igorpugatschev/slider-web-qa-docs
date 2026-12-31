# Тестовая база по видеоматериалам Slider AI

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Test Basis Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: accepted video catalog; current source/runtime/test evidence
last_verified: 2026-07-16
acceptance_gate: accepted evidence only
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: video-derived discovery evidence and freshness classification
manual_gap: video claims do not become oracle without source/runtime confirmation
```

> Источник видео: `https://vkvideo.ru/@slider_presentations/all`.

## Назначение

Этот документ фиксирует правила использования видеоматериалов в командной
QA-базе. Видео не являются первоисточником текущего поведения продукта:
актуальные исходники, runtime evidence и уже существующие автотесты имеют
приоритет. Видео используются как discovery-источник: помогают найти
пользовательские сценарии, старые продуктовые обещания, gaps и manual checks,
но не должны автоматически становиться assert-ами.

## Evidence sources

| Источник | Статус | Как использован |
|---|---|---|
| Принятый каталог видеоматериалов Slider AI | `VIDEO_CATALOG` | Список роликов, ссылок и пользовательских сценариев; исходные рабочие файлы не являются частью командной базы. |
| SocratiCode `/home/qa/CodexCLI` | `green` | Проверка владельцев QA-control docs. |
| SocratiCode `/home/qa/slider/slider-autotests` | `green` | Проверка текущих тестовых областей и `impact_mapping.json`. |
| SocratiCode `/Volumes/SliderCS/slider/slider-web-editor` | `green` | Read-only source confirmation по editor/video/chart/fonts/AI/offline темам. |
| SocratiCode `/Volumes/SliderCS/slider/slider-ai-dashboard-frontend` | `green` | Context source для dashboard/frontend границ. |
| SocratiCode `/Volumes/SliderCS/slider/pptx-converter-service` | `green` | Context source для PPTX import/export границ. |

Context7: `SKIP(external docs not needed)` - задача не меняет API библиотек,
pytest/Playwright код или SDK-интеграции.

## Правило свежести

| Статус | Значение | Разрешённое действие |
|---|---|---|
| `CURRENT_SOURCE_CONFIRMED` | Сценарий из видео подтверждён свежими исходниками и/или текущими pytest/docs. | Можно использовать как test basis или regression candidate. |
| `CURRENT_DOCS_CONFIRMED` | Сценарий уже есть в QA-control docs/tests, но не перепроверялся runtime в этой задаче. | Ссылаться на существующее покрытие, не дублировать. |
| `VIDEO_ONLY_REVIEW_REQUIRED` | Сценарий есть только в видео/конспекте или подтверждён неполно. | Перед автотестом нужен source/runtime review. |
| `STALE_OR_CONFLICT_RISK` | Видео описывает старую модель, PowerPoint-надстройку, маркетинг или поведение, которое конфликтует с текущими docs/source. | Не использовать как assert без отдельного product decision. |
| `OUT_OF_SCOPE_SLIDER_AUTOTESTS` | Видео не даёт test surface для `slider-autotests`. | Не переносить в QA-control кроме справочного упоминания. |

## Матрица свежести по областям

| ID | Область из видео | Freshness | Текущее evidence | QA-решение |
|---|---|---|---|---|
| VQA-001 | Типы диаграмм Slider: waterfall, stacked, 100%, Gantt, Mekko, grouped, line, pie, doughnut, area, radar | `CURRENT_SOURCE_CONFIRMED` | `slider-web-editor`: `src/lib/Chart/variants.tsx`, `src/model/Item/chart.ts`, registration в `slider-chart-editor.js`; `slider-autotests`: `test_editor_content_creation.py`, `test_editor_stable_contracts.py` проверяют chart menu/basic creation | Использовать как основу для chart variants backlog; полный variant-by-variant UI/read-back ещё gap. |
| VQA-002 | Привязки данных диаграмм, Excel/update links | `CURRENT_SOURCE_CONFIRMED` с `runtime gap` | `slider-chart-editor.js` содержит data links/update strings и Excel/data-link model; текущие `slider-autotests` не доказывают полный Excel-linked chart update | Добавить в traceability/backlog как UI+file gap, не считать закрытым. |
| VQA-003 | ИИ-диаграммы из PPTX/Excel/голоса | `VIDEO_ONLY_REVIEW_REQUIRED` | Source подтверждает AI editor tools и chart tool calls, но не подтверждает весь видео flow как стабильный runtime contract | Перед тестом нужен отдельный AI transport + artifact oracle: входной файл/voice command -> chart item -> read-back данных. |
| VQA-004 | Вставка видео: local file, YouTube, Rutube, Vimeo, autoplay, loop | `CURRENT_SOURCE_CONFIRMED` с `coverage gap` | `VideoItem` поддерживает `rutube/youtube/vimeo/local`, `autoplay`, `loop`, `startTimeVideo`; `Video.tsx` строит embed URLs; есть unit tests и `test_editor_video_radius.py`, но общего positive insert/embed gate нет | Создать backlog для positive UI gate по local/external video, autoplay/loop/start time и cleanup. |
| VQA-005 | PDF export и selectable text | `CURRENT_DOCS_CONFIRMED` + `STALE_OR_CONFLICT_RISK` | Текущий PDF settings flow в `test_editor_pdf_export_settings.py` доказывает modal/storage/`window.print()`; docs фиксируют OS print/save dialog и artifact inspection как manual/harness gate | Видео не должно подменять текущий oracle. Browser download ожидание для PDF settings считается устаревшим. |
| VQA-006 | Экспорт PPTX: шрифты/переход `Трансформация` после экспорта | `VIDEO_ONLY_REVIEW_REQUIRED` | Есть API export tests и PDF settings coverage; видео описывает пользовательскую ручную корректировку в PowerPoint, не текущий web-editor export contract | Использовать только как manual exploratory checklist для artifact inspection после отдельного source/runtime review. |
| VQA-007 | Пользовательские шрифты | `CURRENT_SOURCE_CONFIRMED` + `known api gap` | `slider-web-editor`: `services/api/fonts.ts`, font sync через IndexedDB/user fonts; QA docs уже фиксируют `FONT-002/003/007/010` gaps | Видео подтверждает бизнес-важность, но не закрывает multipart/raw-body, delete read-back и isolation gaps. |
| VQA-008 | Text AI: rewrite, reduce, new text, translate | `CURRENT_SOURCE_CONFIRMED` | `useTextAiTools.tsx`, text AI prompts/storybook mocks; `slider-autotests`: `test_ai_contracts.py`, `test_editor_dashboard_ai_layer.py`, AI quality docs | Transport/UI частично покрыты; semantic quality и artifact correctness остаются AI quality layer. |
| VQA-009 | Перевод блока/слайда/презентации | `CURRENT_DOCS_CONFIRMED` с `quality gap` | `FIGMA_EDITOR_SUMMARY.md` и `test_ai_contracts.py` фиксируют translation controls/scope/no auto-send; source содержит text translation tools | Не считать качественный перевод закрытым без evaluator/manual oracle. |
| VQA-010 | Голосовой помощник и микрофон | `CURRENT_SOURCE_CONFIRMED` с `manual/runtime gap` | `useSpeechRecognition.ts` подтверждает browser SpeechRecognition и ошибки `audio-capture/not-allowed/network`; `FIGMA_EDITOR_SUMMARY.md` держит voice assistant visual/manual items | Добавить backlog: permission denied, unsupported browser, interrupted recording, command -> AI tool call. |
| VQA-011 | Офлайн-работа редактора | `VIDEO_ONLY_REVIEW_REQUIRED` | Source hints: `LoadSlidesStore` checks `LoaderStore.prevStatus === 'OFFLINE'`, fonts IndexedDB; QA docs уже имеют `AUTO-083` offline/error-boundary gap | Видео нельзя использовать как proof синхронизации. Нужен Playwright network emulation/runtime oracle. |
| VQA-012 | Таблицы из Excel/Word, resize, merge cells | `CURRENT_DOCS_CONFIRMED` | QA docs и `slider-autotests` уже имеют отдельный table regression plan/package; видео ниже по приоритету, чем docs 2026-06-24/25 | Не дублировать. Видео можно использовать только для exploratory examples. |
| VQA-013 | Фигуры, линии, SVG recolor, crop/resize, gradients | `CURRENT_DOCS_CONFIRMED` | Есть принятое feature evidence и backlog items `AUTO-088..091`; provenance хранится в `../traceability/requirement-provenance.md` | Видео старее принятого QA evidence; использовать только как historical signal. |
| VQA-014 | Собственные шаблоны и AI-generation внутри шаблона | `VIDEO_ONLY_REVIEW_REQUIRED` | Текущие tests покрывают templates popup/basic dashboard/template APIs, но не полный custom-template AI binding | Требует source/runtime discovery и безопасных template fixtures. |
| VQA-015 | PowerPoint-надстройка, уроки N1-N13 | `STALE_OR_CONFLICT_RISK` / `OUT_OF_SCOPE_SLIDER_AUTOTESTS` | `slider-autotests` покрывает web/API/UI слой; PowerPoint add-in lessons не являются текущим source feed для web editor | Не переносить в `slider-autotests` как обязательный regression surface без отдельной задачи по add-in. |
| VQA-016 | Маркетинг, интервью, розыгрыши, общие советы по презентациям | `OUT_OF_SCOPE_SLIDER_AUTOTESTS` | Нет product contract для API/UI автотестов | Не включать в QA-control, кроме контентного справочника вне `slider-autotests`. |

## Сценарии и пробелы автоматизации

| Scenario | Priority | Automation target | Test data | Manual gap reason |
|---|---|---|---|---|
| Chart variant smoke: все source-confirmed chart groups открываются в UI и создают chart item без 5xx/critical console | P1 | Расширение существующего editor content layer | Disposable presentation, stable chart menu locators, debug/read-back item type | Сейчас есть только basic chart creation; variant list и read-back не покрыты. |
| Data-linked chart update from Excel-like fixture | P1 | UI + file/API helper | Small `.xlsx`, chart data-link read-back/debug state | Требуется устойчивый upload/data-link oracle и cleanup. |
| Video insert positive: local MP4 + external YouTube/Rutube/Vimeo URL | P1 | UI Playwright | Small MP4 fixture outside git, safe external URLs, disposable presentation | Текущий video-radius test закрывает controls/radius, но не весь insert/embed contract. |
| Video behavior: autoplay/loop/start time in preview | P1 | UI + source/read-back | Disposable presentation, preview mode, iframe/local video oracle | Нужны stable selected video/debug state и browser media behavior constraints. |
| PDF artifact inspection after current print-flow | P1 | Separate harness/manual | Saved PDF artifact, vector vs bitmap/safety cases | Browser OS print/save dialog не автоматизирован текущим pytest. |
| Font upload/delete/isolation read-back | P1/P2 | API pytest | Unique TTF/OTF fixtures, two accounts, cleanup | Уже известный `FONT-*` gap; видео только усиливает бизнес-важность. |
| Voice assistant negative/permission states | P2 | Playwright browser permission fixture | Chromium permission deny/allow, unsupported API stub | SpeechRecognition зависит от браузера/permission; full voice command needs AI budget. |
| Offline mode recovery | P1 | Playwright network emulation | Disposable presentation, network offline/online, health/log oracle | Video-only claim; нужен source/runtime proof синхронизации. |
| AI-generated chart from file/voice/text | P0/P1 | AI transport + artifact/eval layer | Small PPTX/XLSX, prompt fixtures, budget guard | Нужны oracle результата и лимит затрат; не смешивать с basic editor regression. |
| Custom template AI generation | P1 | UI/API with template fixtures | Controlled template, cleanup, generated artifact read-back | Без управляемых шаблонов тест опасен для данных и flaky. |

## Ограничения применения

- Не добавлять автотесты по PowerPoint-надстройке N1-N13: это отдельный продуктовый
  surface и не подтверждён как текущий web/API contract.
- Не переписывать существующие PDF export assertions под старое видео-ожидание
  browser download: актуальная модель PDF settings использует `window.print()`
  и manual/harness artifact gate.
- Не считать голосовой ввод, офлайн-синхронизацию и AI-диаграммы закрытыми по
  факту наличия видео. Это кандидаты на отдельный runtime/source review.
- Не дублировать таблицы/SVG/crop/gradient в новом тестовом плане: более свежие
  targeted QA документы уже сильнее видеоматериалов.

## Правило обновления

Новый сценарий из видео попадает в чек-лист или тест-кейс только после
подтверждения актуальными исходниками, runtime evidence либо уже принятым
функциональным контрактом. Рабочие конспекты и локальные evidence paths в
командную базу не переносятся.

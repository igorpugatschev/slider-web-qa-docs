# Figma Editor summary owner

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Test Basis Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: accepted Figma/source/runtime evidence migrated 2026-07-04
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: Editor Figma-derived test basis and testability backlog
manual_gap: detailed pytest state remains in slider-autotests technical docs
```

> Обновлено: 2026-06-11.
> Scope: Slider AI Editor Figma states -> `slider-autotests` pytest/docs.
> Technical pytest source: `slider-autotests/docs/ui/Figma_Editor_Test_Cases.md`.

## Роль документа

`slider-qa-docs` хранит командную выжимку по Figma-derived покрытию Редактора:
слои проверки, backlog, ожидания локаторов, manual/visual сценарии и кандидаты
на автоматизацию. Репозиторий `slider-autotests` хранит текущее техническое состояние
pytest и сам фреймворк автотестов.

## Текущее состояние в slider-autotests

| Источник | Состояние на 2026-06-11 |
| --- | --- |
| `docs/ui/Figma_Editor_Test_Cases.md` | Technical pytest source: только текущее покрытие и ограничения |
| `tests/ui/test_ai_contracts.py` | `14 passed`: AI states, upload, translation, no auto-send contracts |
| `tests/ui/test_editor_stable_contracts.py` | `11 passed / 1 skipped`: toolbar, templates, content popups, table/chart/3D contracts |
| `tests/ui/test_editor_content_creation.py` | Active gate: text/table/chart/shape creation and local image upload |
| `tests/ui --collect-only` | `89 tests collected` после Figma-derived расширения |

## Слой A: автоматизировано сейчас

Эти проверки уже живут в `slider-autotests` и должны оставаться техническим текущим
состоянием, а не планом:

| Area | Covered examples |
| --- | --- |
| AI states | main AI menu, dashboard AI form, empty/minimal prompt, one attached file, slide modal, text/image prompt |
| Popups | text, media, shape, table, chart, 3D menu contracts |
| Upload | local small PNG through media flow, file chip in AI forms |
| Translation | modal controls, language search, whole-presentation scope, disabled submit/no auto-send |
| Toolbar | export/preview/templates buttons, template popup smoke |
| Editor health | editor root, board, no 5xx/critical console during covered actions |
| AI transport | real Dashboard/Editor AI request smoke in `tests/ui/test_editor_dashboard_ai_layer.py`, marked `ai_transport` |

## Слой B: после стабильных локаторов

Эти пункты не должны жить как планы в `slider-autotests`; они ожидают frontend hooks,
test fixtures или read-back oracle.

| ID | Area | Проверка | Что нужно |
| --- | --- | --- | --- |
| FIG-SLIDE-001 | Slide list | thumbnails visible, current slide marked | `slide-thumbnail`, `current-slide` |
| FIG-SLIDE-002 | Slide scroll | long list scroll keeps active slide and editor health | stable thumbnail container |
| FIG-SLIDE-003 | Transformation on/off | toggle state reflected on selected slide | transition toggle locator |
| FIG-CANVAS-001 | Object select | selected text/image/shape exposes borders/handles | `selected-object`, `data-element-type` |
| FIG-CANVAS-002 | Drag object | object transform changes after drag | `element-{id}` or handle testid |
| FIG-CANVAS-003 | Resize handles | min/max resize limits, no layout break | resize handle locators |
| FIG-IMG-001 | Image crop | crop mode opens, crop handles visible | image object + crop controls |
| FIG-IMG-002 | Image rotation | rotation control changes angle within limits | angle control/test oracle |
| FIG-IMG-003 | Image right panel | image panel opens with color/angle controls | selected image locator |
| FIG-SHAPE-001 | Shape right panel | fill mode, color/gradient, border controls | selected shape locator |
| FIG-SHAPE-002 | Multiple shapes | multi-selection state | element locators |
| FIG-CHART-001 | Chart data edit | data table opens and accepts value edit | chart object + cell testids |
| FIG-CHART-002 | Chart settings panel | panel closed/open/scroll states | chart panel locator |
| FIG-3D-001 | 3D object bounds | 3D selection handles and panel visible | 3D element locator |
| FIG-TEMPLATE-001 | Template choose/apply | select template, apply, toast success | `template-card`, `apply-template`, `toast-success` |
| FIG-EXPORT-001 | Export menu | open export menu without starting export | `export-menu` |
| FIG-PREVIEW-001 | Preview modal | open/close preview | `preview-modal`, `preview-close` |
| FIG-ERR-001 | Error modal recovery | force error, support/restart action recovers editor | debug flag + `modal-error` |
| FIG-DARK-001 | Dark theme smoke | theme switch preserves toolbar/popups/readability | stable theme toggle or env flag |

## Слой C: manual / visual

| ID | Area | Manual/visual expectation |
| --- | --- | --- |
| FIG-VIS-001 | Light/Dark visual parity | панели читаемы, контраст достаточный, иконки не пропали |
| FIG-VIS-002 | Hover states | hover на кнопках/меню/цветах показывает ожидаемую подсветку |
| FIG-VIS-003 | Context menu formatting | copy style / paste style визуально применяет формат |
| FIG-VIS-004 | Long text in popups | длинный текст скроллится и не обрезает controls |
| FIG-VIS-005 | Generation animation | progress/animation visible and not stuck |
| FIG-VIS-006 | Voice assistant inactive/hover/active | cursor changes, active state clear, object highlight visible |
| FIG-VIS-007 | Voice recording long transcript | first words collapse under ellipsis as in Figma |
| FIG-VIS-008 | Media generation aspect ratios | 1x1, 16x9, 9x16 results keep correct framing |
| FIG-VIS-009 | Template gallery scroll | mid/bottom scroll does not overlap cards/footer |
| FIG-VIS-010 | Style settings scroll | long right panel scroll keeps headers and controls usable |

## AI Test Generator brainstorm layer

Использовать как первый brainstorm по макету, особенно для negative, boundary и
manual cases. После brainstorm каждый кандидат должен получить routing decision:
`merge`, `add-now`, `after-locators`, `manual-visual`, `reject`.

| ID | Area | Type | Scenario | Routing |
| --- | --- | --- | --- | --- |
| FIG-GEN-NEG-001 | AI prompt | negative | prompt contains only spaces/newlines | merge into AI negative tests |
| FIG-GEN-NEG-002 | AI prompt | negative | unsupported markup/script-like text | after-locators or API/security layer |
| FIG-GEN-BND-001 | AI prompt | boundary | very long prompt with paragraphs and lists | merge into AI boundary backlog |
| FIG-GEN-BND-002 | AI upload | boundary | several accepted files up to UI limit | after-locators unless file chips are stable |
| FIG-GEN-NEG-003 | AI upload | negative | unsupported extension `.zip`/`.exe` | after-locators/manual depending browser picker |
| FIG-GEN-ERR-001 | AI generation | error | provider/network request returns 4xx/5xx | dedicated transport/error fixture |
| FIG-GEN-ERR-002 | AI generation | error | close modal during generation | after-locators/debug fixture |
| FIG-TR-NEG-001 | Translation | negative | scope selected but language not selected | merge with translation negative tests |
| FIG-TR-BND-001 | Translation | boundary | language search has no results | add-now if no-results text is stable |
| FIG-TR-BND-002 | Translation | boundary | switch scope repeatedly before selecting language | add-now if scope controls remain stable |
| FIG-UPL-NEG-001 | Media upload | negative | zero-byte file | after-locators/API helper |
| FIG-UPL-NEG-002 | Media upload | negative | oversized file | after-locators/API helper |
| FIG-UPL-BND-001 | Media upload | boundary | long Cyrillic filename | after-locators |
| FIG-TPL-NEG-001 | Templates | negative | close template panel without selection | add-now if close control is stable |
| FIG-TPL-BND-001 | Templates | boundary | scroll template list to bottom and back | after-locators/manual visual |
| FIG-PANEL-BND-001 | Right panel | boundary | scroll long panel while selected object remains selected | after-locators |
| FIG-PANEL-NEG-001 | Right panel | negative | delete selected object while panel is open | after-locators |
| FIG-CANVAS-BND-001 | Canvas | boundary | paste very large text block into text object | after-locators/manual visual |
| FIG-CANVAS-NEG-001 | Canvas | negative | paste malformed HTML/table content | merge with HTML table paste backlog |
| FIG-CANVAS-ERR-001 | Canvas | error | cross-tab paste stale object state | merge with BUG-004 coverage |
| FIG-THEME-BND-001 | Theme | boundary visual | open every major popup in dark theme | manual visual until theme hook exists |
| FIG-VOICE-NEG-001 | Voice | negative/manual | deny microphone permission | manual or browser permission fixture |
| FIG-VOICE-ERR-001 | Voice | error/manual | recording interrupted by navigation/modal close | manual visual |
| FIG-A11Y-001 | Accessibility | boundary/manual | keyboard tab order through toolbar and popups | after-locators plus accessibility pass |
| FIG-A11Y-002 | Accessibility | visual/manual | focus ring visible in light and dark theme | manual visual |

## Frontend hooks needed

Minimum hook set that unlocks the next automation layer:

- `editor-root`, `slide-canvas`, `slide-thumbnail`, `current-slide`;
- `element-{id}` and `data-element-type` for text/image/shape/chart/table/3D;
- `selected-object`, resize/crop/rotate handles;
- `templates-panel`, `template-card`, `apply-template`;
- `preview-modal`, `preview-close`, `export-menu`;
- `toast-success`, `toast-error`, `modal-error`;
- stable theme toggle or test-only theme env flag;
- test/debug flag for ErrorModal and voice assistant states.

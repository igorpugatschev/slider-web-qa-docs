# PPTX import/export round-trip: принято с известным дефектом логотипа

```yaml
freshness_status: current
freshness_provenance: Bitrix 28340 and linked tasks; source diff; olddev runtime; independent OOXML and API read-back
normative_oracle: true
owner_role: QA/SDET Feature Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: Bitrix 28340 and 11 linked tasks; comments and media; olddev runtime
last_verified: 2026-08-31
editor_stage_sha: ff6fddebd96071ecff82e1bd12b7d11eef2aa5b6
converter_stage_sha: 9ecc10959b5b97354770f05c279c902c24a07abc
slider_autotests_merge_sha: b5d0de3b95baf41aef912448b39bc382d4277173
product_verdict: ACCEPT_WITH_KNOWN_EXTERNAL_DEFECT
task_status: ACCEPTED_BY_USER
automation_integration: merged
runtime_gate: EFFECTIVE_31_PASS_2_STRICT_XFAIL
```

Задача 28340 принята пользователем после повторной проверки доработок.
Исправления импорта и экспорта градиентов, opacity, границы font weight и
замкнутых кривых подтверждены на olddev. Два strict `XFAIL` относятся не к
алгоритмам Converter, а к связанному известному дефекту глобального логотипа
из задачи 27898.

## Исполняемое покрытие

В `slider-autotests/main@b5d0de3` собираются 33 task-specific node:

- 18 API/converter node в `tests/test_pptx_import_fidelity.py`;
- 15 Editor/UI round-trip node в
  `tests/ui/test_editor_pptx_fidelity.py`.

Один полный aggregate до окончательной классификации дал `29 PASS / 2 FAIL`
за `289.79s`. После независимого read-back и перевода известного дефекта в
строгий quarantine эффективный результат текущего набора —
`31 PASS / 2 strict XFAIL / 0 unclassified`.

| Область | Проверяемый контракт | Результат |
| --- | --- | --- |
| Градиенты | native `Путь`, Editor `Алмазный`, двухцветная модель Slider | PASS |
| Поворот градиента | linear/diamond, границы угла, `rotWithShape=false`, квадратная и прямоугольная геометрия | PASS |
| Opacity | композиция fill opacity и layer opacity в PPTX | PASS |
| Font weight | граница `500/600/700` для текста, фигур, таблиц и нумерации | PASS |
| Кривые | закрытие OOXML path и направление замкнутого контура после round-trip | PASS |
| Hyperlink | inline/full-block, `top/middle/bottom`, underline и margins | PASS |
| Таблицы | native table, merge, стили и границы | PASS |
| Слои и группы | hidden/locked, z-order и порядок детей | PASS |
| Нумерация | native `slidenum` и поля на каждом слайде | PASS |
| Брендинг current | PNG/JPEG/SVG на текущем слайде и PPTX read-back | PASS |
| Брендинг all | JPEG/SVG global scope после reload и последующий PPTX export | strict XFAIL, известный 27898 |

## Закрытые regression defects

### Импорт PowerPoint `Путь`

`BUG-PPTX-NATIVE-PATH-GRADIENT-IMPORT-001` — `CLOSED_REGRESSION`.

- `a:path/@path="shape"` преобразуется в тип `Алмазный` Editor.
- Геометрия и два граничных цвета сохраняются согласно модели Slider.
- Автотест:
  `tests/test_pptx_import_fidelity.py::test_pptx_import_maps_native_path_gradient_to_diamond`.

### Экспорт Editor `Алмазный`

`BUG-PPTX-EDITOR-DIAMOND-GRADIENT-EXPORT-001` — `CLOSED_REGRESSION`.

- Editor `Алмазный` экспортируется как нативный PowerPoint `Путь`.
- OOXML содержит `a:path/@path="shape"` и ожидаемые граничные цвета.
- Автотест:
  `tests/ui/test_editor_pptx_fidelity.py::test_pptx_export_preserves_diamond_gradient_native_colors[chromium]`.

## Открытый известный дефект 27898

`BUG-27898-LOGO-RELOAD-VISIBILITY-SCOPE`

- API сохраняет branding logo с `scope=all`.
- После reload логотип отсутствует в семантическом DOM Editor.
- Последующий PPTX export не содержит branding tag/media.
- Точные regression targets:
  `test_pptx_branding_logo_roundtrip_preserves_contract[chromium-jpeg-all]`
  и
  `test_pptx_branding_logo_roundtrip_preserves_contract[chromium-svg-all]`.
- Quarantine строгий: неожиданное исправление переводит `XFAIL` в `XPASS`
  и требует снять известный дефект после повторной проверки задачи 27898.

## Принятые oracle

- Slider намеренно использует два цвета градиента. Native PPTX с тремя и более
  stops нормализуется до первого и последнего; это не дефект.
- В PowerPoint отсутствует отдельный тип `Алмазный`; визуально и структурно ему
  соответствует native path gradient.
- Hyperlink при `middle` alignment подтверждён через пользовательскую
  hover-панель ссылки; ограничение синтетического fixture не является product
  bug.

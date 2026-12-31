# Экспорт PPTX: внедрение шрифтов в файл

```yaml
freshness_status: accepted
freshness_provenance: stage 9e3ad32a7 (Merge t_28300 into stage); ручная приёмка владельца 2026-10-01; UI-автотесты 2 PASS на 9e3ad32a7 (258.64s)
source: карточка «КОНВЕРТОР. Шрифты» и её вложения; Figma 11779-184315 / 6976-74787; MR !629
last_verified: 2026-12-08
acceptance_gate: принято ручной проверкой владельца (внедрение шрифтов в PPTX; имя и начертание распознаются)
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: редактор → настройки экспорта → параметр «Внедрить шрифты в файл» → экспорт PPTX
manual_gap: отрисовка внедрённого шрифта в PowerPoint (включая bold-вариант) — ручная проверка владельца
requirement_history:
  - source_task: "28300"
    version: 1
    expected: параметр «Внедрить шрифты в файл» внедряет шрифты в экспортируемый PPTX, имя шрифта распознаётся, стандартный шрифт не подставляется
  - source_task: "28300"
    version: 2
    expected: устранены repair-ошибка на несуществующем bold-шрифте и пропуск embed bold-варианта (4e95f8712)
```

## Принятый функциональный контракт

Экспорт PPTX имеет параметр «Внедрить шрифты в файл» в настройках экспорта
(«Настройки экспорта» → «Шрифты презентации»). Включённое значение сохраняется
между открытиями настроек и перезагрузкой страницы.

При включённом параметре в экспортированном пакете объявляется внедрение
(`embedTrueTypeFonts="1"`), присутствуют записи `p:embeddedFont` с реальными
именами семейств и части со шрифтами (`ppt/fonts/*`); при выключенном —
внедрения нет. Для жирного текста внедряется bold-вариант, а не ссылка на
несуществующее начертание (исправление `4e95f8712`). Фактическая отрисовка
внедрённого шрифта в PowerPoint подтверждена владельцем вручную.

## Исполняемое покрытие

| Кейс | Условия и ожидаемый результат | Автотест |
| --- | --- | --- |
| EXPORT-EMBED-01 | Параметр выключен → в экспортированном PPTX нет внедрения шрифтов | `tests/ui/test_editor_export_embed_fonts.py::test_export_without_embed_option_has_no_embedded_fonts[chromium]` |
| EXPORT-EMBED-02 | Состояние параметра сохраняется после перезагрузки страницы и повторного открытия настроек | `tests/ui/test_editor_export_embed_fonts.py::test_embed_fonts_option_state_persists_between_modal_openings[chromium]` |
| EXPORT-EMBED-03 (manual gap) | Параметр включён → в PPTX есть внедрённые шрифты, включая bold-вариант; PPP открывает файл без repair-ошибки | ручная проверка владельца (открытие файла в PowerPoint) |

### Смешанный набор шрифтов (Bitrix 29364)

- При наведении на значок информации рядом с настройкой появляется подсказка; после ухода указателя она скрывается. Проверка: `tests/ui/test_editor_font_embedding_tooltip.py::test_font_embedding_tooltip_matches_design_and_hides[chromium]`.
- Когда в презентации применён шрифт с ограничением на внедрение, в настройках появляется предупреждение. Проверка: `tests/ui/test_editor_font_embedding_tooltip.py::test_restricted_font_warning_matches_design[chromium]`.
- При включённой опции в скачанном PPTX присутствуют разрешённые обычное и жирное начертания; ограниченное семейство отсутствует. Проверка: `tests/ui/test_editor_font_embedding_tooltip.py::test_mixed_font_export_embeds_only_permitted_families[chromium]`.

## Границы

- Для проверки смешанного набора нужна презентация, в которой применены разрешённый и ограниченный шрифты.
- Проверка отображения в PowerPoint остаётся ручной: XML-разметка пакета
  доказывает внедрение, но не рендер.

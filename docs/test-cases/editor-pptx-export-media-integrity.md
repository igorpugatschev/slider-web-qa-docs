# Экспорт PPTX: целостность медиа-пакета

```yaml
freshness_status: accepted
freshness_provenance: "stage 7777fc1c (build 01a25f05, backend 1665eccb); пользовательская приёмка 2026-12-10 с GAP; UI-автотест 1 PASS на olddev за 56.57s"
source: "Bitrix 29330 и MR 830; slider-autotests main 538d9840ecece068850d087e4544f83da769b96b"
last_verified: 2026-12-10
acceptance_gate: "принято пользователем с GAP: целевой набор PASS, общий продуктовый PASS не заявлен"
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: "редактор → экспорт PPTX → медиа-части пакета"
manual_gap: "MOV через UI, постраничная проверка PowerPoint, негатив битого/отсутствующего медиа, я��ная верхняя граница размера"
task_acceptance: ACCEPTED_WITH_GAPS
product_verdict: NOT_PASS
open_gaps_ref: ../gaps/editor-pptx-export-media-open-gaps.md
```

## Принятый функциональный контракт

Экспорт PPTX из Редактора сохраняет медиа-части презентации и формирует
целостный OOXML-пакет. На копии презентации `21575` подтверждено:

- два последовательных экспорта дают одинаковый набор медиа-частий;
- ZIP-архив не повреждён; каждая медиа-часть объявлена в
  `[Content_Types].xml`;
- цели relationship-файлов разрешаются в существующие части пакета, а ссылки
  слайдов используют существующие `rId`;
- 52 медиа-части, среди них webp, png и svg; суммарно 4 768 534 bytes;
- крупнейшая часть 1 939 145 bytes, наименьшая непустая 189 bytes;
- число непустых webp-частей (4) совпадает с числом уникальных webp-источников
  в presentation JSON;
- PowerPoint открывает экспортированный файл в обычном режиме, без repair и
  без режима чтения (проверка на уровне доступных AX-поверхностей).

Открытые GAP не являются принятым поведением и не позволяют объявить общий
продуктовый PASS. Они перечислены в
[открытых пробелах медиа-экспорта](../gaps/editor-pptx-export-media-open-gaps.md).

## Исполняемое покрытие

| Кейс | Условия и ожидаемый результат | Автотест |
| --- | --- | --- |
| EXPORT-MEDIA-01 | Два экспорта → пакет целостен, медиа-части повторяемы, relationship не висят | `tests/ui/test_editor_pptx_export_media_integrity.py::test_exported_pptx_media_package_is_consistent_and_repeatable[chromium]` |
| EXPORT-MEDIA-02 | Webp-части непустые, их число совпадает с presentation JSON | тот же node |
| EXPORT-MEDIA-03 | Смешанные медиа и границы: 52 части, max 1 939 145, min 189 bytes | тот же node |
| EXPORT-MEDIA-04 (manual) | PowerPoint открывает файл обычным режимом без repair/read mode | ручная AX-проверка |
| EXPORT-MEDIA-05 (gap) | MOV, постраничный обход PowerPoint, негатив битого медиа, верхняя граница размера | [открытые GAP](../gaps/editor-pptx-export-media-open-gaps.md) |

## Границы

- Презентация-фикстура `21575` — копия реальной презентации; данные через
  API/БД не подготавливались.
- Синтетические blobs и контрактные проверки не объявляются реальным
  визуальным суждением.
- Pixel-perfect сравнение и автоматическая оценка визуального результата не
  вводятся.

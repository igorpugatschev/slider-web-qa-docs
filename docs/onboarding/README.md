# Ввод в проект

```yaml
document_kind: navigation
freshness_status: current
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA Documentation Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: README.md; normalized QA sections; autotest-layers.md
last_verified: 2026-07-14
acceptance_gate: bootstrap accepted baseline; принятая техническая модель слоёв автотестов, 2026-07-14
socraticode_baseline: SocratiCode accepted-stage snapshot, 2026-07-14
test_surface: вводные ссылки на QA-документацию и технические документы slider-autotests
manual_gap: маршрут будет расширяться после дальнейшей доменной разбивки тест-кейсов
```

Этот раздел предназначен для быстрого входа новых аналитиков, разработчиков,
QA и SDET в тестовую базу Slider AI.

## Вход по функциональности

[QA-вики по функциональности](functionality.md) — поиск по пользовательской
области с переходом к требованиям, сценариям и открытым ограничениям.

## Документы

| Документ | Назначение |
| --- | --- |
| `quick-start.md` | маршрут первого чтения |
| [Debug в Редакторе](editor-debug/guide.md) | выбор инструмента по симптому, примеры и сброс настроек |
| `autotest-layers.md` | как понимать слои жизненного цикла автотестов |
| `how-to-read-qa-docs.md` | как понимать статусы и freshness |
| `qa-docs-map.md` | где что живёт: `slider-qa-docs`, `slider-autotests`, `CodexCLI` |
| `status-glossary.md` | единый словарь verdict/status |

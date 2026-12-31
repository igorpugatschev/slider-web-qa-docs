# Ручные контрольные проверки

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: accepted manual-control baseline and normalized gap analysis
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: manual gates required for release decisions
manual_gap: старый прогон 2026-05-25 не является единственной истиной; перед release нужен свежий run/evidence
```

Этот документ хранит типы ручных gate-ов, которые нельзя считать закрытыми
только по автотестам.

| Gate ID | Область | Когда запускать | Почему ручной / semi-manual | Evidence после выполнения |
| --- | --- | --- | --- | --- |
| MCTRL-REG-001 | Full regression failures | перед release decision после полного прогона | нужна human classification product/env/flaky | ссылка на свежий triage report |
| MCTRL-PDF-001 | PDF artifact | при изменениях PDF export settings/export pipeline | OS print/save dialog and saved artifact inspection | файл/скрин/описание selectable text, quality, size |
| MCTRL-PAY-001 | Tinkoff payment callback | при изменениях платежей | внешний sandbox/callback flow | sandbox transaction evidence |
| MCTRL-OAUTH-001 | OAuth callback | при изменениях auth/OAuth | реальные providers или моки не стабильны | provider callback result and account state |
| MCTRL-AI-001 | AI semantic quality | при изменениях AI generation | качество нельзя доказать transport smoke | rubric/evaluator/manual review |
| MCTRL-EDITOR-001 | Canvas visual/read-back | при editor canvas changes without hooks | visual oracle and missing debug contracts | screenshots/video/manual checklist |
| MCTRL-VIDEO-001 | Video-source claims | при использовании обучающих видео как input | видео может быть stale относительно source/docs | freshness classification |

## Требования к записи результата

- дата;
- окружение;
- ссылка на принятый task/report;
- verdict: `PASS`, `PASS WITH GAPS`, `REJECT`, `BLOCKED BY ENV`;
- остаточные gaps with IDs.

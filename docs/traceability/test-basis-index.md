# Индекс тестовой базы

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Traceability Owner
reviewer_role: Independent QA/SDET Reviewer
review_due: NEEDS_OWNER_DECISION
source: normalized test basis and coverage matrix
last_verified: 2026-07-04
acceptance_gate: bootstrap accepted baseline
socraticode_baseline: "CodexCLI/slider-autotests: green; slider-qa-docs: green, indexed 2026-07-04 (349 chunks, watcher inactive)"
test_surface: каталог TB-* требований и продуктовых областей
manual_gap: подробные бизнес-требования требуют дальнейшей сверки с аналитикой и принятыми задачами
```

`TB-*` — это рабочие идентификаторы тестовой базы Slider AI. Они связывают
продуктовую область, принятые evidence и проверяемые QA-артефакты.

| Префикс | Область | Что считается источником | Где проверять покрытие |
| --- | --- | --- | --- |
| TB-AUTH | Авторизация, refresh, logout, token verify | source/runtime auth, stage login smoke, auth tests | `coverage-matrix.md`, `checklists/functional-checklist.md` |
| TB-USER | Профиль пользователя, имя, email, avatar, delete | user routes, stage profile smoke, user tests | `coverage-matrix.md`, `test-cases/test-cases-and-data.md` |
| TB-DASH | Dashboard presentations | dashboard API/source/runtime, UI smoke | `coverage-matrix.md`, `checklists/functional-checklist.md` |
| TB-TMPL | Шаблоны | template API/source/tests | `coverage-matrix.md`, `gaps/coverage-gaps.md` |
| TB-PPTX | PPTX convert/status/confirm | `pptx-converter-service`, deployed `/pptx_to_web/api/*`, pytest | `coverage-matrix.md`, `test-cases/test-cases-and-data.md` |
| TB-EXP | Экспорт PPTX/PDF/PNG и PDF settings | export source/runtime, Bitrix 27904, pytest | `coverage-matrix.md`, `requirement-provenance.md` |
| TB-SHR | Шеринг и совместный доступ | sharing tests, product contracts | `coverage-matrix.md`, `gaps/coverage-gaps.md` |
| TB-SLD | Управление слайдами | slide API tests and editor evidence | `coverage-matrix.md`, `gaps/coverage-gaps.md` |
| TB-TEAM | Команды | team API tests, license gates | `coverage-matrix.md` |
| TB-PAY | Платежи и подписки | payment routes/tests, Tinkoff sandbox decisions | `coverage-matrix.md`, `gaps/coverage-gaps.md` |
| TB-AI | AI transport, prompt traceability, quality layer | AI UI/API tests, prompt decode, future evaluator | `coverage-matrix.md`, `../test-basis/video-source-test-basis.md` |
| TB-NOTIF | Уведомления | notification API tests | `coverage-matrix.md` |
| TB-ROLE | Роли и права | role API tests, RBAC findings | `coverage-matrix.md`, `gaps/coverage-gaps.md` |
| TB-FONT | Пользовательские шрифты | fonts tests and task evidence | `coverage-matrix.md` |
| TB-HIST | История и аудит | history tests, audit trail expectations | `coverage-matrix.md`, `gaps/coverage-gaps.md` |
| TB-LIB | Библиотека | library tests and cleanup strategy | `coverage-matrix.md` |
| TB-CRON | Cron/service endpoints | security characterization | `coverage-matrix.md`, `gaps/coverage-gaps.md` |
| TB-ANLYT | Аналитика просмотров | analytics API tests | `coverage-matrix.md` |
| TB-SUP | Поддержка | dashboard/email sender tests | `coverage-matrix.md` |
| TB-SEC | Security headers, XSS, SQLi, IDOR, JWT, CSRF, rate-limit | security tests and security headers scan | `coverage-matrix.md`, `checklists/security-checklist.md` |
| TB-LANDING | Public landing UI | Playwright public/responsive/auth UI tests | `coverage-matrix.md` |
| TB-EDITOR | Редактор | source/runtime/unit/UI functional evidence | `coverage-matrix.md`, `../test-basis/editor-figma-test-basis.md`, `../test-basis/editor-baseline-renewal.md` |
| TB-STATE-MACHINES | Канонические жизненные циклы | functional layer → catalog → flow/transition → requirement → test case → automation/manual gap | `../models/state-machines/catalog.md`, `coverage-matrix.md` |
| TB-CHART | Диаграммы в редакторе | source/runtime chart evidence | `coverage-matrix.md`, `gaps/testability-gaps.md` |
| TB-WEBSEARCH | Web Search microservice | Web Search source/tests and auth decision | `coverage-matrix.md` |

## Граница источников

- `slider-qa-docs` хранит принятую командную QA-базу.
- `slider-autotests` хранит фреймворк автотестов, fixtures, runner docs и реальные
  pytest node ids.
- `CodexCLI` хранит agent/control-plane правила, prompts, MCP governance и
  временный source-to-migrate слой.

# База нефункционального тестирования

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: accepted non-functional checks; slider-autotests performance quality catalog
last_verified: 2026-07-23
acceptance_gate: docs acceptance approval
test_surface: performance profiles, reliability, accessibility, compatibility and observability
manual_gap: часть нефункциональных gates требует отдельного runtime job или ручного контроля
```

> Обновлено: 2026-05-25.

## Производительность

| Поток | Риск | Текущее доказательство | Следующая автоматизация |
|-------|------|------------------------|-------------------------|
| Главная landing | P1 | CDP runtime отрендерил H1 и контент на olddev | Добавить Lighthouse/Web Vitals threshold в плановый UI-прогон |
| Список презентаций dashboard | P1 | API/UI-тесты существуют; dashboard routes найдены в Socraticode | Измерять загрузку списка на подготовленном аккаунте |
| Открытие/сохранение редактора | P0 | Endpoint’ы save/export и UI-тесты существуют | Добавить gate по времени открытия редактора и network 5xx |
| Конвертация PPTX | P2 | API-тесты покрывают невалидные/большие файлы | Добавить timing успешного валидного PPTX с проверкой артефакта |
| Web Search | P1 | Source и тесты покрывают health/ask/responses | Добавить timeout budget внешнего провайдера и классификацию retry |

### Performance quality catalog

Каждый доступный k6 artifact связан с functional components, endpoints,
performance profile и SLO IDs. Общая runtime policy запрещает production target
и требует успешный functional preflight перед нагрузочным запуском.

| Profile | Статус | Permanent artifact |
| --- | --- | --- |
| `smoke` | available | `performance/k6/scenarios/pptx_contract_smoke.js` |
| `baseline` | available | `performance/k6/scenarios/pptx_load_baseline.js` |
| `capacity` | available | `performance/k6/scenarios/pptx_capacity_search.js` |
| `soak` | available | `performance/k6/scenarios/pptx_soak.js` |
| `resilience` | available | `performance/k6/scenarios/pptx_resilience_mixed_files.js` |
| `negative-auth` | available | `performance/k6/scenarios/auth_negative_resilience.js` |
| `rate-limit` | available | `performance/k6/scenarios/rate_limit_probe.js` |
| `load` | backlog | executable placeholder отсутствует |
| `stress` | backlog | executable placeholder отсутствует |
| `spike` | backlog | executable placeholder отсутствует |

Наличие k6 script доказывает доступность сценария, но не факт его запуска и не
достижение SLO. Backlog profile не становится исполняемым до принятия workload,
SLO и безопасной runtime policy.

## Надёжность и устойчивость

| Условие | Ожидаемая test basis | Пробел |
|---------|----------------------|--------|
| API timeout/rate limit | Тесты должны классифицировать 429/timeout как evidence окружения/rate, а не product pass | Сейчас тесты skip на 429/timeouts; нужен отдельный reliability suite |
| Восстановимая ошибка редактора | ErrorBoundary есть в `src/main.jsx`; вместо white screen должна появляться modal | Нужен UI-сценарий мутации на olddev |
| Offline mode редактора | FAQ landing заявляет offline edit/sync поведение | Требуется product confirmation и детерминированный browser storage test |
| Истечение IAM token в Web Search | Source retries on 401 и обновляет token | Нужен мокируемый provider или fixture нижнего окружения |

## Доступность

| Область | Текущее покрытие | Пробел |
|---------|------------------|--------|
| Public pages | UI-тесты проверяют headings/forms | Добавить автоматизированный axe scan для public pages |
| Dashboard | Отдельного a11y suite нет | Добавить проверки role/name для navigation и cards |
| Editor | Сложный canvas UI | Ручное exploratory-тестирование + точечные keyboard focus tests |

## Совместимость

| Матрица | Текущее покрытие | Пробел |
|---------|------------------|--------|
| Chromium | Playwright default и CDP runtime | Покрыто для smoke |
| Firefox/WebKit | Поддержаны конфигом pytest-playwright в docs | Не запускались в этом аудите |
| Mobile/tablet public pages | Есть `test_responsive_public.py` | Включить в полный UI regression gate |

## Наблюдаемость

| Сигнал | Текущий инструмент | Пробел |
|--------|--------------------|--------|
| Console errors | Playwright fixtures и CDP `list_console_messages` | Поднять CDP console scan в release evidence summary |
| Network 5xx | Playwright fixtures и CDP network list | Добавить полный runtime-прогон dashboard/editor |
| Allure | pytest поддерживает `--alluredir` | Не генерировался в этом compact audit run |

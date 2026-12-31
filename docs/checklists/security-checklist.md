# Чек-лист тестирования безопасности

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: accepted security checks; slider-autotests quality catalog
last_verified: 2026-07-23
acceptance_gate: docs acceptance approval
test_surface: security categories, functional components, runtime gates and manual gaps
manual_gap: security headers, OAuth, payment callback and CSRF policy require product/security decisions
```

> Обновлено: 2026-05-25. Структура основана на OWASP WSTG и адаптирована под Slider AI.

## Текущие доказательства

| Проверка | Статус | Доказательство |
|----------|--------|----------------|
| Заголовки безопасности на olddev | Пробел | `scripts/security_headers_check.py https://staging.example.internal` -> оценка B, отсутствуют CSP/HSTS/XFO/XCTO/Referrer-Policy/Permissions-Policy |
| Покрытие auth/session API | Покрыто | `test_auth*.py`, `test_session.py`, `test_stage_actualization_flow.py` |
| IDOR/access control | Частично | `test_idor.py`, `test_db_privilege_escalation.py`, sharing tests |
| Наборы XSS/SQLi payload’ов | Покрыто | `test_security_xss.py`, `test_security_sql_injection.py`, `test_alert_error.py` |
| Admin force browsing | Частично | `test_db_admin_bypass.py`, `test_admin_api.py` |
| Граница auth в web_search | Частично | Socraticode evidence показывает, что в v2 endpoint JWT dependency закомментирована; текущие тесты покрывают невалидные тела/health |

## Каталог Security quality domain

Security является отдельным quality domain, но каждый security-тест сохраняет
привязку к проверяемому функциональному компоненту. Каталог регистрирует
`30` категорий; наличие категории в registry не означает наличие покрытия.
Существующими permanent artifacts сейчас представлены `11` категорий.

Runtime authority сохраняют tags `adversarial` и `rate_limit`. Без явного
opt-in такие nodes не входят в безопасный регрессионный набор.

| Security artifact | Functional component | Категории |
| --- | --- | --- |
| `tests/test_security_xss.py` | `auth`, `dashboard-presentations`, `editor` по node | `xss` |
| `tests/test_security_sql_injection.py` | `auth`, `dashboard-presentations` по node | `sql-injection` |
| `tests/test_idor.py` | `auth` и затронутый бизнес-компонент | `idor`, `tenant-isolation` |
| `tests/test_db_privilege_escalation.py` | `internal-tools` | `idor`, `privilege-escalation`, `role-bypass` |
| `tests/test_security_extended.py` | `auth`, `api-platform` по node | `xss`, `sql-injection`, `session-security`, `token-validation`, `role-bypass` |
| `tests/test_rate_limit.py` | `api-platform` | `brute-force-protection`, `rate-limit`, `resource-exhaustion` |

Зарегистрированные категории без permanent artifact остаются coverage gaps и
не объявляются проверенными.

## Чек-лист

| Область | Тестовые условия | Текущее покрытие | Пробел |
|---------|------------------|------------------|--------|
| Аутентификация | login, refresh, logout, expired/corrupted JWT, отсутствие token | API tests + stage smoke | Положительный сценарий OAuth provider callback |
| Авторизация | горизонтальный/вертикальный доступ, admin-only routes, team/member permissions | IDOR/admin tests | UI-матрица ролей на olddev |
| Обработка session/token | localStorage tokens в UI, Redis/JWT interoperability, logout invalidation | API/UI login tests | Нужны правила token reuse/rotation от product |
| Валидация входных данных | malformed JSON, XSS, SQLi, oversized payloads | Security payload suites | Матрица MIME/content validation для file upload |
| Upload/download | PPTX upload/convert/export, large files, invalid files | PPTX and export tests | Проверка успешного артефакта на валидном PPTX |
| XSS/CSRF/SSRF/injection | rename/profile/search inputs, external URL fetches | XSS/SQLi suites | CSRF policy не документирована |
| Secrets/config | В QA repo нет секретов, риски product secret фиксируются только как QA evidence | `scripts/check_secrets.py --strict` | Исправление product repo принадлежит dev/security |
| Dependency/SCA | Есть supply-chain скрипт | `scripts/supply_chain_scan.py` | Не входил в текущий release run |
| Браузерные заголовки | CSP, HSTS, XFO, XCTO, Referrer-Policy, Permissions-Policy | Script evidence | Отсутствуют на olddev |
| Error disclosure/logging | 500 UUID/error handling, debug endpoints | debug/admin/security tests | Требуется подтверждение production logging policy |

## Ручные security-сценарии

| Сценарий | Почему автоматизация заблокирована |
|----------|------------------------------------|
| OAuth callback через реальные Google/VK/Yandex providers | Нужны стабильные тестовые OAuth apps или моки |
| Tinkoff IPN/callback end-to-end | Нужны sandbox credentials и callback receiver |
| Повышение лицензии через реальную оплату | Внешний платёжный flow и движение денег |
| Release exception для заголовков безопасности | Это решение product/security policy, а не проблема реализации теста |

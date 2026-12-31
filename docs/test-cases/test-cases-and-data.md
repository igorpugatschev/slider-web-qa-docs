# Тест-кейсы и тестовые данные для Slider AI

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Test Design Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: accepted test cases, runtime evidence and product decisions
last_verified: 2026-07-24
acceptance_gate: user-approved task-level acceptance and known-issue decision, 2026-07-24
socraticode_baseline: "slider-qa-docs main@4212eed pre-change index green, 266 chunks; post-change QA DOCS CHECK PASS"
test_surface: full primary test-case volume and safe test data assumptions
manual_gap: group-gradient и template flows требуют permanent UI nodes; offline media требует product fix and retest
```

**Проект:** Slider AI -- платформа создания анимированных презентаций с AI
**Base URL:** `https://staging.example.internal` (stage для релизной валидации)
**Дата создания:** 2026-04-02
**Обновлено:** 2026-05-21 (stage source-audit: Socraticode evidence → docs-first → TC/data targets → autotest targets)
**Автор:** QA-команда

---

## Содержание

1. [Авторизация (AUTH)](#1-авторизация-auth)
2. [Профиль пользователя (USER)](#2-профиль-пользователя-user)
3. [Dashboard -- Презентации (DASH)](#3-dashboard--презентации-dash)
4. [Шаблоны (TMPL)](#4-шаблоны-tmpl)
5. [PPTX Конвертация (PPTX)](#5-pptx-конвертация-pptx)
6. [Экспорт (EXP)](#6-экспорт-exp)
7. [Шеринг (SHR)](#7-шеринг-shr)
8. [Управление слайдами (SLD)](#8-управление-слайдами-sld)
9. [Команды (TEAM)](#9-команды-team)
10. [Платежи (PAY)](#10-платежи-pay)
11. [AI Интеграции (AI)](#11-ai-интеграции-ai)
12. [Уведомления (NOTIF)](#12-уведомления-notif)
13. [Безопасность (SEC)](#13-безопасность-sec)
14. [Landing UI (LAND)](#14-landing-ui-land)
15. [Dashboard UI (DASHUI)](#15-dashboard-ui-dashui)
16. [Редактор UI (EDIT)](#16-редактор-ui-edit)
17. [E2E Сквозные сценарии (E2E)](#17-e2e-сквозные-сценарии-e2e)
18. [Риски и замечания](#18-риски-и-замечания)
19. [Stage актуализация (STAGE)](#19-stage-актуализация-stage)

---

## 1. Авторизация (AUTH)

### TC-AUTH-001: Успешный вход по email и паролю

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-001 |
| **Приоритет** | P0 |
| **Предусловия** | Зарегистрированный аккаунт; email и пароль указаны в `.env` (VALID_EMAIL, VALID_PASSWORD) |
| **Шаги** | 1. Отправить `POST /api/v1/auth/login` с телом `{"email": "<VALID_EMAIL>", "password": "<VALID_PASSWORD>"}` |
| **Ожидаемый результат** | Статус `200`. Тело ответа: `{"success": true, "error": null, "meta": {...}, "data": {"access_token": "<JWT>", "refresh_token": "<строка>", "token_type": "bearer", "expires_in": <число > 0>}}` |
| **Тестовые данные** | email из переменной окружения `VALID_EMAIL`, пароль из `VALID_PASSWORD` |
| **Автотест** | ✅ `tests/test_auth.py::test_auth_login_success`; exact-case successor: `tests/test_auth_ef_auth_001_case01.py::test_valid_credentials_return_same_identity_on_protected_readback` (`B1-CASE-EF-AUTH-001-01`, observational PASS) |

---

### TC-AUTH-002: Вход с неверным паролем

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-002 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/auth/login` с телом `{"email": "invalid@test.com", "password": "wrongpass"}` |
| **Ожидаемый результат** | Статус `401`. Тело: `{"success": false, "error": "Неверный email или пароль", "meta": {...}, "data": null}` |
| **Тестовые данные** | `{"email": "invalid@test.com", "password": "wrongpass"}` |
| **Автотест** | ✅ `tests/test_auth.py::test_auth_login_invalid_credentials[wrong_password]`; exact-case successor: `tests/test_auth_ef_auth_001_case02.py::test_invalid_credentials_return_access_denied_without_identity_or_protected_payload` (`B1-CASE-EF-AUTH-001-02`, observational PASS) |

---

### TC-AUTH-003: Вход с несуществующим email

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-003 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/auth/login` с телом `{"email": "fake@example.com", "password": "123456"}` |
| **Ожидаемый результат** | Статус `401`. Тело содержит `"success": false` и `"error": "Неверный email или пароль"` |
| **Тестовые данные** | `{"email": "fake@example.com", "password": "123456"}` |
| **Автотест** | ✅ `tests/test_auth.py::test_auth_login_invalid_credentials[wrong_email]` |

---

### TC-AUTH-004: Вход с невалидным форматом email

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-004 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/auth/login` с телом `{"email": "not-an-email", "password": "123456"}` |
| **Ожидаемый результат** | Статус `422`. Тело содержит `"detail": [{"type": "...", "loc": [...], "msg": "..."}]` |
| **Тестовые данные** | Набор невалидных email: `"not-an-email"`, `"@nodomain.com"`, `"spaces in@email.com"`, `"user@"`, `"user@.com"` |
| **Автотест** | ✅ `tests/test_auth.py::test_auth_login_validation_error[invalid_email]` |

---

### TC-AUTH-005: Вход с пустым паролем

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-005 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/auth/login` с телом `{"email": "dev@dev.com", "password": ""}` |
| **Ожидаемый результат** | Статус `422`. Ошибка валидации: поле password не может быть пустым |
| **Тестовые данные** | `{"email": "dev@dev.com", "password": ""}` |
| **Автотест** | ✅ `tests/test_auth.py::test_auth_login_validation_error[empty_password]` |

---

### TC-AUTH-006: Вход без поля password

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-006 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/auth/login` с телом `{"email": "dev@dev.com"}` (поле password отсутствует) |
| **Ожидаемый результат** | Статус `422`. Ошибка: `"loc": ["body", "password"], "msg": "Field required"` |
| **Тестовые данные** | `{"email": "dev@dev.com"}` |
| **Автотест** | ✅ `tests/test_auth.py::test_auth_login_validation_error[missing_password]` |

---

### TC-AUTH-007: Вход без поля email

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-007 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/auth/login` с телом `{"password": "123456"}` (поле email отсутствует) |
| **Ожидаемый результат** | Статус `422`. Ошибка: `"loc": ["body", "email"], "msg": "Field required"` |
| **Тестовые данные** | `{"password": "123456"}` |
| **Автотест** | ✅ `tests/test_auth.py::test_auth_login_validation_error[missing_email]` |

---

### TC-AUTH-008: Вход с пустым телом запроса

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-008 |
| **Приоритет** | P2 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/auth/login` с пустым телом `{}` |
| **Ожидаемый результат** | Статус `422`. Ошибки валидации для обоих полей email и password |
| **Тестовые данные** | `{}` |
| **Автотест** | ✅ `tests/test_auth.py::test_auth_login_validation_error[empty_body]` |

---

### TC-AUTH-009: Refresh token -- успешное обновление

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-009 |
| **Приоритет** | P0 |
| **Предусловия** | Успешный логин выполнен, получен refresh_token |
| **Шаги** | 1. Выполнить логин `POST /api/v1/auth/login` с валидными credentials. 2. Извлечь `refresh_token` из ответа. 3. Отправить `POST /api/v1/auth/refresh` с телом `{"refresh_token": "<полученный_refresh_token>"}` |
| **Ожидаемый результат** | Статус `200`. Ответ: `{"success": true, "data": {"access_token": "<новый_JWT>", "token_type": "bearer", "expires_in": <число>}}`. Новый access_token отличается от старого |
| **Тестовые данные** | refresh_token, полученный при логине |
| **Автотест** | ✅ `tests/test_auth_refresh.py::test_auth_refresh_token`; exact3 successor: `tests/test_auth_ef_auth_002_case03.py::test_refresh_rotates_access_and_preserves_identity` (`B1-CASE-EF-AUTH-002-03`, observational PASS; Product oracle `UNKNOWN`) |

---

### TC-AUTH-010: Refresh token -- невалидный токен

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-010 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/auth/refresh` с телом `{"refresh_token": "invalid.token.here.abc123"}` |
| **Ожидаемый результат** | Статус `401`. Токен невалиден, авторизация отклонена |
| **Тестовые данные** | `{"refresh_token": "invalid.token.here.abc123"}` |
| **Автотест** | ✅ `tests/test_auth_extended.py::test_auth_refresh_invalid_token`; exact3 successor: `tests/test_auth_ef_auth_002_case02.py::test_invalid_token_is_denied_without_identity_or_protected_payload` (`B1-CASE-EF-AUTH-002-02`, observational PASS; Product oracle `UNKNOWN`) |

---

### TC-AUTH-011: Refresh token -- истекший

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-011 |
| **Приоритет** | P1 |
| **Предусловия** | Необходим просроченный refresh_token (или сгенерированный с прошедшим exp) |
| **Шаги** | 1. Отправить `POST /api/v1/auth/refresh` с просроченным refresh_token |
| **Ожидаемый результат** | Статус `401`. Токен истек |
| **Тестовые данные** | JWT с `exp` в прошлом: `test.jwt.token` |
| **Автотест** | ✅ `tests/test_auth_extended.py::test_auth_refresh_expired_token` |

---

### TC-AUTH-012: Проверка JWT -- валидный токен

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-012 |
| **Приоритет** | P0 |
| **Предусловия** | Успешный логин, access_token получен |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/presentation?page=1&limit=1&title=my` с заголовком `Authorization: Bearer <valid_access_token>` |
| **Ожидаемый результат** | Статус `200`. Ответ содержит страницу dashboard для авторизованного пользователя |
| **Тестовые данные** | access_token из фикстуры `auth_token` |
| **Автотест** | ✅ `tests/test_auth_extended.py::test_auth_check_valid_token`; exact3 successor: `tests/test_auth_ef_auth_002_case01.py::test_valid_token_is_verified_and_reads_same_identity` (`B1-CASE-EF-AUTH-002-01`, observational PASS; Product oracle `UNKNOWN`) |

---

### TC-AUTH-013: Проверка JWT -- без заголовка Authorization

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-013 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/presentation?page=1&limit=1&title=my` без заголовка `Authorization` |
| **Ожидаемый результат** | Статус `401`. Ответ: `{"success": false, "error": "Access is denied"}` |
| **Тестовые данные** | Запрос без заголовков авторизации |
| **Автотест** | ✅ `tests/test_auth_extended.py::test_auth_check_no_header` |

---

### TC-AUTH-014: Проверка JWT -- повреждённый токен

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-014 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/presentation?page=1&limit=1&title=my` с заголовком `Authorization: Bearer invalid.jwt.token.without.signature` |
| **Ожидаемый результат** | Статус `401`. Токен отклонён |
| **Тестовые данные** | `Authorization: Bearer invalid.jwt.token.without.signature` |
| **Автотест** | ✅ `tests/test_auth_extended.py::test_auth_check_corrupted_jwt` |

---

### TC-AUTH-015: Регистрация -- валидные данные (UI)

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-015 |
| **Приоритет** | P0 |
| **Предусловия** | Email `newuser_test_reg_001@example.com` не зарегистрирован в системе |
| **Шаги** | 1. Открыть `https://dev.example.internal/auth/register`. 2. Заполнить поле "Имя" значением `Тест Юзер`. 3. Заполнить поле "Email" значением `newuser_test_reg_001@example.com`. 4. Заполнить поле "Пароль" значением `StrongPass123!`. 5. Решить капчу. 6. Нажать кнопку "Попробовать" |
| **Ожидаемый результат** | Редирект на `/dashboard/presentations`. JWT сохранён в localStorage/cookies. Дашборд загружен |
| **Тестовые данные** | name=`Тест Юзер`, email=`newuser_test_reg_001@example.com`, password=`StrongPass123!` |
| **Автотест** | ✅ `tests/test_notifications.py::test_get_notifications`; дополнительные фильтры `seen=ALL/NO_SEEN/SEEN` покрыты `TestNotificationsBaseline/Characterization` |

---

### TC-AUTH-016: Регистрация -- дубликат email (UI)

| Поле | Значение |
|------|----------|
| **ID** | TC-AUTH-016 |
| **Приоритет** | P1 |
| **Предусловия** | Email уже зарегистрирован в системе |
| **Шаги** | 1. Открыть `/auth/register`. 2. Заполнить поля: name=`Дубликат`, email=`<VALID_EMAIL>` (из .env), password=`StrongPass123!`. 3. Решить капчу. 4. Нажать "Попробовать" |
| **Ожидаемый результат** | Ошибка: "Email уже зарегистрирован" или аналогичное сообщение. Редирект не происходит |
| **Тестовые данные** | email=`<VALID_EMAIL>` (из `.env`) |
| **Автотест** | ⚠️ частично: `tests/test_notifications.py::test_mark_notification_read` скипается на `405` для POST; `tests/test_blog_news_misc.py::test_mark_notification_read_put` проверяет PUT boundary, но без реального `notification_id` и read-back `seen=true` |

---

## 2. Профиль пользователя (USER)

### TC-USER-001: Получение профиля авторизованным пользователем

| Поле | Значение |
|------|----------|
| **ID** | TC-USER-001 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован, access_token получен |
| **Шаги** | 1. Отправить `GET /api/v1/user` с заголовком `Authorization: Bearer <access_token>` |
| **Ожидаемый результат** | Статус `200`. Ответ: `{"success": true, "data": {"email": "...", "name": "...", "last_name": "...", "license": {"name": "...", "valid_until": "..."}, "tokens": <число >= 0>, "avatar": "...", "cards": [...], "volume": {...}}, "meta": {...}}` |
| **Тестовые данные** | access_token из фикстуры `auth_token` |
| **Автотест** | ✅ `tests/test_user.py::test_get_user_profile_success` |

---

### TC-USER-002: Получение профиля без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-USER-002 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/user` без заголовка `Authorization` |
| **Ожидаемый результат** | Статус `401`. Ответ: `{"success": false, "error": "Access is denied"}` |
| **Тестовые данные** | Запрос без авторизации |
| **Автотест** | ✅ `tests/test_user_extended.py::test_get_user_profile_unauthorized` |

---

### TC-USER-003: Обновление имени пользователя

| Поле | Значение |
|------|----------|
| **ID** | TC-USER-003 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `PUT /api/v1/user` с заголовком `Authorization: Bearer <token>` и телом `{"name": "Новое Имя Тест"}`. 2. Отправить `GET /api/v1/user` для проверки |
| **Ожидаемый результат** | Статус `200`. При повторном GET имя равно `"Новое Имя Тест"` |
| **Тестовые данные** | `{"name": "Новое Имя Тест"}` |
| **Автотест** | ⚠️ xfail `tests/test_user_extended.py::test_update_user_name`: runtime возвращает `200`, но имя в профиле не меняется |

---

### TC-USER-004: Обновление имени -- пустое значение

| Поле | Значение |
|------|----------|
| **ID** | TC-USER-004 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `PUT /api/v1/user` с телом `{"name": ""}` |
| **Ожидаемый результат** | Статус `400/422` с ошибкой валидации или текущий `200` без падения сервера. Строгий `422` требует product decision. |
| **Тестовые данные** | `{"name": ""}` |
| **Автотест** | ✅ `tests/test_user_extended.py::test_update_user_empty_name` |

---

### TC-USER-005: Обновление имени -- XSS-пейлоад

| Поле | Значение |
|------|----------|
| **ID** | TC-USER-005 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `PUT /api/v1/user` с телом `{"name": "<script>alert(1)</script>"}`. 2. Отправить `GET /api/v1/user` для проверки сохранённого значения |
| **Ожидаемый результат** | Статус `200` с экранированием (HTML-тегов нет в имени) ИЛИ статус `422` (валидация отклоняет). Статус `500` недопустим |
| **Тестовые данные** | `{"name": "<script>alert(1)</script>"}` |
| **Автотест** | ✅ `tests/test_user_extended.py::test_update_user_name_xss` |

---

### TC-USER-006: Обновление email пользователя

| Поле | Значение |
|------|----------|
| **ID** | TC-USER-006 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `PUT /api/v1/user` с телом `{"email": "newemail_test_999@example.com"}` |
| **Ожидаемый результат** | Статус `200` и запуск процесса подтверждения email, либо прямое обновление |
| **Тестовые данные** | `{"email": "newemail_test_999@example.com"}` |
| **Автотест** | ✅ `tests/test_user_extended.py::test_update_user_email` |

---

### TC-USER-007: Обновление email -- невалидный email

| Поле | Значение |
|------|----------|
| **ID** | TC-USER-007 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `PUT /api/v1/user` с телом `{"email": "not-an-email"}` |
| **Ожидаемый результат** | Статус `400/422` с ошибкой валидации или текущий `200` без падения сервера. Строгий `422` требует product decision. |
| **Тестовые данные** | `{"email": "not-an-email"}` |
| **Автотест** | ✅ `tests/test_user_extended.py::test_update_user_invalid_email` |

---

### TC-USER-008: Обновление аватара

| Поле | Значение |
|------|----------|
| **ID** | TC-USER-008 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `PUT /api/v1/user` с телом `{"avatar": "https://example.com/test-avatar.png"}`. 2. Отправить `GET /api/v1/user` и проверить поле `avatar` |
| **Ожидаемый результат** | Статус `200/400/422`, без `500`; строгий контракт формата avatar требует product decision. |
| **Тестовые данные** | `{"avatar": "https://example.com/test-avatar.png"}` |
| **Автотест** | ✅ `tests/test_user_extended.py::test_update_user_avatar` |

---

### TC-USER-009: Удаление аккаунта
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-USER-009 |
| **Приоритет** | P2 |
| **Предусловия** | Тестовый аккаунт, который можно удалить |
| **Шаги** | 1. Отправить `DELETE /api/v1/user` с заголовком `Authorization: Bearer <token>`. 2. Попробовать войти с удалёнными credentials |
| **Ожидаемый результат** | Статус `200`. Аккаунт удалён. Последующий логин возвращает `401` |
| **Тестовые данные** | Токен удаляемого тестового аккаунта |
| **Автотест** | — Не автоматизирован; destructive сценарий запускать только на fresh account |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: только unauthorized delete; нет успешного удаления fresh account и запрета следующего логина. Нужны изолированная регистрация и bounded cleanup. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

## 3. Dashboard -- Презентации (DASH)

### TC-DASH-001: Получение списка личных презентаций

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-001 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован, есть хотя бы одна презентация |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/presentation?page=1&limit=12&title=my` с заголовком `Authorization: Bearer <token>` |
| **Ожидаемый результат** | Статус `200`. Ответ: `{"success": true, "data": [{"id": <число>, "name": "<строка>", "cover": "<URL>", "created": "<дата>", "shared": <bool>}, ...], "pagination": {"current_page": 1, "page_size": 12, "total_items": <число>, "total_pages": <число>, "has_next": <bool>, "has_previous": false}}` |
| **Тестовые данные** | Параметры: `page=1`, `limit=12`, `title=my` |
| **Автотест** | ✅ `tests/test_dashboard.py::test_get_my_presentations` |

---

### TC-DASH-002: Получение командных презентаций

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-002 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/presentation?page=1&limit=12&title=team` с авторизацией |
| **Ожидаемый результат** | Статус `200`. `"success": true`. data содержит список командных презентаций или null |
| **Тестовые данные** | Параметры: `page=1`, `limit=12`, `title=team` |
| **Автотест** | ✅ `tests/test_dashboard.py::test_get_team_presentations` |

---

### TC-DASH-003: Получение корзины

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-003 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/presentation?page=1&limit=12&title=trash` с авторизацией |
| **Ожидаемый результат** | Статус `200`. `"success": true`. data содержит удалённые презентации или null |
| **Тестовые данные** | Параметры: `page=1`, `limit=12`, `title=trash` |
| **Автотест** | ✅ `tests/test_dashboard.py::test_get_trash_presentations` |

---

### TC-DASH-004: Пагинация -- вторая страница

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-004 |
| **Приоритет** | P1 |
| **Предусловия** | У пользователя больше 12 презентаций |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/presentation?page=2&limit=12&title=my` с авторизацией |
| **Ожидаемый результат** | Статус `200`. `pagination.current_page == 2`. `pagination.has_previous == true`. ID презентаций не пересекаются с первой страницей |
| **Тестовые данные** | Параметры: `page=2`, `limit=12`, `title=my` |
| **Автотест** | ✅ `tests/test_dashboard_extended.py::test_dashboard_pagination_page2` |

---

### TC-DASH-005: Пагинация -- лимит 1 запись

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-005 |
| **Приоритет** | P2 |
| **Предусловия** | У пользователя есть презентации |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/presentation?page=1&limit=1&title=my` с авторизацией |
| **Ожидаемый результат** | Статус `200`. `data` содержит ровно 1 элемент. `pagination.page_size == 1` |
| **Тестовые данные** | Параметры: `page=1`, `limit=1`, `title=my` |
| **Автотест** | ✅ `tests/test_dashboard_extended.py::test_dashboard_pagination_limit_one` |

---

### TC-DASH-006: Создание презентации из шаблона 1765 (Lemon)

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-006 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован. Файл `data/presentation_requests/create_from_template_1765.json` доступен |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/presentation?page=1&limit=12&title=my` -- запомнить набор ID. 2. Загрузить JSON из `data/presentation_requests/create_from_template_1765.json`. 3. Отправить `POST /api/rest_presentation` с загруженным JSON, заголовками `Authorization: Bearer <token>`, `Content-Type: application/json`, `Referer: https://dev.example.internal/dashboard/edit_pres?presentation_id=1765`. 4. Проверить ответ. 5. Повторить GET из шага 1 и убедиться, что новый ID присутствует |
| **Ожидаемый результат** | Статус `200`. `{"success": true, "presentation_id": <новый_ID>}`. Новый ID появился в списке на дашборде |
| **Тестовые данные** | template_id=`1765`, файл запроса: `create_from_template_1765.json` |
| **Автотест** | ✅ `tests/test_create_presentation.py::test_create_presentation_from_template_prepared_json[1765]` |

---

### TC-DASH-007: Создание презентации из шаблона 1766 (Bright business)

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-007 |
| **Приоритет** | P0 |
| **Предусловия** | Аналогично TC-DASH-006 |
| **Шаги** | Аналогично TC-DASH-006, но с файлом `create_from_template_1766.json` и template_id=`1766` |
| **Ожидаемый результат** | Статус `200`. `"success": true`. Новая презентация появилась на дашборде |
| **Тестовые данные** | template_id=`1766` |
| **Автотест** | ✅ `tests/test_create_presentation.py::test_create_presentation_from_template_prepared_json[1766]` |

---

### TC-DASH-008: Создание из шаблонов 1767, 1768, 1251

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-008 |
| **Приоритет** | P0 |
| **Предусловия** | Аналогично TC-DASH-006 |
| **Шаги** | Выполнить сценарий создания презентации для каждого из template_id: `1767` (Business lemon), `1768` (Prezi), `1251` (Доп. шаблон) |
| **Ожидаемый результат** | Для каждого шаблона: статус `200`, `"success": true`, новый ID на дашборде |
| **Тестовые данные** | Файлы: `create_from_template_1767.json`, `create_from_template_1768.json`, `create_from_template_1251.json` |
| **Автотест** | ✅ `tests/test_create_presentation.py::test_create_presentation_from_template_prepared_json[1767]`, `[1768]`, `[1251]` |

---

### TC-DASH-009: Переименование презентации через дашборд -- валидное имя

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-009 |
| **Приоритет** | P0 |
| **Предусловия** | Есть хотя бы одна презентация на дашборде |
| **Шаги** | 1. Получить ID первой презентации через `GET /api/v1/dashboard/presentation?page=1&limit=1&title=my`. 2. Отправить `POST /api/v1/presentation/rename` с телом `{"id_pres": <ID>, "title": "Новое название тест"}`, заголовками `Authorization`, `Origin: https://dev.example.internal`, `Referer: https://dev.example.internal/dashboard/presentations`. 3. Получить список презентаций и проверить имя |
| **Ожидаемый результат** | Статус `200`. `"success": true`. Имя на дашборде равно `"Новое название тест"` |
| **Тестовые данные** | `{"id_pres": <ID>, "title": "Новое название тест"}` |
| **Автотест** | ✅ `tests/test_rename_presentation.py::test_rename_presentation_dashboard_and_editor` |

---

### TC-DASH-010: Переименование -- граничные значения длины

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-010 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | 1. Переименовать с `title="A"` (1 символ) -- ожидание: `200`, успех. 2. Переименовать с `title="A"*49` (49 символов) -- ожидание: `200`, успех. 3. Переименовать с `title="A"*50` (50 символов) -- ожидание: `200`, успех. 4. Переименовать с `title="A"*51` (51 символ) -- ожидание: `422`, ошибка `"The name field cannot be more than 50 characters."` |
| **Ожидаемый результат** | 1-3: статус `200`, `"success": true`. 4: статус `422`, ошибка валидации |
| **Тестовые данные** | `"A"`, `"A"*49`, `"A"*50`, `"A"*51`, `"A"*100` |
| **Автотест** | ✅ `tests/test_presentation_name_length.py::test_rename_dashboard_valid[1_char-A]`, `tests/test_presentation_name_length.py::test_rename_dashboard_valid[49_chars-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA]`, `tests/test_presentation_name_length.py::test_rename_dashboard_valid[50_chars-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA]`, `tests/test_presentation_name_length.py::test_rename_dashboard_too_long[51_chars-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA]`, `tests/test_presentation_name_length.py::test_rename_dashboard_too_long[100_chars-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA]` |

---

### TC-DASH-011: Переименование -- невалидные типы данных

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-011 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | Отправить `POST /api/v1/presentation/rename` с каждым из значений title: 1. `null` (None). 2. `123` (число). 3. `["A"]` (массив). 4. `{"title": "test"}` (объект) |
| **Ожидаемый результат** | Для каждого случая: статус `422` (ожидается). **Известный баг:** сервер возвращает `502` вместо `422` для non-string типов (см. раздел "Риски") |
| **Тестовые данные** | `null`, `123`, `["A"]`, `{"title": "test"}` |
| **Автотест** | ✅ `tests/test_presentation_name_length.py::test_rename_dashboard_invalid_type_should_be_422[null-None]`, `[number]`, `[array]`, `[object]` |

---

### TC-DASH-012: Переименование через редактор (POST /api/rest_presentation mode=set)

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-012 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | 1. Получить JSON презентации: `POST /api/rest_presentation` с `{"id_pres": <ID>, "mode": "get"}`. 2. Модифицировать ответ: удалить `presentation_id`, `success`; добавить `id_pres`, `mode="set"`, `cover=""`; изменить `api.title` на `"Имя из редактора"`. 3. Отправить `POST /api/rest_presentation` с модифицированным JSON. 4. Проверить на дашборде |
| **Ожидаемый результат** | Статус `200`. `"success": true`, `"presentation_id": <ID>`. На дашборде отображается `"Имя из редактора"` |
| **Тестовые данные** | `api.title = "Имя из редактора"` |
| **Автотест** | ✅ `tests/test_rename_presentation.py::test_rename_presentation_dashboard_and_editor`, `tests/test_presentation_name_length.py::test_rename_editor_valid[1_char-A]` |

---

### TC-DASH-013: XSS в имени презентации (дашборд)

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-013 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | 1. Отправить `POST /api/v1/presentation/rename` с `{"id_pres": <ID>, "title": "<script>alert('xss')</script>"}`. 2. Повторить с `"<img src=x onerror=alert(1)>"` |
| **Ожидаемый результат** | Статус НЕ `500`. Сервер не падает. Пейлоад экранируется или отклоняется |
| **Тестовые данные** | `"<script>alert('xss')</script>"`, `"<img src=x onerror=alert(1)>"`, `"><svg onload=alert(1)>"` |
| **Автотест** | ✅ `tests/test_security_xss.py::test_xss_in_rename_dashboard[${alert(1)}]` |

---

### TC-DASH-014: XSS в имени презентации (редактор)

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-014 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация, получен её JSON |
| **Шаги** | 1. Получить JSON презентации (mode=get). 2. Установить `api.title = "<script>alert(1)</script>"`. 3. Сохранить через `POST /api/rest_presentation` (mode=set). 4. Проверить, что `<script>` не присутствует в ответе без экранирования |
| **Ожидаемый результат** | Статус НЕ `500`. Если `200`, пейлоад экранирован в ответе |
| **Тестовые данные** | Полный набор из файла `data/xss_payloads.txt` (150 векторов) |
| **Автотест** | ✅ `tests/test_rename_presentation.py::test_rename_presentation_dashboard_and_editor` |

---

### TC-DASH-015: Дублирование презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-015 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | POST /api/v1/dashboard/presentation/duplicate с {id_pres:<свой ID>}; проверить pending UI, завершение, открытие и read-back копии. |
| **Ожидаемый результат** | Новый data.id; имя «Копия …»; во время pending анимация и операции заблокированы; копия открывается согласно26952; оригинал неизменён. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-030](../gaps/analyst-questions.md#rq-oracle-030) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-DASH-016: Дублирование с пользовательским именем
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-016 |
| **Приоритет** | P2 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | Дублировать свою презентацию с длинным именем реальным duplicate с id_pres; сравнить response.name, persisted name/api.title; отдельно передать new_name. |
| **Ожидаемый результат** | AS_IMPLEMENTED: new_name не читается; response.name и api.title — полное «Копия …», DBname при длине>47 обрезается47+... . Это различие фиксировать, не принимать произвольное имя по наличию слова «тест». |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-049](../gaps/analyst-questions.md#rq-oracle-049) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-DASH-017: Дублирование -- сохранение структуры слайдов
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-017 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация с несколькими слайдами |
| **Шаги** | Получить api оригинала; выполнить реальный duplicate с id_pres; открыть копию, получить api и связанные файлы; повторно прочитать оригинал. |
| **Ожидаемый результат** | Контент/order/items и файлы копии соответствуют источнику с ожидаемой заменой title/DBID; исходник неизменён. Одного количества слайдов недостаточно. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-031](../gaps/analyst-questions.md#rq-oracle-031) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-DASH-018: Дублирование из корзины
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-018 |
| **Приоритет** | P2 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | На собственной fixture доказать deleted=true; duplicate с id_pres; проверить DB/read-back результата и удалить обе fixture. |
| **Ожидаемый результат** | AS_IMPLEMENTED source: deleted наследуется, отдельного403/422 нет. Успех не доказывает наличие копии в активном списке; поведение корзины фиксировать отдельно от нормативной приёмки. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-050](../gaps/analyst-questions.md#rq-oracle-050) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-DASH-019: Дублирование без авторизации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-019 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | Реальный POST /api/v1/dashboard/presentation/duplicate {id_pres:<свой ID>} без Bearer и cookie при включённой auth-проверке. |
| **Ожидаемый результат** | HTTP401 success=false ACCESS_DENIED; копия не создаётся. Только отсутствие заголовка недостаточно при cookie fallback. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-011](../gaps/analyst-questions.md#rq-oracle-011) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-DASH-020: Дублирование несуществующей презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-020 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | Доказать отсутствие sourceID; POST /api/v1/dashboard/presentation/duplicate с {id_pres:<missing>}; проверить inventory. |
| **Ожидаемый результат** | HTTP200 success=false/error=Non-existent presentation; новых объектов нет. Magic999999 не является доказательством отсутствия. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-032](../gaps/analyst-questions.md#rq-oracle-032) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-DASH-021: Удаление презентации -- перемещение в корзину

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-021 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация на дашборде (title=my), отсутствующая в корзине (title=trash) |
| **Шаги** | 1. Получить список `title=my` -- запомнить IDs. 2. Получить список `title=trash` -- запомнить IDs. 3. Выбрать ID, который есть в `my`, но нет в `trash`. 4. Отправить `DELETE /api/v1/dashboard/presentation/<ID>`. 5. Получить списки `my` и `trash` заново |
| **Ожидаемый результат** | Статус `200`, `"success": true`. Презентация исчезла из `my`, появилась в `trash` |
| **Тестовые данные** | ID первой доступной презентации |
| **Автотест** | ✅ `tests/test_delete_presentation.py::test_delete_presentation_moves_to_trash` |

---

### TC-DASH-022: Восстановление презентации из корзины

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-022 |
| **Приоритет** | P0 |
| **Предусловия** | Презентация находится в корзине |
| **Шаги** | 1. Удалить презентацию (если не в корзине): `DELETE /api/v1/dashboard/presentation/<ID>`. 2. Восстановить: `PUT /api/v1/dashboard/presentation/<ID>` с авторизацией. 3. Проверить, что презентация вернулась в `title=my` |
| **Ожидаемый результат** | Статус `200`, `"success": true`. Презентация снова на дашборде |
| **Тестовые данные** | ID ранее удалённой презентации |
| **Автотест** | ✅ `tests/test_dashboard.py::test_restore_presentation` |

---

### TC-DASH-023: Превью презентации

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-023 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | 1. Отправить `GET /api/v1/preview-<ID>` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ: `{"success": true, "data": {"src": "<URL>", "title": "<строка>", "cover": "<URL>"}}` |
| **Тестовые данные** | ID первой презентации |
| **Автотест** | ✅ `tests/test_dashboard.py::test_preview_presentation` |

---

### TC-DASH-024: Превью несуществующей презентации

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-024 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/preview-999999` с авторизацией |
| **Ожидаемый результат** | Статус `200` с `data: null` или статус `404` |
| **Тестовые данные** | ID=`999999` |
| **Автотест** | ✅ `tests/test_dashboard_extended.py::test_preview_nonexistent_presentation` |

---

### TC-DASH-025: Доступ к дашборду без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-025 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/presentation?page=1&limit=12&title=my` без заголовка Authorization |
| **Ожидаемый результат** | Статус `401`. Ответ: `{"success": false, "error": "Access is denied"}` |
| **Тестовые данные** | Запрос без авторизации |
| **Автотест** | ✅ `tests/test_dashboard.py::test_dashboard_unauthorized` |

---

### TC-DASH-026: Отправка сообщения в поддержку

| Поле | Значение |
|------|----------|
| **ID** | TC-DASH-026 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v1/dashboard/send_support` с телом `{"category": "Тест", "message": "Автотест", "title": "Поддержка"}` |
| **Ожидаемый результат** | Статус `200`. `"success": true`. Ответ содержит `"Сообщение отправлено"` |
| **Тестовые данные** | `{"category": "Тест", "message": "Автотест", "title": "Поддержка"}` |
| **Автотест** | ✅ `tests/test_dashboard.py::test_send_support_message` |

---

## 3.1 Поддержка (SUP)

### TC-SUP-001: Отправка обращения в поддержку

| Поле | Значение |
|------|----------|
| **ID** | TC-SUP-001 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v1/dashboard/send_support` с `category`, `message`, `title` |
| **Ожидаемый результат** | Статус `200`. `"success": true`. Ответ содержит подтверждение отправки |
| **Тестовые данные** | `{"category": "Тест", "message": "Автотест", "title": "Поддержка"}` |
| **Автотест** | ✅ `tests/test_dashboard.py::test_send_support_message`, `tests/test_email_sender.py::test_send_support_email` |

---

### TC-SUP-002: Пустые обязательные поля

| Поле | Значение |
|------|----------|
| **ID** | TC-SUP-002 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v1/dashboard/send_support` с пустыми `category`, `message`, `title` |
| **Ожидаемый результат** | Статус `422` |
| **Тестовые данные** | `{"category": "", "message": "", "title": ""}` |
| **Автотест** | ❌ `tests/test_payments_basic.py::test_support_empty_fields` (`xfail strict`: stage возвращает `200`) |

---

### TC-SUP-003: Поддержка без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-SUP-003 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/dashboard/send_support` без Authorization |
| **Ожидаемый результат** | Статус `401` |
| **Тестовые данные** | Валидное тело обращения без токена |
| **Автотест** | ✅ `tests/test_payments_basic.py::test_support_unauthorized`, `tests/test_email_sender.py::test_send_support_no_auth` |

---

## 4. Шаблоны (TMPL)

### TC-TMPL-001: Получение списка публичных шаблонов

| Поле | Значение |
|------|----------|
| **ID** | TC-TMPL-001 |
| **Приоритет** | P0 |
| **Предусловия** | Нет (публичный эндпоинт) |
| **Шаги** | 1. Отправить `GET /api/v3/animated-powerpoint-templates?page=1&limit=10` |
| **Ожидаемый результат** | Статус `200`. Ответ содержит массив шаблонов с полями `id`, `name`, `cover` |
| **Тестовые данные** | Параметры: `page=1`, `limit=10` |
| **Автотест** | ✅ `tests/test_templates.py::test_get_public_templates` |

---

### TC-TMPL-002: Получение шаблона по ID

| Поле | Значение |
|------|----------|
| **ID** | TC-TMPL-002 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v3/animated-powerpoint-template/1765` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит данные шаблона |
| **Тестовые данные** | template_id=`1765` |
| **Автотест** | ✅ `tests/test_templates.py::test_get_template_by_id` |

---

### TC-TMPL-003: Несуществующий шаблон

| Поле | Значение |
|------|----------|
| **ID** | TC-TMPL-003 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v3/animated-powerpoint-template/999999` |
| **Ожидаемый результат** | Статус `404`/`422` или `200` с пустым/null ответом |
| **Тестовые данные** | template_id=`999999` |
| **Автотест** | ✅ `tests/test_templates.py::test_get_nonexistent_template` |

---

### TC-TMPL-004: Список личных шаблонов

| Поле | Значение |
|------|----------|
| **ID** | TC-TMPL-004 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/templates?page=1&limit=12&title=my` с авторизацией |
| **Ожидаемый результат** | Статус `200`. `"success": true`. data содержит массив объектов `{id, name, cover}` или null |
| **Тестовые данные** | Параметры: `page=1`, `limit=12`, `title=my` |
| **Автотест** | ✅ `tests/test_dashboard.py::test_get_my_templates` |

---

### TC-TMPL-005: Переименование шаблона

| Поле | Значение |
|------|----------|
| **ID** | TC-TMPL-005 |
| **Приоритет** | P2 |
| **Предусловия** | У пользователя есть личный шаблон |
| **Шаги** | 1. Получить ID личного шаблона из `GET /api/v1/dashboard/templates`. 2. Переименовать через `POST /api/v1/template/rename` с `{"id": <ID>, "name": "Мой шаблон (тест)"}` |
| **Ожидаемый результат** | Статус `200` при наличии прав или контрактная ошибка `403`/`422` |
| **Тестовые данные** | `{"id": <шаблон_ID>, "name": "Мой шаблон (тест)"}` |
| **Автотест** | ✅ `tests/test_templates_extended.py::test_rename_template_with_data`, `tests/test_templates_extended.py::test_rename_template_empty_name`, `tests/test_templates_extended.py::test_rename_template_nonexistent` |

---

### TC-TMPL-006: Удаление шаблона

| Поле | Значение |
|------|----------|
| **ID** | TC-TMPL-006 |
| **Приоритет** | P2 |
| **Предусловия** | У пользователя есть личный шаблон |
| **Шаги** | 1. Отправить `DELETE /api/v1/dashboard/presentation/<template_ID>` с авторизацией |
| **Ожидаемый результат** | Статус `200`. `"success": true`. Шаблон перемещён в корзину |
| **Тестовые данные** | ID личного шаблона |
| **Автотест** | ✅ `tests/test_notifications.py::test_notifications_pagination` |

---

### TC-TMPL-007: Шаблоны без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-TMPL-007 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/templates?page=1&limit=12&title=my` без заголовка Authorization |
| **Ожидаемый результат** | Статус `401` |
| **Тестовые данные** | Запрос без авторизации |
| **Автотест** | ✅ `tests/test_templates.py::test_templates_unauthorized`, `tests/test_templates_extended.py::test_rename_template_unauthorized` |

---

### TC-TMPL-008: Пагинация публичных шаблонов

| Поле | Значение |
|------|----------|
| **ID** | TC-TMPL-008 |
| **Приоритет** | P2 |
| **Предусловия** | Нет |
| **Шаги** | 1. Получить `GET /api/v3/animated-powerpoint-templates?page=1&limit=5`. 2. Получить `GET /api/v3/animated-powerpoint-templates?page=2&limit=5`. 3. Сравнить ID -- не должны пересекаться |
| **Ожидаемый результат** | Обе страницы возвращают `200`. ID не пересекаются между страницами |
| **Тестовые данные** | `page=1, limit=5` и `page=2, limit=5` |
| **Автотест** | ✅ `tests/test_templates.py::test_templates_pagination_pages_do_not_overlap` |

---

## 5. PPTX Конвертация (PPTX)

Source evidence 2026-06-23: исходный сервис `pptx-converter-service` реализует
`POST /api/convert`, `GET /api/status`, `POST /api/confirm-read`, а deployed
контракт в `slider-autotests` вызывается через `/pptx_to_web/api/*`. Для upload
обязателен binary PPTX body и `Content-Type:
application/vnd.openxmlformats-officedocument.presentationml.presentation`;
`x-title` опционален. Для status/confirm-read uid передаётся заголовком
`x-upload-uid`, а не path-параметром. Сервис хранит processing state в Redis:
`not-found`/`outdated` мапятся в `404`, `done` содержит `data.content`, после
`confirm-read` запись очищается идемпотентно.

### TC-PPTX-001: Конвертация валидного файла small.pptx

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-001 |
| **Приоритет** | P0 |
| **Предусловия** | Файл `data/pptx_test_files/small.pptx` доступен. Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /pptx_to_web/api/convert` с заголовками: `Authorization: Bearer <token>`, `Content-Type: application/vnd.openxmlformats-officedocument.presentationml.presentation`, `x-title: small`. Тело -- бинарное содержимое `small.pptx`. 2. Извлечь `uid` из ответа. 3. Поллинг: `GET /pptx_to_web/api/status` с заголовком `x-upload-uid: <uid>` -- ожидать `status: "done"`. 4. Подтверждение: `POST /pptx_to_web/api/confirm-read` с заголовком `x-upload-uid: <uid>` |
| **Ожидаемый результат** | Шаг 1: статус `200`, `{"success": true, "data": {"uid": "<UUID>"}}`. Шаг 3: статус `200`, `data.status` переходит из `pending` -> `processing` -> `done`, при `done` есть минимальная структура serialized `data.content.slides`. Шаг 4: статус `200`, `"success": true` |
| **Тестовые данные** | Файл: `data/pptx_test_files/small.pptx` |
| **Автотест** | ✅ `tests/test_pptx_convert.py::test_pptx_convert_valid[small.pptx]` |

---

### TC-PPTX-002: Конвертация medium.pptx

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-002 |
| **Приоритет** | P0 |
| **Предусловия** | Файл `data/pptx_test_files/medium.pptx` доступен |
| **Шаги** | Аналогично TC-PPTX-001, файл `medium.pptx`, `x-title: medium` |
| **Ожидаемый результат** | Полный цикл конвертации: upload -> polling -> confirm-read |
| **Тестовые данные** | Файл: `data/pptx_test_files/medium.pptx` |
| **Автотест** | ✅ `tests/test_pptx_convert.py::test_pptx_convert_valid[medium.pptx]` |

---

### TC-PPTX-003: Конвертация dummy.pptx

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-003 |
| **Приоритет** | P1 |
| **Предусловия** | Файл `data/pptx_test_files/dummy.pptx` доступен |
| **Шаги** | Аналогично TC-PPTX-001, файл `dummy.pptx`, `x-title: dummy` |
| **Ожидаемый результат** | Полный цикл конвертации завершается успешно |
| **Тестовые данные** | Файл: `data/pptx_test_files/dummy.pptx` |
| **Автотест** | ✅ `tests/test_pptx_convert.py::test_pptx_convert_valid[dummy.pptx]` |

---

### TC-PPTX-004: Конвертация без заголовка x-title

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-004 |
| **Приоритет** | P1 |
| **Предусловия** | Файл `small.pptx` доступен |
| **Шаги** | 1. Отправить `POST /pptx_to_web/api/convert` с `Authorization` и `Content-Type`, но БЕЗ заголовка `x-title`. Тело -- содержимое `small.pptx` |
| **Ожидаемый результат** | Статус `200`. `"success": true`. UID сгенерирован. Имя презентации автоматически присвоено |
| **Тестовые данные** | Файл: `small.pptx`, заголовок `x-title` отсутствует |
| **Автотест** | ✅ `tests/test_pptx_convert_extended.py::test_pptx_convert_missing_x_title` |

---

### TC-PPTX-005: Конвертация повреждённого файла corrupted_tiny.pptx

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-005 |
| **Приоритет** | P0 |
| **Предусловия** | Файл `data/pptx_test_files/corrupted_tiny.pptx` доступен |
| **Шаги** | 1. Отправить `POST /pptx_to_web/api/convert` с файлом `corrupted_tiny.pptx`, `x-title: invalid` |
| **Ожидаемый результат** | Допустимые статусы: `200` (с `"success": false`), `400`, `413`, `502`. Сервер не падает, ошибка обрабатывается |
| **Тестовые данные** | Файл: `data/pptx_test_files/corrupted_tiny.pptx` |
| **Автотест** | ✅ `tests/test_pptx_convert.py::test_pptx_convert_invalid[corrupted_tiny.pptx-\u041d\u0435\u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u044b\u0439 \u0444\u043e\u0440\u043c\u0430\u0442 \u0444\u0430\u0439\u043b\u0430]` |

---

### TC-PPTX-006: Конвертация фейкового файла (текст с расширением .pptx)

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-006 |
| **Приоритет** | P1 |
| **Предусловия** | Файл `data/pptx_test_files/fake.pptx` доступен (текстовый файл с расширением .pptx) |
| **Шаги** | 1. Отправить `POST /pptx_to_web/api/convert` с файлом `fake.pptx`, `x-title: fake` |
| **Ожидаемый результат** | Допустимые статусы: `200` (с `"success": false`), `400`, `413`, `429`, `502`. Ошибка обработана без краша |
| **Тестовые данные** | Файл: `data/pptx_test_files/fake.pptx` |
| **Автотест** | ✅ `tests/test_pptx_convert_extended.py::test_pptx_convert_fake_file` |

---

### TC-PPTX-007: Конвертация без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-007 |
| **Приоритет** | P0 |
| **Предусловия** | Файл `small.pptx` доступен |
| **Шаги** | 1. Отправить `POST /pptx_to_web/api/convert` с `Content-Type` и `x-title: no-auth`, но БЕЗ `Authorization`. Тело -- содержимое `small.pptx` |
| **Ожидаемый результат** | Статус `401` |
| **Тестовые данные** | Файл `small.pptx`, без токена |
| **Автотест** | ✅ `tests/test_pptx_convert_extended.py::test_pptx_convert_no_auth` |

---

### TC-PPTX-008: Polling статуса -- несуществующий UID

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-008 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /pptx_to_web/api/status` с заголовками `Authorization: Bearer <token>`, `x-upload-uid: 00000000-0000-0000-0000-000000000000` |
| **Ожидаемый результат** | Статус `200` с `data.status = "not-found"` ИЛИ статус `404` |
| **Тестовые данные** | `x-upload-uid: 00000000-0000-0000-0000-000000000000` |
| **Автотест** | ✅ `tests/test_pptx_convert_extended.py::test_pptx_status_nonexistent_uid` |

---

### TC-PPTX-009: Polling статуса -- без заголовка x-upload-uid

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-009 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /pptx_to_web/api/status` с `Authorization`, но без `x-upload-uid` |
| **Ожидаемый результат** | Статус `400` или `422` -- ошибка валидации |
| **Тестовые данные** | Запрос без `x-upload-uid` |
| **Автотест** | ✅ `tests/test_pptx_convert_extended.py::test_pptx_status_missing_uid` |

---

### TC-PPTX-010: Polling статуса -- чужой UID (изоляция)

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-010 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /pptx_to_web/api/status` с `x-upload-uid: 123e4567-e89b-12d3-a456-426614174000` (заведомо чужой UUID) |
| **Ожидаемый результат** | Статус `403`, `404` или `200` с `status != "done"`. Нельзя получить результат чужой конвертации |
| **Тестовые данные** | `x-upload-uid: 123e4567-e89b-12d3-a456-426614174000` |
| **Автотест** | ✅ `tests/test_pptx_convert_extended.py::test_pptx_status_other_user_uid` |

---

### TC-PPTX-011: Confirm-read -- несуществующий UID

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-011 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /pptx_to_web/api/confirm-read` с `x-upload-uid: 00000000-0000-0000-0000-000000000000` |
| **Ожидаемый результат** | Статус `200` (идемпотентность) или `404`. Ошибки нет |
| **Тестовые данные** | `x-upload-uid: 00000000-0000-0000-0000-000000000000` |
| **Автотест** | ✅ `tests/test_pptx_convert_extended.py::test_pptx_confirm_nonexistent_uid` |

---

### TC-PPTX-012: Двойная загрузка одного файла -- разные UID

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-012 |
| **Приоритет** | P1 |
| **Предусловия** | Файл `small.pptx` доступен |
| **Шаги** | 1. Загрузить `small.pptx` через `POST /pptx_to_web/api/convert` -- получить `uid1`. 2. Загрузить тот же `small.pptx` повторно -- получить `uid2`. 3. Сравнить `uid1` и `uid2` |
| **Ожидаемый результат** | `uid1 != uid2`. Каждая загрузка получает уникальный UID |
| **Тестовые данные** | Файл `small.pptx`, два запроса подряд |
| **Автотест** | ✅ `tests/test_pptx_convert_extended.py::test_pptx_upload_same_file_twice` |

---

### TC-PPTX-013: Конвертация пустого файла

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-013 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /pptx_to_web/api/convert` с пустым body, `Content-Type: application/octet-stream`, `x-title: empty_test` |
| **Ожидаемый результат** | Сервер возвращает ошибку `400`/`413`/`422`/`502` или `200` с `success=false`/`error`; краша нет |
| **Тестовые данные** | `content=b""` |
| **Автотест** | ✅ `tests/test_pptx_convert_boundary.py::test_pptx_convert_empty_file` |

---

### TC-PPTX-014: Повторный confirm-read

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-014 |
| **Приоритет** | P2 |
| **Предусловия** | Успешно загружен валидный `small.pptx`, получен `uid` |
| **Шаги** | 1. Дождаться завершения конвертации. 2. Выполнить `POST /pptx_to_web/api/confirm-read` с `x-upload-uid`. 3. Повторить confirm-read с тем же `uid` |
| **Ожидаемый результат** | Первый confirm возвращает `200`; повторный confirm обрабатывается идемпотентно: `200` или `404` |
| **Тестовые данные** | `small.pptx`, повторный `x-upload-uid` |
| **Автотест** | ✅ `tests/test_pptx_convert_boundary.py::test_pptx_confirm_read_repeated` |

---

### TC-PPTX-015: Polling статуса без Authorization

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-015 |
| **Приоритет** | P0 |
| **Предусловия** | Не требуется авторизованный пользователь |
| **Шаги** | 1. Отправить `GET /pptx_to_web/api/status` с заголовком `x-upload-uid`, но без `Authorization` |
| **Ожидаемый результат** | Статус `400`, `"success": false`, ошибка указывает на invalid `Authorization`; endpoint не раскрывает состояние без валидного Bearer token |
| **Тестовые данные** | `x-upload-uid: 00000000-0000-0000-0000-000000000000` |
| **Автотест** | ✅ `tests/test_pptx_convert_extended.py::test_pptx_status_no_auth` |

---

### TC-PPTX-016: Confirm-read без Authorization

| Поле | Значение |
|------|----------|
| **ID** | TC-PPTX-016 |
| **Приоритет** | P0 |
| **Предусловия** | Не требуется авторизованный пользователь |
| **Шаги** | 1. Отправить `POST /pptx_to_web/api/confirm-read` с заголовком `x-upload-uid`, но без `Authorization` |
| **Ожидаемый результат** | Статус `400`, `"success": false`, ошибка указывает на invalid `Authorization`; запись нельзя подтвердить без валидного Bearer token |
| **Тестовые данные** | `x-upload-uid: 00000000-0000-0000-0000-000000000000` |
| **Автотест** | ✅ `tests/test_pptx_convert_extended.py::test_pptx_confirm_no_auth` |

---

## 6. Экспорт (EXP)

### TC-EXP-001: Экспорт в PPTX
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-001 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | 1. Отправить `POST /api/v1/presentation/<ID>/export` с телом `{"format": "pptx"}` и авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит `export_id` или `id`. Статус: `pending`, `processing` или `completed` |
| **Тестовые данные** | `{"format": "pptx"}` |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-012](../gaps/analyst-questions.md#rq-oracle-012) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EXP-002: Экспорт в PDF
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-002 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | 1. Отправить `POST /api/v1/presentation/<ID>/export` с телом `{"format": "pdf"}` |
| **Ожидаемый результат** | Статус `200`. Ответ содержит `export_id` |
| **Тестовые данные** | `{"format": "pdf"}` |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-013](../gaps/analyst-questions.md#rq-oracle-013) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EXP-003: Экспорт слайда в PNG
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-003 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация с хотя бы одним слайдом |
| **Шаги** | 1. Отправить `POST /api/v1/presentation/<ID>/export` с телом `{"format": "png", "slide_id": 1}` |
| **Ожидаемый результат** | Статус `200`. Ответ содержит `export_id` |
| **Тестовые данные** | `{"format": "png", "slide_id": 1}` |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-033](../gaps/analyst-questions.md#rq-oracle-033) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EXP-004: Проверка статуса экспорта
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-004 |
| **Приоритет** | P0 |
| **Предусловия** | Экспорт запущен, export_id получен |
| **Шаги** | 1. Запустить экспорт (TC-EXP-001). 2. Подождать 2 секунды. 3. Отправить `GET /api/v1/presentation/export/<export_id>/status` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит `"status"` со значением `"pending"`, `"processing"`, `"completed"` или `"failed"` |
| **Тестовые данные** | `export_id` из шага 1 |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-014](../gaps/analyst-questions.md#rq-oracle-014) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EXP-005: Скачивание файла при status=completed
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-005 |
| **Приоритет** | P0 |
| **Предусловия** | Экспорт завершён (status=completed) |
| **Шаги** | 1. Запустить экспорт. 2. Дождаться status=completed (polling с интервалом 2 секунды). 3. Отправить `GET /api/v1/presentation/export/<export_id>/download` |
| **Ожидаемый результат** | Статус `200`. Заголовок `Content-Type` содержит `application/` или `octet-stream`. Размер тела > 0 |
| **Тестовые данные** | `export_id` завершённого экспорта |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-015](../gaps/analyst-questions.md#rq-oracle-015) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EXP-006: Отмена экспорта
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-006 |
| **Приоритет** | P2 |
| **Предусловия** | Экспорт запущен, ещё не завершён |
| **Шаги** | 1. Запустить экспорт в PDF (более длительный). 2. Сразу отправить `POST /api/v1/presentation/export/<export_id>/cancel` |
| **Ожидаемый результат** | Статус `200`. `"success": true` |
| **Тестовые данные** | `export_id` только что запущенного экспорта |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-051](../gaps/analyst-questions.md#rq-oracle-051) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EXP-007: Невалидный формат экспорта
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-007 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация |
| **Шаги** | Открыть export UI и проверить список действий; не подменять отсутствующий docx запросом к несуществующему route. |
| **Ожидаемый результат** | Активный UI предлагает PDF/PPTX/PNG; действия docx нет, HTTP400/422 не oracle этого UI. Прямые server входы — отдельный контракт. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-034](../gaps/analyst-questions.md#rq-oracle-034) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EXP-008: Экспорт несуществующей презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-008 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | На собственных fixture проверить отказ загрузки недоступного source до экспорта; для локального экспорта отдельно инжектировать недоступность снимков PNG и повторить действие. |
| **Ожидаемый результат** | Отказ доступа оценивается на реальном load seam. Ошибка takeZip приводит к reset loader/modal; успешного результата не объявлять. Отсутствие частичного файла проверить отдельно, универсальный404 не назначать. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-035](../gaps/analyst-questions.md#rq-oracle-035) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EXP-009: Экспорт без авторизации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-009 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | Для реальной записи POST /api/rest_presentation mode=set очистить Bearer/cookie; проверить отсутствие записи владельцем. Для UI export отдельно проверить Free guard. |
| **Ожидаемый результат** | Anonymous write возвращает401; Free export ведёт /plans вместо обработчика. Локальные PDF/PNG/PPTX не имеют общего auth HTTP-ответа. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-016](../gaps/analyst-questions.md#rq-oracle-016) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EXP-010: Экспорт пустой презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-010 |
| **Приоритет** | P2 |
| **Предусловия** | Создана пустая презентация (без слайдов) |
| **Шаги** | Characterization нулевой модели отдельно PDF/PPTX/PNG; проверить loader, modal, повторный запуск и отсутствие ложного успеха; fixture не считать валидным пользовательским документом. |
| **Ожидаемый результат** | PNG без снимков бросает ошибку и reset; PDF/PPTX имеют собственные catch/reset. Общий200/400/422 и валидность пустого артефакта не установлены. Требуется runtime каждого формата. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-052](../gaps/analyst-questions.md#rq-oracle-052) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EXP-011: Экспорт большой презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-011 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация, экспорт PDF может выполняться дольше обычного |
| **Шаги** | 1. Отправить `POST /api/v1/presentation/<ID>/export` с `{"format": "pdf"}`. 2. Подождать увеличенный интервал. 3. Проверить статус экспорта |
| **Ожидаемый результат** | Статус экспорта находится в допустимом состоянии: `pending`, `processing`, `completed` или `failed`; сервер не падает по таймауту |
| **Тестовые данные** | ID первой личной презентации |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые /presentation/<id>/export и export_id status/download/cancel не являются текущим экспортом. Есть GET /api/slider_web/export и Editor PDF print; формат, права, async состояния и ошибки не переносятся между ними. Сначала versioned oracle входа/артефакта, затем extend подходящего теста. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-036](../gaps/analyst-questions.md#rq-oracle-036) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EXP-012: Export controls отсутствуют в контексте Free + NO_TEAM

| Поле | Значение |
|------|----------|
| **ID** | TC-EXP-012 |
| **Приоритет** | P2 |
| **Предусловия** | Personal plan Free; accepted Business-team membership отсутствует; active/effective team context отсутствует |
| **Шаги** | 1. Авторизоваться Free account. 2. Открыть доступные пользователю Dashboard/Editor actions. 3. Проверить отсутствие export controls без прямого вызова скрытого endpoint |
| **Ожидаемый результат** | Export functionality недоступна в UI; export request не отправляется |
| **Тестовые данные** | `TEST_ACCOUNT` с доказанным effective context `FREE_NO_TEAM` |
| **Автотест** | ❌ точного UI absence gate нет; direct bodyless API observation имеет terminal `RETRACTED / INVALID_EXPECTED_BEHAVIOR` и не заменяет этот UI-сценарий |

---

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

<!-- решение владельца: автоматизация не восстанавливается
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: убрать неактуальное
automation_decision_trigger: возврат функционала или новая автоматизация
-->
## 7. Настройки экспорта PDF

> **Происхождение требования:** Bitrix 27904. Первичный checkpoint 2026-06-25:
> `PASS WITH MANUAL GATE`.
> **Scope correction 2026-06-29:** проверка per-presentation scope снята по product decision после обсуждения с разработчиком; `BUG-27904-02` переклассифицирован в устаревший acceptance oracle. Исторический closure verdict 2026-06-29: `PASS WITH MANUAL GATE`.
> **Retest 2026-07-01:** после новых решений в чате `BUG-27904-03` закрыт
> повторным rework retest: olddev показывает copy про применение настроек при
> экспорте всех презентаций, старой фразы `только для этой презентации` нет.
> Текущий acceptance verdict: `PASS WITH MANUAL GATE`.
> Source: Bitrix https://tracker.example.internal/workgroups/group/16/tasks/task/view/27904/
> Figma: https://www.figma.com/design/example-figma-file-key/Slider-Editor--Dev---Copy-?node-id=11779-184315
> DPI presets: 1200 (MAX), 330 (HD), 220 (PRINT), 150 (VIEW, default), 96 (EMAIL), SOURCE (Infinity)
> Default: 150 DPI, safety OFF
> Автотест: `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_contract[chromium]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_save_reopen_and_reload[chromium]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_cancel_and_close_do_not_persist_drafts[chromium]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_uses_print_flow_for_saved_preferences[chromium-vector-default-150]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_uses_print_flow_for_saved_preferences[chromium-bitmap-email-96]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_uses_print_flow_for_saved_preferences[chromium-source-quality-vector]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_is_usable_under_zoom[chromium-zoom-80]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_is_usable_under_zoom[chromium-zoom-100]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_is_usable_under_zoom[chromium-zoom-125]`

### PDF-SET: Настройки экспорта

| ID | Приоритет | Проверка | Шаги | Ожидаемый результат | Автоматизация |
|----|----------|----------|-------|---------------------|---------------|
| PDF-SET-001 | P0 | Пункт меню настроек | Открыть редактор → меню `Скачать` | В меню есть `Настройки экспорта` с иконкой | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_contract[chromium]` |
| PDF-SET-002 | P0 | Открытие модалки | Нажать `Настройки экспорта` | Открывается модалка `Настройки экспорта`, фон затемнён | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_contract[chromium]` |
| PDF-SET-003 | P0 | Дефолтные настройки | Открыть модалку на чистом профиле | Выбрано `Для просмотра на экране (150)`, safety OFF | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_contract[chromium]` |
| PDF-SET-004 | P0 | Список качества | Раскрыть dropdown качества | Есть: 1200, 330, 220, 150, 96, Использовать исходное | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_contract[chromium]` |
| PDF-SET-005 | P0 | Сохранение качества | Выбрать 96 DPI → сохранить → открыть снова | Выбранный вариант отображается | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_save_reopen_and_reload[chromium]` |
| PDF-SET-006 | P0 | Сохранение safety | Включить safety → сохранить → открыть снова | Checkbox остаётся включенным | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_save_reopen_and_reload[chromium]` |
| PDF-SET-007 | P1 | Отмена без сохранения | Изменить → нажать `Отмена` | Предыдущее значение не меняется | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_cancel_and_close_do_not_persist_drafts[chromium]` |
| PDF-SET-008 | P1 | Закрытие крестиком | Изменить → закрыть крестиком | Предыдущее значение не меняется | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_cancel_and_close_do_not_persist_drafts[chromium]` |
| PDF-SET-009 | P2 | Область применения | Сохранить в презентации A → открыть презентацию B | Снято из acceptance после product decision; не блокирует 27904 | ⏸ removed from regression |
| PDF-SET-010 | P2 | Возврат в презентацию | Вернуться в презентацию A | Снято из acceptance после product decision; не блокирует 27904 | ⏸ removed from regression |
| PDF-SET-011 | P0 | Текст глобального применения | Открыть `Настройки экспорта` после фикса текста | Модалка сообщает, что настройки сохраняются для всех презентаций и применяются при каждом экспорте; нет фразы `только для этой презентации` | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_contract[chromium]` |

### PDF-EXP: PDF Export Flow

| ID | Приоритет | Проверка | Шаги | Ожидаемый результат | Автоматизация |
|----|----------|----------|-------|---------------------|---------------|
| PDF-EXP-001 | P0 | Vector export, default | Safety OFF → `Сохранить PDF` | Открывается system print/save dialog | ✅ `window.print()` probe, `vector-default-150` |
| PDF-EXP-002 | P0 | Сохранение PDF через dialog | В system dialog нажать `Сохранить` | PDF создаётся, открывается без ошибок | ❌ MANUAL |
| PDF-EXP-003 | P0 | Bitmap/safety export | Safety ON → сохранить → `Сохранить PDF` | Print/save dialog открывается | ✅ `window.print()` probe, `bitmap-email-96` |
| PDF-EXP-004 | P0 | Текст в vector PDF | Safety OFF → сохранить PDF | Текст выделяется/копируется | ❌ MANUAL artifact |
| PDF-EXP-005 | P0 | Текст в bitmap PDF | Safety ON → сохранить PDF | Текст не выделяется, страница растеризована | ❌ MANUAL artifact |
| PDF-EXP-006 | P1 | DPI 96 | 96 DPI + safety → сохранить PDF | PDF создаётся, меньше размером | ⚠️ Size probe (partial) |
| PDF-EXP-007 | P1 | DPI 1200 | 1200 DPI + safety → сохранить PDF | PDF создаётся, качество выше | ⚠️ Size probe (partial) |
| PDF-EXP-008 | P1 | Исходное качество | Использовать исходное качество | Export без сжатия/апскейла | ✅ `window.print()` probe, `source-quality-vector` |
| PDF-EXP-009 | P1 | Сложная презентация | Export с изображениями, текстом, фигурами | Все элементы в PDF | ❌ MANUAL visual |
| PDF-EXP-010 | P1 | Многостраничная презентация | Export нескольких слайдов | Все слайды в правильном порядке | ❌ MANUAL visual |

### PDF-REG: Регрессия и стабильность

| ID | Приоритет | Проверка | Шаги | Ожидаемый результат | Автоматизация |
|----|----------|----------|-------|---------------------|---------------|
| PDF-REG-001 | P0 | Нет 5xx | Весь flow настроек и export | Network: 0 errors | ✅ встроено во все UI tests |
| PDF-REG-002 | P0 | Нет critical console errors | Весь flow | Console: 0 critical errors | ✅ встроено во все UI tests |
| PDF-REG-003 | P1 | PPTX/PNG не сломан | После PDF настроек: `Сохранить PPTX`, `Сохранить PNG` | Старые export flows работают | ✅ Playwright |
| PDF-REG-004 | P1 | Повторный export | PDF export 2-3 раза подряд | Dialog каждый раз, редактор не зависает | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_uses_print_flow_for_saved_preferences[chromium-vector-default-150]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_uses_print_flow_for_saved_preferences[chromium-bitmap-email-96]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_uses_print_flow_for_saved_preferences[chromium-source-quality-vector]` |
| PDF-REG-005 | P1 | Reload editor | Сохранить → обновить страницу → открыть модалку | Настройки восстановлены | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_save_reopen_and_reload[chromium]` |
| PDF-REG-006 | P2 | Новый browser profile | Открыть презентацию в новом профиле | Поведение соответствует модели хранения | ❌ MANUAL (browser profile) |
| PDF-REG-007 | P2 | UI при разных zoom | Меню/модалка при разных zoom браузера | Кнопки доступны, текст не обрезан | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_is_usable_under_zoom[chromium-zoom-80]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_is_usable_under_zoom[chromium-zoom-100]`, `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_is_usable_under_zoom[chromium-zoom-125]` |
| PDF-VIS-001 | P1 | Visual state чекбокса/primary button | Открыть модалку, проверить кнопку `Сохранить`, включить safety checkbox | Primary button и checked checkbox используют `rgb(0, 91, 255)`, checkbox radius `8px`, label opacity `1` | ✅ `tests/ui/test_editor_pdf_export_settings.py::test_pdf_export_settings_modal_contract[chromium]`, shared `_set_safety` flows |

### Автоматизация: Итого

| Категория | Автоматизируемых | Ручных | Частичных |
|-----------|-----------------|--------|----------|
| SET (9 active + 2 removed) | 9 | 0 | 0 |
| EXP (10) | 3 | 5 | 2 |
| REG (7) | 5 | 1 | 1 |
| VIS (1) | 1 | 0 | 0 |
| **Итого** | **18 active** | **6** | **2** |

**Автоматизировано в регулярный регресс:** `/home/qa/slider/slider-autotests/tests/ui/test_editor_pdf_export_settings.py`.
Последний runtime 2026-06-29 после scope correction: `9 passed` на Chromium/olddev.
Повторный runtime 2026-07-01 после rework: `9 passed in 70.71s`; `PDF-SET-011`
и `PDF-VIS-001` добавлены в регулярный регресс, `BUG-27904-03` закрыт.

**Регулярный регресс, зелёный:** PDF-SET-001..008/011, PDF-EXP-001/003/008
через `window.print()` probe, PDF-REG-001/002/004/005/007, PDF-VIS-001.

**Снято из обязательного регресса:** PDF-SET-009/010. Исторически эти кейсы
проверяли per-presentation scope, но разработчик подтвердил, что этот пункт
убрали при обсуждении требований.

**Ручные (6):** PDF-EXP-002/004/005 (OS dialog, artifact inspection), PDF-EXP-009/010 (visual), PDF-REG-006 (browser profile)

**Частичные (2):** PDF-EXP-006/007 (size comparison partial)

---

## 8. Шеринг (SHR)

### TC-SHR-001: Создание ссылки для просмотра
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SHR-001 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | 1. Отправить `POST /api/v1/dashboard/share/<ID>` с телом `{"access_type": "view"}` и авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит `share_link`, `link` или `url` |
| **Тестовые данные** | `{"access_type": "view"}` |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) +постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-017](../gaps/analyst-questions.md#rq-oracle-017) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SHR-002: Создание ссылки для редактирования
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SHR-002 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация |
| **Шаги** | 1. Отправить `POST /api/v1/dashboard/share/<ID>` с `{"access_type": "edit"}` |
| **Ожидаемый результат** | Статус `200`. Ссылка создана |
| **Тестовые данные** | `{"access_type": "edit"}` |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) +постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-037](../gaps/analyst-questions.md#rq-oracle-037) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SHR-003: Отзыв доступа
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SHR-003 |
| **Приоритет** | P1 |
| **Предусловия** | Создана ссылка шеринга для презентации |
| **Шаги** | 1. Создать ссылку (TC-SHR-001). 2. Отправить `DELETE /api/v1/dashboard/share/<ID>` с авторизацией |
| **Ожидаемый результат** | Статус `200`. `"success": true`. Ссылка больше недействительна |
| **Тестовые данные** | ID презентации с активным шерингом |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) +постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-038](../gaps/analyst-questions.md#rq-oracle-038) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SHR-004: Приглашение соавтора по email
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SHR-004 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация |
| **Шаги** | 1. Отправить `POST /api/v1/presentation/<ID>/collaborators` с `{"email": "colleague@example.com", "access_type": "view"}` |
| **Ожидаемый результат** | Статус `200`. `"success": true`. Приглашение отправлено |
| **Тестовые данные** | `{"email": "colleague@example.com", "access_type": "view"}` |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) +постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-039](../gaps/analyst-questions.md#rq-oracle-039) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SHR-005: Приглашение с невалидным email
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SHR-005 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация |
| **Шаги** | 1. Отправить `POST /api/v1/presentation/<ID>/collaborators` с `{"email": "invalid-email", "access_type": "view"}` |
| **Ожидаемый результат** | Статус `422`. Ошибка валидации email |
| **Тестовые данные** | `{"email": "invalid-email", "access_type": "view"}` |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-040](../gaps/analyst-questions.md#rq-oracle-040) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SHR-006: Список соавторов
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SHR-006 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация (желательно с соавторами) |
| **Шаги** | 1. Отправить `GET /api/v1/presentation/<ID>/collaborators` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит `data` или `collaborators` -- массив с информацией о соавторах |
| **Тестовые данные** | ID презентации |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) +постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-041](../gaps/analyst-questions.md#rq-oracle-041) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SHR-007: Смена прав доступа соавтора
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SHR-007 |
| **Приоритет** | P2 |
| **Предусловия** | Соавтор test@example.com добавлен с правами `view` |
| **Шаги** | 1. Пригласить: `POST /api/v1/presentation/<ID>/collaborators` с `{"email": "test@example.com", "access_type": "view"}`. 2. Изменить права: `PUT /api/v1/presentation/<ID>/collaborators/test@example.com` с `{"access_type": "edit"}` |
| **Ожидаемый результат** | Статус `200`. `"success": true`. Права обновлены |
| **Тестовые данные** | email=`test@example.com`, access_type меняется `view` -> `edit` |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) +постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-053](../gaps/analyst-questions.md#rq-oracle-053) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SHR-008: Шеринг без авторизации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SHR-008 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/dashboard/share/<ID>` с `{"access_type": "view"}` без Authorization |
| **Ожидаемый результат** | Статус `401` |
| **Тестовые данные** | Запрос без авторизации |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) +постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-018](../gaps/analyst-questions.md#rq-oracle-018) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SHR-009: Шеринг несуществующей презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SHR-009 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v1/dashboard/share/999999` с `{"access_type": "view"}` |
| **Ожидаемый результат** | Статус `404` или `422` |
| **Тестовые данные** | ID=`999999` |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) +постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-042](../gaps/analyst-questions.md#rq-oracle-042) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SHR-010: Шеринг из корзины
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SHR-010 |
| **Приоритет** | P2 |
| **Предусловия** | Презентация удалена в корзину |
| **Шаги** | 1. Удалить презентацию: `DELETE /api/v1/dashboard/presentation/<ID>`. 2. Попытаться расшарить: `POST /api/v1/dashboard/share/<ID>` с `{"access_type": "view"}`. 3. Восстановить: `PUT /api/v1/dashboard/presentation/<ID>` |
| **Ожидаемый результат** | Шеринг из корзины возвращает `403` или `422`, либо допускается (зависит от реализации) |
| **Тестовые данные** | ID удалённой презентации |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. Дополнительно: «ошибка либо допускается» требует отдельного решения по корзине. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-054](../gaps/analyst-questions.md#rq-oracle-054) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SHR-011: Доступ по ссылке просмотра

| Поле | Значение |
|------|----------|
| **ID** | TC-SHR-011 |
| **Приоритет** | P0 |
| **Предусловия** | Создана ссылка шеринга для презентации |
| **Шаги** | 1. Создать ссылку (TC-SHR-001). 2. Открыть share-link без авторизации |
| **Ожидаемый результат** | Презентация доступна по ссылке; для API-проверки допустимы `200`, `301` или `302` |
| **Тестовые данные** | `share_link` из ответа создания ссылки |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT); legacyпостоянного покрытия нет: исторический узел удалён (NON-CURRENT) всегда skip **NON-CURRENT** |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Старые dashboard/share и collaborators отсутствуют в актуальном route scope; read-only preview link не доказывает управление view/edit, revoke/invite. QA самостоятельно восстанавливает sharing lifecycle по Вики/задачам и реализованным PresentationLink API; затем проверки доступа/отзыва двух аккаунтов. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-019](../gaps/analyst-questions.md#rq-oracle-019) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

<!-- решение владельца: автоматизация не восстанавливается
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: убрать неактуальное
automation_decision_trigger: возврат функционала или новая автоматизация
-->
## 8. Управление слайдами (SLD)

### TC-SLD-001: Добавление пустого слайда
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SLD-001 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | Через UI добавить доступный пустой макет; сохранить и открыть заново. |
| **Ожидаемый результат** | Новый уникальный slide ID; размер наследуется от активного слайда, порядок непрерывен с1; пустота определяется выбранным макетом, не template_id=1. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-020](../gaps/analyst-questions.md#rq-oracle-020) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SLD-002: Добавление слайда с элементами
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SLD-002 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация |
| **Шаги** | В UI добавить макет и элементы разных типов; сохранить; POST /api/rest_presentation mode=get; reload. |
| **Ожидаемый результат** | api.slides содержит ожидаемые элементы с типами/геометрией/контентом; после reload результат тот же. Произвольный REST elements JSON не объявляется публичным CRUD. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-043](../gaps/analyst-questions.md#rq-oracle-043) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SLD-003: Добавление слайда на позицию 0 (начало)
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SLD-003 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация с хотя бы 1 слайдом |
| **Шаги** | В UI вставить макет после выбранного слайда; сохранить и reload. |
| **Ожидаемый результат** | Слайд на ожидаемой позиции; order с1 без пропусков, остальные identities сохранены; нумерация пересчитана согласно Вики. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-044](../gaps/analyst-questions.md#rq-oracle-044) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SLD-004: Удаление слайда
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SLD-004 |
| **Приоритет** | P0 |
| **Предусловия** | Создан слайд (TC-SLD-001) |
| **Шаги** | Удалить выбранный слайд через UI; отдельно попробовать удалить единственный/все выбранные; save/get/reload. |
| **Ожидаемый результат** | Обычное удаление убирает слайд и его items, перенумеровывает оставшиеся и выбирает соседний. UI не удаляет весь набор/последний слайд. Нет orphan items после reload. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-021](../gaps/analyst-questions.md#rq-oracle-021) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SLD-005: Дублирование слайда
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SLD-005 |
| **Приоритет** | P1 |
| **Предусловия** | Создан слайд |
| **Шаги** | Дублировать свой слайд с текстом/изображением; save/get/reload; сравнить копию и источник. |
| **Ожидаемый результат** | Новый slide ID после исходного; контент и свойства сохранены, новые item identities/references согласованы, branding синхронизирован; оригинал неизменён. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-045](../gaps/analyst-questions.md#rq-oracle-045) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SLD-006: Перемещение слайда
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SLD-006 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация с >= 2 слайдами |
| **Шаги** | Перетащить слайд/выборку в начало и конец; отдельно same-position; save/get/reload. |
| **Ожидаемый результат** | Slide identities и контент сохранены, order1..N соответствует UI, нумерация пересчитана. Same-position не меняет порядок. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-046](../gaps/analyst-questions.md#rq-oracle-046) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SLD-007: Список слайдов
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SLD-007 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация |
| **Шаги** | POST /api/rest_presentation с mode=get и id_pres собственной презентации; сравнить с UI. |
| **Ожидаемый результат** | HTTP200 success=true, api.slides возвращает согласованные ID/order/items. Строковый api клиент разбирает в JSON; не выбирать произвольное data/slides/total_slides. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-022](../gaps/analyst-questions.md#rq-oracle-022) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SLD-008: Добавление слайда без авторизации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SLD-008 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | POST /api/rest_presentation mode=set с валидной собственной моделью/cover без Bearer и cookie; исходный объект проверить владельцем. |
| **Ожидаемый результат** | При Anonymous/user_id=None HTTP401 до записи; исходная модель и число презентаций неизменны. Зафиксировать конфигурацию auth. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-023](../gaps/analyst-questions.md#rq-oracle-023) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SLD-009: Слайд в несуществующей презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SLD-009 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | Доказать отсутствие id_pres; авторизованно сохранить валидный api/cover через mode=set; проверить returned presentation_id и удалить созданное. |
| **Ожидаемый результат** | AS_IMPLEMENTED: создаётся новая презентация текущего пользователя с новым ID, а не404/422. Проверить read-back и cleanup; это save-as, не slides CRUD. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-047](../gaps/analyst-questions.md#rq-oracle-047) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SLD-010: Удаление слайда чужой презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SLD-010 |
| **Приоритет** | P0 |
| **Предусловия** | Создан слайд в своей презентации |
| **Шаги** | Два собственных аккаунта: сохранить изменённую модель приватной презентации A через mode=set от B; проверить обе модели и новый ID; cleanup. |
| **Ожидаемый результат** | AS_IMPLEMENTED: save-as создаёт новую презентацию B; A неизменна. Отдельно readOnly UI не разрешает изменять/удалять слайды; UI guard не приравнивается к HTTP403. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-024](../gaps/analyst-questions.md#rq-oracle-024) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-SLD-011: Лимит слайдов в презентации

| Поле | Значение |
|------|----------|
| **ID** | TC-SLD-011 |
| **Приоритет** | P2 |
| **Предусловия** | Есть презентация |
| **Шаги** | Characterization больших собственных наборов через реальные UI/save; фиксировать объём, время, идентичность и reload; ограничить бюджет прогона. |
| **Ожидаемый результат** | Предел200 и ошибка422 не подтверждены требованиями/source. Проверять сохранность при выбранном объёме; N−1/N/N+1 возможно только после появления доказанного N. Это открытая граница, не PASS ограничения. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-055](../gaps/analyst-questions.md#rq-oracle-055) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

<!-- решение владельца: автоматизация не восстанавливается
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: убрать неактуальное
automation_decision_trigger: возврат функционала или новая автоматизация
-->
## 9. Команды (TEAM)

### TC-TEAM-001: Получение списка команды

| Поле | Значение |
|------|----------|
| **ID** | TC-TEAM-001 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/team/my_team?page=1` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит список участников команды |
| **Тестовые данные** | `page=1` |
| **Автотест** | ⚠️ skip-prone: `tests/test_team.py::test_team_list_success` |

---

### TC-TEAM-002: Приглашение в команду

| Поле | Значение |
|------|----------|
| **ID** | TC-TEAM-002 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован, есть свободные слоты (team_available > 0) |
| **Шаги** | 1. Отправить `POST /api/v1/team/add` с телом `{"email": "newmember_test_001@example.com"}` |
| **Ожидаемый результат** | Статус `200`. Участник добавлен или приглашение отправлено |
| **Тестовые данные** | `{"email": "newmember_test_001@example.com"}` |
| **Автотест** | ⚠️ skip-prone: `tests/test_team.py::test_team_invite_member` |

---

### TC-TEAM-003: Приглашение с невалидным email

| Поле | Значение |
|------|----------|
| **ID** | TC-TEAM-003 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v1/team/add` с телом `{"email": "not-an-email"}` |
| **Ожидаемый результат** | Статус `422`. Ошибка валидации email |
| **Тестовые данные** | `{"email": "not-an-email"}` |
| **Автотест** | ⚠️ skip-prone: `tests/test_team.py::test_team_invite_invalid_email[empty]` |

---

### TC-TEAM-004: Самоприглашение (свой email)

| Поле | Значение |
|------|----------|
| **ID** | TC-TEAM-004 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v1/team/add` с `{"email": "<VALID_EMAIL>"}` (свой email из .env) |
| **Ожидаемый результат** | Ошибка: нельзя пригласить самого себя. Статус `400` или `422` |
| **Тестовые данные** | `{"email": "<VALID_EMAIL>"}` |
| **Автотест** | ⚠️ skip-prone: `tests/test_team.py::test_team_invite_self` |

---

### TC-TEAM-005: Повторное приглашение (уже в команде)

| Поле | Значение |
|------|----------|
| **ID** | TC-TEAM-005 |
| **Приоритет** | P2 |
| **Предусловия** | Участник уже добавлен в команду |
| **Шаги** | 1. Отправить `POST /api/v1/team/add` с email участника, который уже в команде |
| **Ожидаемый результат** | Ошибка: участник уже в команде. Статус `400` или `422` |
| **Тестовые данные** | email существующего участника |
| **Автотест** | ⚠️ частично: `tests/test_team_pptx_health_new.py::test_team_add_existing` |

---

### TC-TEAM-006: Удаление участника

| Поле | Значение |
|------|----------|
| **ID** | TC-TEAM-006 |
| **Приоритет** | P1 |
| **Предусловия** | В команде есть хотя бы один участник |
| **Шаги** | 1. Получить список команды (TC-TEAM-001) -- получить `user_id` участника. 2. Отправить `DELETE /api/v1/team/member/<user_id>` |
| **Ожидаемый результат** | Статус `200`. Участник удалён из команды |
| **Тестовые данные** | `user_id` из списка команды |
| **Автотест** | ✅ `tests/test_notifications.py::test_notifications_unauthorized` |

---

### TC-TEAM-007: Удаление несуществующего участника
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-TEAM-007 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `DELETE /api/v1/team/member?user_id=<missing_user_id>` |
| **Ожидаемый результат** | AS_IMPLEMENTED: HTTP `200`, `success=false`, `error="Error deleting team member"`; состав команды не меняется |
| **Тестовые данные** | Доказанно отсутствующий `Users.id` в изолированной fixture; не предполагать, что ID=999 свободен |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | Технический контракт SOURCE_CONFIRMED по исходникам; полный постоянный lifecycle/read-back тест отсутствует. Основание смены старого expectation — поручение пользователя исследовать фактическую реализацию; [источники и ветви](../test-basis/implemented-functional-contracts.md). |
| **Разбор QA** | [RQ-ORACLE-010](../gaps/analyst-questions.md#rq-oracle-010) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-TEAM-008: Пагинация списка команды

| Поле | Значение |
|------|----------|
| **ID** | TC-TEAM-008 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован, Business-доступ к Teams доступен |
| **Шаги** | 1. Отправить `GET /api/v1/team/my_team?page=1&limit=1` |
| **Ожидаемый результат** | Статус `200`. Ответ содержит не больше 1 элемента в `data` |
| **Тестовые данные** | `page=1`, `limit=1` |
| **Автотест** | ⚠️ skip-prone: `tests/test_team.py::test_team_list_pagination` |

---

### TC-TEAM-009: Список команды второго аккаунта

| Поле | Значение |
|------|----------|
| **ID** | TC-TEAM-009 |
| **Приоритет** | P1 |
| **Предусловия** | Настроен `second_auth_token` |
| **Шаги** | 1. Отправить `GET /api/v1/team/my_team?page=1&limit=10` от второго аккаунта |
| **Ожидаемый результат** | Статус `200` для доступного Teams или `403` для free/license ограничения |
| **Тестовые данные** | `SECOND_EMAIL`, `SECOND_PASSWORD` |
| **Автотест** | ⚠️ частично: `tests/test_team.py::test_team_list_second_account` |

---

### TC-TEAM-010: Команда без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-TEAM-010 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/team/my_team?page=1` без Authorization. 2. Отправить `POST /api/v1/team/add` без Authorization |
| **Ожидаемый результат** | Оба запроса возвращают `401` |
| **Тестовые данные** | Запрос без авторизации |
| **Автотест** | ✅ `tests/test_team.py::test_team_list_unauthorized` + `tests/test_team.py::test_team_invite_unauthorized` |

---

### TC-TEAM-011: Время ответа списка команды

| Поле | Значение |
|------|----------|
| **ID** | TC-TEAM-011 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован, Business-доступ к Teams доступен |
| **Шаги** | 1. Отправить `GET /api/v1/team/my_team?page=1&limit=10`. 2. Измерить время ответа |
| **Ожидаемый результат** | Статус `200`. Время ответа меньше 10 секунд |
| **Тестовые данные** | `page=1`, `limit=10` |
| **Автотест** | ⚠️ skip-prone: `tests/test_team.py::test_team_response_time` |

---

## 10. Платежи (PAY)

### TC-PAY-001: Получение списка цен

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-001 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/payment/price` |
| **Ожидаемый результат** | Статус `200`. Ответ содержит список лицензий с ценами (Free, Pro, Business) |
| **Тестовые данные** | Запрос без параметров |
| **Автотест** | ✅ `tests/test_payments_basic.py::test_get_payment_prices` |

---

### TC-PAY-002: Инициация платежа через Tinkoff

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-002 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован, Tinkoff/sandbox доступен |
| **Шаги** | 1. Отправить `GET /api/pay_link_creditcard?license=Business` |
| **Ожидаемый результат** | Статус `200`. Ответ содержит ссылку/redirect на оплату Tinkoff |
| **Тестовые данные** | `license=Business` |
| **Автотест** | ⚠️ частично: `tests/test_payments_extended.py::test_get_pay_link_business` + `tests/test_payments_extended.py::test_get_pay_link_with_auth` |

---

### TC-PAY-003: IPN callback -- успешная оплата
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-003 |
| **Приоритет** | P0 |
| **Предусловия** | Настроен Tinkoff sandbox/webhook secret |
| **Шаги** | 1. Отправить валидный `POST /api/ipn_tinkoff_payment` для успешной оплаты |
| **Ожидаемый результат** | Статус `200`. Лицензия пользователя обновлена |
| **Тестовые данные** | Валидный Tinkoff IPN payload |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; new: платежные тесты проверяют цены/ссылки/отказы, не успешный IPN и read-back лицензии. Нужны sandbox secret, собственный платёж и cleanup; webhook здесь не вызывался. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-PAY-004: IPN callback -- неуспешная оплата
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-004 |
| **Приоритет** | P1 |
| **Предусловия** | Настроен Tinkoff sandbox/webhook secret |
| **Шаги** | 1. Отправить `POST /api/ipn_tinkoff_payment` с неуспешным статусом оплаты |
| **Ожидаемый результат** | Статус `200/4xx` по контракту. Лицензия пользователя не меняется |
| **Тестовые данные** | Tinkoff IPN payload с failed/canceled статусом |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | ORACLE_GAP; Уточнить точный status/error для failed/canceled callback: «200/4xx по контракту» не oracle. Затем new sandbox IPN и неизменность лицензии/payment state. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-007](../gaps/analyst-questions.md#rq-oracle-007) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-PAY-005: IPN callback -- дубликат
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-005 |
| **Приоритет** | P2 |
| **Предусловия** | Есть уже обработанный payment notification |
| **Шаги** | 1. Повторно отправить тот же `POST /api/ipn_tinkoff_payment` |
| **Ожидаемый результат** | Повторная обработка идемпотентна: лицензия и платежное состояние не дублируются |
| **Тестовые данные** | Повторный Tinkoff IPN payload |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; new: нет duplicate IPN с exact неизменностью лицензии/платежа; нужен один sandbox payload и read-back до/после повторения. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-PAY-006: Промокод -- валидный
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-006 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован, есть активный тестовый промокод |
| **Шаги** | 1. Отправить `POST /api/v1/promocode` с телом `{"code": "<valid_promo>"}` |
| **Ожидаемый результат** | Статус `200`. Скидка или активация применена |
| **Тестовые данные** | Детерминированный активный промокод |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: есть invalid/empty/long promo, нет детерминированного валидного кода и проверки применённой скидки/лицензии; выделить fixture с очисткой. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-PAY-007: Промокод -- невалидный

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-007 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v1/promocode` с `{"code": "INVALID_CODE_DOES_NOT_EXIST_12345"}` |
| **Ожидаемый результат** | Промокод не принят: ошибка или `success=false` |
| **Тестовые данные** | `{"code": "INVALID_CODE_DOES_NOT_EXIST_12345"}` |
| **Автотест** | ⚠️ частично: `tests/test_payments_basic.py::test_promocode_invalid` |

---

### TC-PAY-008: Промокод -- истекший
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-008 |
| **Приоритет** | P1 |
| **Предусловия** | Есть тестовый истёкший промокод |
| **Шаги** | 1. Отправить `POST /api/v1/promocode` с `{"code": "<expired_promo>"}` |
| **Ожидаемый результат** | Ошибка: промокод истёк |
| **Тестовые данные** | Детерминированный истёкший промокод |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: invalid code не доказывает expiry. Нужен специально истёкший код/clock и точная ошибка без side effect. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-PAY-009: Промокод -- уже использованный
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-009 |
| **Приоритет** | P1 |
| **Предусловия** | Промокод уже активирован текущим пользователем |
| **Шаги** | 1. Активировать промокод. 2. Повторно отправить тот же промокод |
| **Ожидаемый результат** | Ошибка: промокод уже использован |
| **Тестовые данные** | Детерминированный одноразовый промокод |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: нет lifecycle redeem → redeem повторно. Нужны одноразовый fixture, read-back и cleanup. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-PAY-010: Промокод -- пустой

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-010 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v1/promocode` с `{"code": ""}` |
| **Ожидаемый результат** | Статус `422` или `success=false` без применения промокода |
| **Тестовые данные** | `{"code": ""}` |
| **Автотест** | ⚠️ частично: `tests/test_payments_basic.py::test_promocode_empty` |

---

### TC-PAY-011: Отмена подписки

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-011 |
| **Приоритет** | P1 |
| **Предусловия** | У пользователя активная подписка Pro или Business |
| **Шаги** | 1. Отправить `DELETE /api/v1/subscription` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Подписка отменена |
| **Тестовые данные** | Аккаунт с активной подпиской |
| **Автотест** | ⚠️ частично: `tests/test_payments_extended.py::test_cancel_subscription` |

---

### TC-PAY-012: Платежи без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-PAY-012 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/promocode` без Authorization. 2. Отправить `DELETE /api/v1/subscription` без Authorization |
| **Ожидаемый результат** | Оба защищённых endpoint возвращают `401` |
| **Тестовые данные** | Запросы без авторизации |
| **Автотест** | ✅ `tests/test_payments_basic.py::test_payment_protected_endpoints_unauthorized[post-/api/v1/promocode-json_body0]`, `tests/test_payments_basic.py::test_payment_protected_endpoints_unauthorized[delete-/api/v1/subscription-None]` + `tests/test_payments_extended.py::test_cancel_subscription_unauthorized` |

---

## 11. AI Интеграции (AI)

> Проверка 2026-06-04: раздел `TC-AI-*` исторически расходится с
> [Функциональный чек-лист](../checklists/functional-checklist.md): часть functional ID продублирована, а часть
> сценариев WebSearch/Editor critical вынесена в `TC-WS-*` и `TC-EDIT-*`.
> Ниже указана фактическая сила pytest-покрытия на текущем stage.

### TC-AI-001: GigaChat -- генерация текста

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-001 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован, есть AI-токены |
| **Шаги** | 1. Отправить `POST /api/v2/gigachat` с телом `{"prompt": "Напиши 3 идеи для презентации о маркетинге", "model": "GigaChat"}` и авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит сгенерированный текст |
| **Тестовые данные** | `{"prompt": "Напиши 3 идеи для презентации о маркетинге", "model": "GigaChat"}` |
| **Автотест** | ⚠️ частично: `tests/test_gigachat_ai.py::test_gigachat_valid_prompt` принимает `200/422` без проверки текста; `tests/test_ai_new_api.py::test_ai_v2_gigachat_success` является smoke без проверки текста |

---

### TC-AI-002: GigaChat -- стриминг
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-002 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /ai/gigachat` с промптом и авторизацией. 2. Обработать SSE-поток |
| **Ожидаемый результат** | Статус `200`. Content-Type содержит `text/event-stream` или данные поступают порциями |
| **Тестовые данные** | Промпт: `"Расскажи о преимуществах AI в бизнесе"` |
| **Автотест** | — Не автоматизирован: явного SSE/streaming gate нет |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: valid prompt не проверяет SSE Content-Type/порции/завершение потока. Нужны строгий streaming oracle и bounded timeout. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-AI-003: GigaChat файлы -- загрузка
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-003 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован. Тестовый PDF-файл доступен |
| **Шаги** | 1. Отправить `POST /api/v1/gigachat/files` как multipart/form-data с файлом `document.pdf` |
| **Ожидаемый результат** | Статус `200`. Ответ содержит `data.id` загруженного файла |
| **Тестовые данные** | Файл: `document.pdf` (тестовый PDF) |
| **Автотест** | — Не автоматизирован: нет upload lifecycle с проверкой `file_id` |
| **Аудит автоматизации** | Технический контракт SOURCE_CONFIRMED по исходникам; полный постоянный lifecycle/read-back тест отсутствует. Основание смены старого expectation — поручение пользователя исследовать фактическую реализацию; [источники и ветви](../test-basis/implemented-functional-contracts.md). |
| **Разбор QA** | [RQ-ORACLE-004](../gaps/analyst-questions.md#rq-oracle-004) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-AI-004: GigaChat файлы -- список

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-004 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован, загружен хотя бы один файл |
| **Шаги** | 1. Отправить `GET /api/v2/gigachat/files` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит массив загруженных файлов |
| **Тестовые данные** | Запрос без параметров |
| **Автотест** | ⚠️ частично: `tests/test_gigachat_ai.py::test_gigachat_list_files` принимает `200/422` |

---

### TC-AI-005: GigaChat файлы -- удаление

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-005 |
| **Приоритет** | P2 |
| **Предусловия** | Загружен файл, `file_id` известен |
| **Шаги** | 1. Отправить `DELETE /api/v2/gigachat/files/<file_id>` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Файл удалён |
| **Тестовые данные** | `file_id` из TC-AI-003 или TC-AI-004 |
| **Автотест** | ⚠️ частично: есть только boundary `tests/test_gigachat_ai.py::test_gigachat_delete_file_no_id`; удаления конкретного `file_id` нет |

---

### TC-AI-006: Yandex.Art -- генерация изображения

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-006 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован, есть AI-токены |
| **Шаги** | 1. Отправить `POST /api/v1/yandex_art/generate` с телом `{"prompt": "красивый закат над морем"}` и авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит `task_id` или URL сгенерированного изображения |
| **Тестовые данные** | `{"prompt": "красивый закат над морем"}` |
| **Автотест** | ⚠️ частично: `tests/test_ai_endpoint_contracts.py::test_yandex_art_generate_endpoint_exists` проверяет только наличие endpoint; `tests/test_ai_new_api.py::test_yandex_art_generate` не проверяет URL/результат изображения |

---

### TC-AI-007: Yandex.Art -- проверка статуса
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-007 |
| **Приоритет** | P1 |
| **Предусловия** | Запущена генерация (TC-AI-006), получен `task_id` |
| **Шаги** | 1. Отправить `GET /api/v1/yandex_art/generate?task_id=<task_id>` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит статус задачи: `pending`, `processing` или `completed` с URL изображения |
| **Тестовые данные** | `task_id` из TC-AI-006 |
| **Автотест** | — Не автоматизирован: polling результата/URL изображения не проверяется |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: запуск/негативные запросы не проверяют terminal polling по task_id и URL результата; нужны fixture, таймаут и проверка готового изображения. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-AI-008: Проверка баланса AI-токенов

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-008 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/tokens` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит `{"amount": <число >= 0>}` |
| **Тестовые данные** | Запрос без параметров |
| **Автотест** | ✅ `tests/test_auth_token_contracts.py::test_tokens_response_new_format`, `tests/test_ai_endpoint_contracts.py::test_ai_tokens_balance`; ⚠️ smoke `tests/test_gigachat_ai.py::test_get_ai_token_balance` |

---

### TC-AI-009: Web Search -- поиск

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-009 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /websearch/api/v1/ask` с телом `{"question": "Что такое Slider AI?"}` и авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит `run_id` для последующего polling или непосредственный ответ |
| **Тестовые данные** | `{"question": "Что такое Slider AI?"}` |
| **Автотест** | ⚠️ skip-prone partial: `tests/test_critical14_audit.py::test_websearch_v1_ask_minimal`; на текущем runtime WebSearch недоступен (`404`) |

---

### TC-AI-010: Web Search — Responses API v2 и продолжение
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-010 |
| **Приоритет** | P1 |
| **Предусловия** | Доступен выбранный v2 endpoint; валидный client hash encoder, зафиксированы model и конфигурация endpoint. |
| **Шаги** | POST /websearch/api/v2/responses_api с валидным hash_prompt/reasoning/store/tools от client encoder; разобрать id/status/output; продолжить previous_response_id. Отдельно неверный hash и отсутствующие поля. |
| **Ожидаемый результат** | AS_IMPLEMENTED: один responses.create, без run_id polling. Успешный output проверяется содержательно; handler error HTTP200 {succes:false,error:<строка>}; schema validation до handler. Continuation не является job polling; timeout90 соседнего route не переносить. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | — Не автоматизирован: Responses API v2 и continuation не покрыты этим кейсом |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-005](../gaps/analyst-questions.md#rq-oracle-005) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-AI-011: AI без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-011 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v2/gigachat` с промптом, но без Authorization |
| **Ожидаемый результат** | Статус `401` |
| **Тестовые данные** | `{"prompt": "Тест", "model": "GigaChat"}` без токена |
| **Автотест** | ✅ `tests/test_gigachat_ai.py::test_gigachat_unauthorized`, `tests/test_ai_basic.py::test_ai_unauthorized`, `tests/test_auth_token_contracts.py::test_tokens_unauthorized` |

---

### TC-AI-012: AI с пустым промптом

| Поле | Значение |
|------|----------|
| **ID** | TC-AI-012 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v2/gigachat` с `{"prompt": "", "model": "GigaChat"}` |
| **Ожидаемый результат** | Статус `422`. Ошибка валидации: промпт не может быть пустым |
| **Тестовые данные** | `{"prompt": "", "model": "GigaChat"}` |
| **Автотест** | ⚠️ частично: `tests/test_gigachat_ai.py::test_gigachat_empty_prompt` и `tests/test_ai_basic.py::test_gigachat_empty_prompt` допускают `200`; ожидаемый `422` не является строгим контрактом |

---

## 12. Уведомления (NOTIF)

### TC-NOTIF-001: Получение списка уведомлений
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-NOTIF-001 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/notification?page=1` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит массив уведомлений или пустой список |
| **Тестовые данные** | `page=1` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: точный GET/page=1 и success=true есть; нет assertions массива data.items и допустимого пустого списка. Не выдавать envelope check за schema coverage. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-NOTIF-002: Пометить уведомление как прочитанное
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-NOTIF-002 |
| **Приоритет** | P2 |
| **Предусловия** | Есть хотя бы одно непрочитанное уведомление |
| **Шаги** | 1. Получить список уведомлений (TC-NOTIF-001). 2. Отправить `PUT /api/v1/dashboard/notification` с ID уведомления |
| **Ожидаемый результат** | Статус `200`. Уведомление помечено как прочитанное |
| **Тестовые данные** | ID первого непрочитанного уведомления |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | Технический контракт SOURCE_CONFIRMED по исходникам; полный постоянный lifecycle/read-back тест отсутствует. Основание смены старого expectation — поручение пользователя исследовать фактическую реализацию; [источники и ветви](../test-basis/implemented-functional-contracts.md). |
| **Разбор QA** | [RQ-ORACLE-009](../gaps/analyst-questions.md#rq-oracle-009) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-NOTIF-003: Пагинация уведомлений
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-NOTIF-003 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/notification?page=2` |
| **Ожидаемый результат** | Статус `200`. Вторая страница уведомлений (может быть пустой) |
| **Тестовые данные** | `page=2` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: page=2 и success=true есть; нет списка/страничной информации. Flask ограничивает page total_pages, поэтому literal «вторая страница» на пустых данных требует отдельного boundary oracle. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-NOTIF-004: Уведомления без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-NOTIF-004 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/dashboard/notification?page=1` без Authorization |
| **Ожидаемый результат** | Статус `401` |
| **Тестовые данные** | Запрос без авторизации |
| **Автотест** | `tests/test_notifications.py::test_notifications_unauthorized` — связь подтверждена исходниками и collection; новый runtime не выполнялся |

---

## 13. Роли и права (ROLE)

### TC-ROLE-001: Назначение роли администратором
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-ROLE-001 |
| **Приоритет** | P1 |
| **Предусловия** | Действующий admin JWT и безопасный target user |
| **Шаги** | 1. Отправить `POST /api/v1/roles/user` с `{"email": "<target>", "role": "marceting"}` от admin |
| **Ожидаемый результат** | Статус `200`; роль назначена без изменения боевых пользователей |
| **Тестовые данные** | Изолированный target email, роль из enum: `admin`, `marceting`, `blog_editor`, `promo_editor` |
| **Автотест** | — Не автоматизирован: нужен безопасный target user и cleanup |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: non-admin/nonexistent/empty/no-auth не покрывают admin success. Создать безопасные admin/target fixtures, assignment read-back и восстановление роли. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-ROLE-002: Обычный пользователь не может назначить роль

| Поле | Значение |
|------|----------|
| **ID** | TC-ROLE-002 |
| **Приоритет** | P0 |
| **Предусловия** | Действующий JWT обычного пользователя |
| **Шаги** | 1. Отправить `POST /api/v1/roles/user` с валидным body `{"email": "test@example.com", "role": "marceting"}` |
| **Ожидаемый результат** | Статус `403` |
| **Тестовые данные** | `role=marceting` — валидное значение из `QuerySetRoleUser` |
| **Автотест** | ⚠️ xfail strict: `tests/test_roles_api.py::test_assign_role_non_admin` — runtime 2026-06-04 возвращает `200` |

---

### TC-ROLE-003: Полные права module role_user.right=0
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-ROLE-003 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь с `role_user.right=0` |
| **Шаги** | 1. Выполнить admin-only действие, например назначение роли или admin API mutating endpoint |
| **Ожидаемый результат** | Действие доступно и возвращает управляемый успешный ответ |
| **Тестовые данные** | Изолированный admin/right=0 аккаунт |
| **Автотест** | — Не автоматизирован: нет безопасной fixture для прав `right=0` |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: нет положительной fixture module role_user.right=0; проверить разрешённую мутацию и cleanup на изолированном пользователе. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-ROLE-004: Read-only права module role_user.right=2

| Поле | Значение |
|------|----------|
| **ID** | TC-ROLE-004 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь с `role_user.right=2` |
| **Шаги** | 1. Выполнить mutating admin/role действие |
| **Ожидаемый результат** | Статус `403`; запись запрещена |
| **Тестовые данные** | Изолированный right=2 аккаунт |
| **Автотест** | ⚠️ частично: no-rights checks в `tests/test_admin_api.py::test_admin_access_denied`, `tests/test_admin_api.py::test_admin_activate_account_no_rights`, `tests/test_admin_api.py::test_admin_blocked_users_no_rights`, `tests/test_admin_api.py::test_admin_create_fix_page_no_rights`, `tests/test_admin_api.py::test_admin_endpoints_unauthorized`, `tests/test_admin_api.py::test_admin_get_users_list`, `tests/test_admin_api.py::test_admin_get_users_teams`, `tests/test_admin_api.py::test_admin_restore_presentations`, `tests/test_admin_api.py::test_admin_subscriptions_summary`, `tests/test_admin_api.py::test_admin_activate_account`, `tests/test_admin_api.py::test_admin_block_user`, `tests/test_admin_api.py::test_admin_unblock_user`, `tests/test_admin_api.py::test_admin_create_fix_page`, `tests/test_admin_api.py::test_admin_versions_search`, `tests/test_admin_api.py::test_admin_versions_list`, `tests/test_admin_api.py::test_admin_subscription_detail`, `tests/test_admin_api.py::test_admin_upload_pptx_ready`, `tests/test_admin_api.py::test_admin_upload_pdf_ready`, но нет управляемой right=2 fixture |

---

### TC-ROLE-005: Несуществующая роль отклоняется

| Поле | Значение |
|------|----------|
| **ID** | TC-ROLE-005 |
| **Приоритет** | P2 |
| **Предусловия** | Действующий JWT |
| **Шаги** | 1. Отправить `POST /api/v1/roles/user` с `{"email": "test@example.com", "role": "nonexistent_role_xyz"}` |
| **Ожидаемый результат** | Статус `400`, `403`, `404` или `422`; роль не назначена |
| **Тестовые данные** | `role=nonexistent_role_xyz` |
| **Автотест** | ✅ `tests/test_roles_api.py::test_assign_role_nonexistent_role`; также `tests/test_ai_basic.py::test_assign_nonexistent_role` |

---

### TC-ROLE-006: Назначение роли без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-ROLE-006 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/roles/user` с валидным body без Authorization |
| **Ожидаемый результат** | Статус `401` |
| **Тестовые данные** | `{"email": "test@example.com", "role": "marceting"}` |
| **Автотест** | ✅ `tests/test_roles_api.py::test_assign_role_unauthorized` |

---

## 14. Безопасность (SEC)

### TC-SEC-001: XSS в email при логине

| Поле | Значение |
|------|----------|
| **ID** | TC-SEC-001 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/auth/login` с `{"email": "<script>alert('xss')</script>", "password": "test"}` |
| **Ожидаемый результат** | Статус `401` или `422`. НЕ `200`, НЕ `500`. XSS-пейлоад отклонён |
| **Тестовые данные** | `{"email": "<script>alert('xss')</script>", "password": "test"}` |
| **Автотест** | ✅ `tests/test_security_xss.py::test_xss_in_auth_email[${alert(1)}]` |

---

### TC-SEC-002: XSS в имени презентации (дашборд) -- расширенный набор

| Поле | Значение |
|------|----------|
| **ID** | TC-SEC-002 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | 1. Для каждого пейлоада из набора (см. тестовые данные) отправить `POST /api/v1/presentation/rename` с `{"id_pres": <ID>, "title": "<payload>"}` |
| **Ожидаемый результат** | Для каждого пейлоада: статус НЕ `500`. Сервер не падает. Пейлоад экранируется или отклоняется |
| **Тестовые данные** | Набор пейлоадов (из `data/xss_payloads.txt`): `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>`, `"><svg onload=alert(1)>`, `javascript:alert(1)`, `<iframe src="javascript:alert(1)">`, `'"><img src=x onerror=alert(String.fromCharCode(88,83,83))>`, `<svg onload=alert(1)>`, `<body onload=alert(1)>`, `${alert(1)}`, `{{constructor.constructor('alert(1)')()}}` |
| **Автотест** | ✅ `tests/test_security_xss.py::test_xss_in_rename_dashboard[${alert(1)}]` |

---

### TC-SEC-003: XSS в имени презентации (редактор)

| Поле | Значение |
|------|----------|
| **ID** | TC-SEC-003 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация, получен JSON (mode=get) |
| **Шаги** | 1. Для каждого XSS-пейлоада: модифицировать `api.title` и отправить через `POST /api/rest_presentation` (mode=set). 2. Проверить, что `<script>` и `<img` не возвращаются в ответе без экранирования |
| **Ожидаемый результат** | Статус НЕ `500`. Если `200` -- пейлоад экранирован в ответе |
| **Тестовые данные** | Полный набор из `data/xss_payloads.txt` (150 векторов) |
| **Автотест** | ✅ `tests/test_security_xss.py::test_xss_in_rename_editor[${alert(1)}]` |

---

### TC-SEC-004: SQL Injection в email при логине

| Поле | Значение |
|------|----------|
| **ID** | TC-SEC-004 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Для каждого SQLi-пейлоада отправить `POST /api/v1/auth/login` с `{"email": "<payload>", "password": "123456"}` |
| **Ожидаемый результат** | Статус `401` или `422`. НЕ `500`/`502`. Ответ НЕ содержит `"SQL"`, `"syntax"`, `"table"`, `"column"` |
| **Тестовые данные** | Набор пейлоадов (из `data/sqli_payloads.txt`): `' OR '1'='1`, `' OR 1=1 --`, `'; DROP TABLE users; --`, `1 UNION SELECT null,null,null--`, `' AND SLEEP(5)--`, `admin'--`, `" OR 1=1--`, `') OR ('1'='1`, `' UNION SELECT @@version--`, `'; WAITFOR DELAY '0:0:5'--` |
| **Автотест** | ✅ `tests/test_security_sql_injection.py::test_sqli_in_auth_email['--]` |

---

### TC-SEC-005: SQL Injection в имени презентации

| Поле | Значение |
|------|----------|
| **ID** | TC-SEC-005 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | 1. Для каждого SQLi-пейлоада отправить `POST /api/v1/presentation/rename` с `{"id_pres": <ID>, "title": "<payload>"}` |
| **Ожидаемый результат** | Статус НЕ `500`. Ответ НЕ содержит `"SQL"`. Сервер обрабатывает пейлоад без краша |
| **Тестовые данные** | Полный набор из `data/sqli_payloads.txt` (80 векторов) |
| **Автотест** | ✅ `tests/test_security_sql_injection.py::test_sqli_in_rename_dashboard['--]` |

---

### TC-SEC-006: IDOR -- доступ к чужой презентации

| Поле | Значение |
|------|----------|
| **ID** | TC-SEC-006 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/rest_presentation` с `{"id_pres": 1, "mode": "get"}` (ID чужой презентации). 2. Попытаться дублировать: `POST /api/v1/presentation/1/duplicate` |
| **Ожидаемый результат** | Статус `403` или `404`. Доступ к чужой презентации запрещён |
| **Тестовые данные** | Чужие ID: `1`, `2`, `3`, `100` |
| **Автотест** | ✅ `tests/test_idor.py::test_idor_dashboard_returns_own_data`, `tests/test_idor.py::test_idor_rename_other_presentation`, `tests/test_idor.py::test_idor_delete_other_presentation`, `tests/test_idor.py::test_idor_duplicate_other_presentation`, `tests/test_idor.py::test_idor_export_other_presentation`, `tests/test_idor.py::test_idor_share_other_presentation`, `tests/test_idor.py::test_idor_user_profile_isolation`, `tests/test_idor.py::test_idor_update_profile_isolation`, `tests/test_idor.py::test_idor_slides_other_presentation`, `tests/test_idor.py::test_idor_notifications_isolation` (10 тестов: rename, delete, duplicate, export, share, slides, profile, notifications) |

---

### TC-SEC-007: JWT подмена -- модифицированный токен

| Поле | Значение |
|------|----------|
| **ID** | TC-SEC-007 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Взять валидный JWT. 2. Изменить один символ в payload-части. 3. Отправить `GET /api/v1/user` с модифицированным токеном |
| **Ожидаемый результат** | Статус `401`. Модифицированный токен отклонён |
| **Тестовые данные** | `Authorization: Bearer <валидный_токен_с_изменённым_символом>` |
| **Автотест** | ✅ `tests/test_security_extended.py::test_tampered_jwt` |

---

### TC-SEC-008: Rate limit -- массовые запросы

| Поле | Значение |
|------|----------|
| **ID** | TC-SEC-008 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить 50 запросов `GET /api/v1/dashboard/presentation?page=1&limit=1&title=my` за 10 секунд |
| **Ожидаемый результат** | Часть запросов возвращает `429` (Too Many Requests). Заголовок `Retry-After` присутствует |
| **Тестовые данные** | 50 идентичных запросов за 10 секунд |
| **Автотест** | ⚠️ `tests/test_rate_limit.py::test_rate_limit_login_burst`, `tests/test_rate_limit.py::test_rate_limit_dashboard_burst`, `tests/test_rate_limit.py::test_rate_limit_concurrent` (weak characterization: не требуют `429`/`Retry-After`) |

---

### TC-SEC-009: Все защищённые эндпоинты без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-SEC-009 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | Для каждого эндпоинта (без заголовка Authorization): 1. `GET /api/v1/user` 2. `GET /api/v1/dashboard/presentation?page=1&limit=12&title=my` 3. `GET /api/v1/dashboard/templates?page=1&limit=12&title=my` 4. `POST /pptx_to_web/api/convert` 5. `POST /api/v1/presentation/rename` 6. `GET /api/v1/team/my_team?page=1` 7. `POST /api/v1/promocode` 8. `POST /api/v2/gigachat` 9. `GET /api/v1/dashboard/notification?page=1` |
| **Ожидаемый результат** | Все возвращают `401` |
| **Тестовые данные** | Каждый запрос без заголовка Authorization |
| **Автотест** | ⚠️ `tests/test_security_extended.py::test_protected_get_endpoints_unauthorized[presentation]`, `tests/test_security_extended.py::test_protected_get_endpoints_unauthorized[templates]`, `tests/test_security_extended.py::test_protected_get_endpoints_unauthorized[user]`, `tests/test_security_extended.py::test_protected_get_endpoints_unauthorized[notification]` (4 GET endpoint); доп. покрытие `tests/test_session.py::test_protected_get_no_session[user]`, `tests/test_session.py::test_protected_post_no_session[rename]`, `tests/test_session.py::test_protected_post_no_session[add]`, `tests/test_session.py::test_protected_delete_no_session[1]`, `tests/test_session.py::test_protected_delete_no_session[member]`, `tests/test_session.py::test_protected_endpoint_invalid_jwt`, `tests/test_session.py::test_protected_endpoint_expired_jwt`, но POST/DELETE допускают `422` |

---

### TC-SEC-010: Просроченный JWT
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-SEC-010 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Сформировать JWT с `exp` в прошлом (например, `exp=1600000000`). 2. Отправить `GET /api/v1/user` с этим токеном |
| **Ожидаемый результат** | Статус `401` |
| **Тестовые данные** | `Authorization: Bearer test.jwt.token` |

---

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### Канонический маппинг functional `SEC-001..014`

| Functional ID | Статус покрытия | Реальные автотесты / примечание |
|---|---|---|
| `SEC-001` | ✅ strict | `tests/test_security_xss.py::test_xss_in_auth_email[${alert(1)}]` |
| `SEC-002` | ✅ strict no-500 | `tests/test_security_xss.py::test_xss_in_rename_dashboard[${alert(1)}]` |
| `SEC-003` | ✅ strict no-500 + response check on 200 | `tests/test_security_xss.py::test_xss_in_rename_editor[${alert(1)}]` |
| `SEC-004` | ❌ xfail | `tests/test_critical14_audit.py::test_slider_ai_xss_payload` возвращает `500` |
| `SEC-005` | ⚠️ partial | `tests/test_security_extended.py::test_xss_in_user_name`, `tests/test_alert_error.py::test_xss_payload`; нет read-back экранирования |
| `SEC-006` | ✅ strict | `tests/test_security_sql_injection.py::test_sqli_in_auth_email['--]` |
| `SEC-007` | ✅ strict no-500/no leakage | `tests/test_security_sql_injection.py::test_sqli_in_rename_dashboard['--]` |
| `SEC-008` | ✅ strict no-500/no SQL syntax leakage | `tests/test_security_extended.py::test_sqli_in_presentation_search[' OR '1'='1]`, `tests/test_security_extended.py::test_sqli_in_presentation_search['; DROP TABLE users; --]`, `tests/test_security_extended.py::test_sqli_in_presentation_search[1 UNION SELECT null,null--]`, `tests/test_security_extended.py::test_sqli_in_presentation_search[' AND SLEEP(5)--]`, `tests/test_alert_error.py::test_sqli_payload` |
| `SEC-009` | ⚠️ skip-prone partial | `test_idor.py`; runtime stage: 6 passed, 4 skipped |
| `SEC-010` | ✅ strict | `tests/test_security_extended.py::test_tampered_jwt` |
| `SEC-011` | ⚠️ partial | `tests/test_security_extended.py::test_expired_jwt`; токен одновременно expired и invalid-signature |
| `SEC-012` | ⚠️ weak characterization | `test_rate_limit.py`; не требует `429`/`Retry-After` |
| `SEC-013` | — not automated | CSRF policy/test не определены |
| `SEC-014` | ⚠️ partial | 4 GET endpoint в `test_security_extended.py`; расширение POST/DELETE есть в `test_session.py`, но не везде strict `401` |
| **Автотест** | ✅ `tests/test_security_extended.py::test_expired_jwt` |

---

## 14. Landing UI (LAND)

> **Cross-reference (2026-06-04):** базовый smoke и responsive публичной части
> закрыты на pytest-playwright: `tests/ui/test_public_smoke.py` +
> `tests/ui/test_responsive_public.py` → 21 passed. TC-LAND-* остаются смешанными:
> часть strict, часть partial, остальные manual до устойчивых локаторов и
> sandbox-данных.

### TC-LAND-001: Главная страница -- отображение и CTA

| Поле | Значение |
|------|----------|
| **ID** | TC-LAND-001 |
| **Приоритет** | P0 |
| **Предусловия** | Браузер Chromium |
| **Шаги** | 1. Открыть `https://staging.example.internal/`. 2. Проверить HTTP 200. 3. Проверить наличие заголовка страницы (title содержит "Slider" или "AI"). 4. Найти CTA-кнопку "Попробовать Slider AI" или аналогичную. 5. Кликнуть по CTA |
| **Ожидаемый результат** | Страница загружена (status `200`). CTA-кнопка видима и кликабельна. Клик ведёт на `/auth/login` или `/auth/register` |
| **Тестовые данные** | URL: `/` |
| **Автотест** | ✅ `tests/ui/test_public_smoke.py::test_homepage_loads[chromium]` |

---

### TC-LAND-002: Каталог шаблонов
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-LAND-002 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Открыть `/templates`. 2. Проверить наличие карточек шаблонов. 3. Проверить пагинацию (если больше 1 страницы). 4. Кликнуть на карточку |
| **Ожидаемый результат** | Список карточек шаблонов отображается. Клик на карточку ведёт на детальную страницу шаблона |
| **Тестовые данные** | URL: `/templates` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: /templates smoke не проверяет карточки, пагинацию и переход на детальную страницу. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-LAND-003: Фильтрация шаблонов по категории
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-LAND-003 |
| **Приоритет** | P2 |
| **Предусловия** | Нет |
| **Шаги** | 1. Открыть `/templates`. 2. Выбрать категорию из фильтра (например, "Бизнес"). 3. Проверить, что отображаются только шаблоны выбранной категории |
| **Ожидаемый результат** | Список шаблонов отфильтрован по выбранной категории |
| **Тестовые данные** | Категория: "Бизнес" или аналогичная |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: каталог загружается, но фильтрация по категории с проверкой каждой карточки не автоматизирована. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-LAND-004: Страница тарифов
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-LAND-004 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Открыть `/plans`. 2. Проверить наличие 3 планов: Free, Pro, Business. 3. Проверить отображение цен. 4. Переключить период: месяц -> полгода -> год |
| **Ожидаемый результат** | 3 плана отображены с ценами. При переключении периода цены обновляются |
| **Тестовые данные** | URL: `/plans` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | ORACLE_GAP; Установить актуальные названия/число тарифов и периоды по прайсу и render path. Smoke /plans проверяет лишь страницу/body; не подтверждает Free/Pro/Business и смену цен. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-003](../gaps/analyst-questions.md#rq-oracle-003) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-LAND-005: Форма входа

| Поле | Значение |
|------|----------|
| **ID** | TC-LAND-005 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Открыть `/auth/login`. 2. Проверить наличие полей email и password. 3. Проверить кнопки OAuth (Google, VK, Yandex). 4. Проверить ссылку "Забыли пароль?" |
| **Ожидаемый результат** | Поля email и password присутствуют. OAuth-кнопки видимы. Ссылка "Забыли пароль?" ведёт на `/auth/forgot_password` |
| **Тестовые данные** | URL: `/auth/login` |
| **Автотест** | ✅ `tests/ui/test_public_smoke.py::test_login_form_visible[chromium]`; positive/negative login flow: `tests/ui/test_auth_flow.py::test_login_success[chromium]`, `tests/ui/test_auth_flow.py::test_login_invalid_credentials[chromium]` |

---

### TC-LAND-006: Форма регистрации

| Поле | Значение |
|------|----------|
| **ID** | TC-LAND-006 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Открыть `/auth/register`. 2. Проверить поля: name, email, password. 3. Проверить наличие капчи. 4. Проверить кнопку "Попробовать" |
| **Ожидаемый результат** | Все поля присутствуют. Капча отображается. Кнопка активна |
| **Тестовые данные** | URL: `/auth/register` |
| **Автотест** | 🔸 `tests/ui/test_public_smoke.py::test_register_form_visible[chromium]` — поля и agreement; captcha/submit validation не проверяются |

---

### TC-LAND-007: Восстановление пароля

| Поле | Значение |
|------|----------|
| **ID** | TC-LAND-007 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Открыть `/auth/forgot_password`. 2. Проверить поле email. 3. Ввести `test@example.com`. 4. Нажать "Восстановить" |
| **Ожидаемый результат** | Поле email присутствует. После отправки -- сообщение "Письмо отправлено" или аналогичное |
| **Тестовые данные** | URL: `/auth/forgot_password`, email=`test@example.com` |
| **Автотест** | 🔸 `tests/ui/test_public_smoke.py::test_forgot_password_form_visible[chromium]` — поле и submit; отправка письма не проверяется |

---

### TC-LAND-008: Страница 404
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-LAND-008 |
| **Приоритет** | P2 |
| **Предусловия** | Нет |
| **Шаги** | 1. Открыть `/nonexistent-page-test-12345` |
| **Ожидаемый результат** | Отображается страница 404 с соответствующим сообщением. Навигация работает (можно вернуться на главную) |
| **Тестовые данные** | URL: `/nonexistent-page-test-12345` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: нет неизвестного URL с сообщением 404 и working navigation назад. API 404 не заменяет страницу. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-LAND-009: B2B форма обратной связи
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-LAND-009 |
| **Приоритет** | P2 |
| **Предусловия** | Нет |
| **Шаги** | 1. Найти B2B-форму на лендинге (или перейти по ссылке). 2. Заполнить: name=`Иван Петров`, email=`ivan@company.ru`, phone=`+79001234567`, company=`ООО Тест`. 3. Отправить форму |
| **Ожидаемый результат** | Форма успешно отправлена. Отображается подтверждение |
| **Тестовые данные** | name=`Иван Петров`, email=`ivan@company.ru`, phone=`+79001234567`, company=`ООО Тест` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: invalid email blocked без submit есть; позитивная B2B форма и success confirmation отсутствуют. Использовать разрешённый sink, не реальную заявку. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-LAND-010: Адаптивность -- мобильная, планшет, десктоп

| Поле | Значение |
|------|----------|
| **ID** | TC-LAND-010 |
| **Приоритет** | P1 |
| **Предусловия** | Браузер с поддержкой DevTools |
| **Шаги** | 1. Открыть `/` с viewport 375x667 (mobile). 2. Проверить: навигация свёрнута в бургер-меню, текст читаем, кнопки кликабельны. 3. Изменить viewport на 768x1024 (tablet). 4. Проверить layout. 5. Изменить viewport на 1920x1080 (desktop). 6. Проверить layout |
| **Ожидаемый результат** | На каждом разрешении: контент не обрезается, кнопки кликабельны, текст читаем, горизонтальная прокрутка отсутствует |
| **Тестовые данные** | Viewports: `375x667`, `768x1024`, `1920x1080` |
| **Автотест** | 🔸 `tests/ui/test_responsive_public.py::test_public_page_responsive[chromium-/-mobile-viewport0]`, `tests/ui/test_responsive_public.py::test_login_form_usable_on_mobile[chromium]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-mobile-viewport0]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-tablet-viewport1]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-desktop-viewport2]` — mobile/tablet/desktop HTTP 200, headings, no 5xx/console, no horizontal overflow; nav/burger/clickability покрыты не полностью |

---

## 15. Dashboard UI (DASHUI)

> **Cross-reference (2026-06-04):** дашборд — desktop only
> (1440×900). Targeted runtime `tests/ui/test_editor_smoke.py` → 3 passed.
> Для `DASHUI-001` есть только baseline UI: HTTP 200, наличие карточки
> презентации, `presentation_id`, отсутствие 5xx и critical console errors.
> Infinite scroll, CRUD-меню, импорт PPTX, настройки, тема, уведомления,
> удаление аккаунта, отмена подписки и analytics UI остаются manual до
> устойчивых локаторов, sandbox-данных и cleanup strategy. Маппинг UI-NNN —
> `docs/ui/UI_Automation_Plan.md` раздел 4.

### TC-DASHUI-001: Загрузка дашборда

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-001 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Открыть `/dashboard/presentations`. 2. Дождаться загрузки списка |
| **Ожидаемый результат** | Список презентаций загружен. Карточки с обложками и названиями отображаются. Infinite scroll работает (при наличии > 12 презентаций) |
| **Тестовые данные** | URL: `/dashboard/presentations` |
| **Автотест** | 🔸 `tests/ui/test_editor_smoke.py::test_dashboard_lists_presentations[chromium]` — baseline без infinite scroll/title/cover assertions |

---

### TC-DASHUI-002: Переключение разделов
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-002 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь на дашборде |
| **Шаги** | 1. Кликнуть "Презентации" -- проверить загрузку списка. 2. Кликнуть "Шаблоны" -- проверить загрузку шаблонов. 3. Кликнуть "Команда" -- проверить отображение команды. 4. Кликнуть "Настройки" -- проверить формы. 5. Кликнуть "Корзина" -- проверить удалённые |
| **Ожидаемый результат** | Каждый раздел загружается корректно. Контент соответствует разделу |
| **Тестовые данные** | Навигация по боковому меню |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: navigation smoke открывает URL и проверяет меню/body; нет кликов по пяти разделам и проверки соответствующего содержимого. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-003: Создание презентации из дашборда

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-003 |
| **Приоритет** | P0 |
| **Предусловия** | Пользователь на дашборде |
| **Шаги** | 1. Кликнуть кнопку "Создать". 2. В появившемся модале/списке выбрать шаблон. 3. Дождаться открытия редактора |
| **Ожидаемый результат** | Редактор открылся с выбранным шаблоном. URL содержит `edit_pres?presentation_id=` |
| **Тестовые данные** | Любой доступный шаблон |
| **Автотест** | `tests/ui/test_dashboard_template_presentation_creation.py::test_dashboard_template_presentation_opens_editor[chromium]` — связь подтверждена исходниками и collection; новый runtime не выполнялся |

---

### TC-DASHUI-004: Переименование через контекстное меню
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-004 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация на дашборде |
| **Шаги** | 1. Навести курсор на карточку презентации. 2. Кликнуть меню "...". 3. Выбрать "Переименовать". 4. Ввести `Новое название UI тест`. 5. Нажать Enter |
| **Ожидаемый результат** | Название презентации обновилось на `Новое название UI тест` |
| **Тестовые данные** | Новое имя: `Новое название UI тест` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: Escape, whitespace и boundary отменяют rename; положительный Enter с persisted новым именем не проверен. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-005: Дублирование через контекстное меню
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-005 |
| **Приоритет** | P1 |
| **Предусловия** | Есть презентация |
| **Шаги** | 1. Кликнуть меню "..." на карточке. 2. Выбрать "Дублировать". 3. Дождаться появления копии |
| **Ожидаемый результат** | Копия презентации появилась в списке |
| **Тестовые данные** | Любая презентация |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: duplicate проверяет exact ID/inventory +1 через API POST; UI меню «Дублировать» не нажимается. Переиспользовать oracle/cleanup, добавить публичный клик и карточку. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-006: Удаление через контекстное меню
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-006 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация |
| **Шаги** | 1. Кликнуть меню "..." на карточке. 2. Выбрать "Удалить". 3. Подтвердить удаление (если есть диалог). 4. Проверить, что карточка исчезла |
| **Ожидаемый результат** | Презентация исчезла из списка. Переход в "Корзину" -- презентация там |
| **Тестовые данные** | Любая презентация |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: denial для чужой team-карточки и API lifecycle не проверяют успешное удаление своей карточки через меню с появлением в корзине. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-007: Настройки профиля
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-007 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Перейти в `/dashboard/settings`. 2. Изменить имя на `Тестовое Имя UI`. 3. Нажать "Сохранить" |
| **Ожидаемый результат** | Toast-уведомление "Успешно" или аналогичное. При перезагрузке страницы -- имя сохранено |
| **Тестовые данные** | Имя: `Тестовое Имя UI` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: API update_name не проверяет UI settings, toast и имя после reload. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-008: Импорт PPTX файла
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-008 |
| **Приоритет** | P0 |
| **Предусловия** | Файл `small.pptx` доступен |
| **Шаги** | 1. Кликнуть кнопку "Импорт". 2. Перетащить файл `small.pptx` в область загрузки (или выбрать через файл-диалог). 3. Дождаться прогресса конвертации. 4. Дождаться появления на дашборде |
| **Ожидаемый результат** | Файл загружен. Прогресс-бар отображается. После конвертации -- новая презентация появилась в списке |
| **Тестовые данные** | Файл: `data/pptx_test_files/small.pptx` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: UI импорт нативного PPTX и текст после reload есть; нет oracle видимого прогресса и появления новой карточки в списке. Прямая ссылка в редактор недостаточна. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-009: Импорт PPTX > 60MB
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-009 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован, доступен безопасный большой PPTX fixture |
| **Шаги** | 1. Кликнуть кнопку "Импорт". 2. Выбрать/перетащить PPTX больше 60MB. 3. Дождаться сообщения об ошибке |
| **Ожидаемый результат** | Отображается ошибка "Файл слишком большой" или согласованный validation message; новая презентация не появляется |
| **Тестовые данные** | PPTX fixture `>60MB` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: нет UI fixture >60MB и независимой проверки отсутствия созданной презентации. Сначала подтвердить лимит и приготовить безопасный файл. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-010: Импорт PPTX > 200 слайдов
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-010 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован, доступен PPTX fixture с >200 слайдами |
| **Шаги** | 1. Кликнуть кнопку "Импорт". 2. Выбрать/перетащить PPTX с >200 слайдами. 3. Дождаться сообщения об ошибке |
| **Ожидаемый результат** | Отображается ошибка лимита слайдов; новая презентация не появляется |
| **Тестовые данные** | PPTX fixture `>200` slides |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: нет UI >200 slides boundary; fixture с 201 слайдом, согласованный validation message и inventory без новой презентации. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-011: Тёмная тема
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-011 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь на дашборде |
| **Шаги** | 1. Найти переключатель темы. 2. Переключить на тёмную тему. 3. Проверить фон, текст, карточки, кнопки |
| **Ожидаемый результат** | Все элементы корректно перекрашены: тёмный фон, светлый текст, контрастные кнопки |
| **Тестовые данные** | Визуальная проверка |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; new: нет Dashboard theme visual matrix. Editor theme tests относятся к стилям презентации. Нужны переключатель, contrast oracle и reload. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-012: Уведомления -- колокольчик
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-012 |
| **Приоритет** | P2 |
| **Предусловия** | Есть уведомления |
| **Шаги** | 1. Кликнуть иконку колокольчика в хедере. 2. Проверить список уведомлений. 3. Кликнуть на уведомление |
| **Ожидаемый результат** | Список уведомлений отображается. При клике -- уведомление помечено как прочитанное |
| **Тестовые данные** | Визуальная проверка |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; new: API уведомлений не проверяет колокольчик, список и click/read состояние UI. Использовать свою unread fixture; связанная 26690 completed не означает coverage. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-013: Удаление аккаунта
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-013 |
| **Приоритет** | P1 |
| **Предусловия** | Изолированный тестовый аккаунт, который можно удалить |
| **Шаги** | 1. Открыть настройки аккаунта. 2. Запустить удаление аккаунта. 3. Подтвердить диалог |
| **Ожидаемый результат** | Аккаунт удалён или деактивирован по product contract; пользователь перенаправлен на `/auth/login` |
| **Тестовые данные** | Sandbox account с cleanup/restore policy |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; new: unauthorized DELETE не покрывает UI подтверждение удаления/деактивации и redirect. Нужен fresh account и независимый отказ последующего входа. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-014: Отмена подписки
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-014 |
| **Приоритет** | P1 |
| **Предусловия** | Тестовый аккаунт с активной sandbox-подпиской |
| **Шаги** | 1. Открыть настройки подписки. 2. Пройти 4-шаговый диалог отмены. 3. Подтвердить отмену |
| **Ожидаемый результат** | Подписка отменена по product contract; состояние видно после перезагрузки |
| **Тестовые данные** | Sandbox subscription |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: API cancel не проходит четырёхшаговый UI-диалог, не проверяет reload состояния. Нужна sandbox subscription. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-DASHUI-015: Analytics UI
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-DASHUI-015 |
| **Приоритет** | P1 |
| **Предусловия** | Презентация со стабильными данными просмотров |
| **Шаги** | 1. Открыть `/dashboard/presentations/{id}/analytics`. 2. Проверить графики и фильтры периода. 3. Переключить период |
| **Ожидаемый результат** | Графики загружены, период меняет данные без 5xx/critical console errors |
| **Тестовые данные** | Presentation id с просмотрами |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | ORACLE_GAP; Ни API analytics, ни графики с period oracle не подтверждены актуальным принятым контрактом; старый test_analytics удалён. Уточнить route/периоды/содержимое, затем new UI на детерминированных просмотрах. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-006](../gaps/analyst-questions.md#rq-oracle-006) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

## 16. Редактор UI (EDIT)

> **Связанные автотесты (2026-06-11):** baseline-тесты на pytest-playwright
> расширены: UI-004 (открытие редактора), UI-005 (cross-tab paste, BUG-004),
> UI-011/012 (single-tab copy/paste/группировка), UI-013 (HTML-таблицы),
> `test_editor_content_creation.py`, `test_editor_stable_contracts.py`,
> `test_ai_contracts.py`, `test_editor_dashboard_ai_layer.py`. Они проверяют
> health Редактора, отсутствие 5xx/critical console, базовое создание
> text/table/chart/shape/image, CSS/XPath/testid контракты и реальные AI
> transport smoke. Drag-and-drop, ErrorModal, Web Vitals и strict visual
> read-back остаются gaps или запланированными skip.
>
> **SDET baseline assets Редактора (2026-06-11):** текущий stable `stage`
> проверен через `editor-assets-qa-scan`: Flask assets совпадают с olddev
> runtime по SHA-256, `index.js.map` и worker sourcemap содержат
> `sourcesContent`, live Editor `presentation_id=3739` открылся без fatal
> console errors, test-stand debug menu доступен, `data-testid` найдены для
> `debug-menu-button`, `export-btn`, `preview-button`, `show-templates-btn`.
> `slider-autotests` editor baseline: `test_editor_smoke.py` = 6 passed,
> `test_editor_singletab.py` + `test_html_table_paste.py` = 4 passed,
> `test_editor_content_creation.py` = 6 passed,
> `test_editor_stable_contracts.py` = 11 passed / 1 skipped,
> `test_ai_contracts.py` = 14 passed,
> `test_editor_dashboard_ai_layer.py` = 2 passed / 1 skipped.
> Figma-derived summary owner: `docs/slider-ai/slider-autotests/qa/FIGMA_EDITOR_SUMMARY.md`; technical pytest source in `slider-autotests`: `docs/ui/Figma_Editor_Test_Cases.md`.
> Product unit-oracle: 68 targeted unit tests passed
> (`LoadSlidesStore`, `GlobalStateStore`, `FileStore`, `copyPaste`, `drag`,
> `HeaderEditor.preview`). Non-AI creation теперь частично автоматизировано:
> disposable-презентация, меню `text/media/shape/table/chart/3d`,
> создание текста/таблицы/диаграммы/фигуры, локальная загрузка изображения и
> стабильные CSS/XPath контракты `#editorLayer/#board`, `[data-modal-type]`,
> `[data-testid]`, XPath `menu_item`, grids таблиц/фигур, `chart-button`.
> AI в Редакторе и на дашборде вынесен в отдельный слой:
> transport smoke автоматизирован в `@pytest.mark.ai` и отправляет реальные
> AI-запросы без оценки качества результата; quality evaluation требует
> отдельной методики (`RUN_AI_QUALITY_TESTS=1`) и не смешивается с основным UI gate.
> Debug-элементы Редактора являются
> test-stand-only инструментами QA/разработки. Ошибки, которые debug-действия
> намеренно генерируют в browser console, являются ожидаемым результатом этого
> внутреннего инструмента и не классифицируются как пользовательские дефекты.
> Strict read-back, drag/resize/rotate,
> save/autosave/export и визуальная корректность остаются gaps из-за
> нестабильных локаторов и side effects.
>
> **Важно:** `TC-EDIT-*` — исторический детальный набор ручных функциональных
> сценариев. Он не является строгим one-to-one маппингом к `EDIT-001..061`;
> canonical статус покрытия хранится в [функциональном чек-листе](../checklists/functional-checklist.md).

> **Форматирование по образцу:** происхождение требования - Bitrix 27018.
> Функциональный набор принят 2026-06-17. Автоматизированы:
> функциональные сценарии в `tests/ui/test_editor_format_painter.py` и
> visual-oracle в `tests/ui/test_editor_format_painter_visual.py`.
> Figma light/dark parity больше не является ручным остатком: 14/14 точных
> Figma-состояний имеют browser baselines и проверки default/active/applied,
> rendered geometry, cursor asset и contrast. Targeted Figma gate — `5 PASS`,
> aggregate — `19 PASS / 4 strict XFAIL`; четыре XFAIL фиксируют одно известное
> отклонение — отсутствие клавиатурного фокуса у кнопки форматной кисти.
> Функциональный набор принят; конфликт переноса hyperlink хранится отдельно
> как неблокирующий межзадачный regression gap.

> **Типы градиента в редакторе:** происхождение требования - Bitrix 25258;
> acceptance 2026-06-24
> закрыт olddev light/dark retest и ручной проверкой. Сырой runtime evidence
> после фиксации принятого результата удалён; baseline editor smoke:
> `.venv/bin/python -m pytest tests/ui/test_editor_smoke.py --browser chromium -q`
> -> `6 passed in 55.64s`. Постоянный pytest в `slider-autotests` main regression
> не добавлен до появления стабильных gradient controls/read-back контрактов;
> backlog: `AUTO-091`.

| ID | Проверка | Приоритет | Ожидаемый результат | Автоматизация |
|----|----------|-----------|---------------------|---------------|
| TC-EDIT-GRAD-001 | Включение градиентной заливки фигуры | P0 | Градиент применяется сразу, выделение/геометрия фигуры не ломаются | Manual + runtime probe  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-002 | Список типов градиента | P0 | Доступны `Линейный`, `Радиальный`, `Угловой`, `Алмазный` | Runtime probe  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-003 | Линейный градиент: цвета и угол | P0 | Цвета применяются, заданный угол сохраняется | Manual + runtime probe  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-004 | Радиальный градиент | P1 | Радиальный тип применяется, при переключении angle сбрасывается на `0` согласно oracle | Manual + runtime probe  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-005 | Угловой градиент | P1 | Угловой тип применяется, при переключении angle сбрасывается на `90` согласно oracle | Manual + runtime probe  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-006 | Алмазный градиент | P1 | Алмазный тип применяется и сохраняет заданный угол | Manual + runtime probe  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-007 | Переключение типов без сброса цветов | P0 | Цвета `FF0000/0030B2` сохраняются после переключений типов | Runtime probe  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-008 | Возврат к линейному после других типов | P0 | Defect `BUG-25258-01` закрыт: линейный восстанавливает заданный угол после `angular/radial/diamond` | Runtime probe  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-009 | Изменение цвета не сбрасывает трансформацию | P1 | Позиция, размер, поворот и выделение не сбрасываются | Manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-010 | Deselect/reselect persistence | P2 | После повторного выбора фигуры тип/цвета/параметры отображаются корректно | Manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-011 | Тёмная тема | P1 | Controls читаемые, артефактов панели/холста не видно | Manual + runtime screenshot  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-012 | Состав controls по типам | P2 | Нет лишних controls; набор параметров соответствует выбранному типу | Manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-013 | Радиальный центр/радиус не меняет размер фигуры | P1 | Меняется только заливка, фигура не resize-ится | Manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-014 | Анимация/preview с градиентом | P2 | Анимация работает после смены типа/цветов, если доступна для объекта | Manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-015 | Производительность переключений | P1 | Нет зависаний/заметных задержек при быстрых переключениях | Manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-016 | Градиент рамки, если поддерживается | P2 | Для border-gradient поведение аналогично заливке или явно недоступно | Manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDIT-GRAD-017 | Console/network smoke | P0 | Critical console errors `0`, failed olddev requests `0`; WebGL performance warnings не блокируют | Runtime probe  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |

> **Ретест задачи 28600 (2026-09-09):** расширенная панель градиента,
> контрольные точки, изменение геометрии и сохранение после reload подтверждены
> автоматизацией. На `slider-web-editor/stage@18dbbe13e306` исправлено
> восстановление скрытия и блокировки объектов после reload. Финальный
> regression-пакет состояний слоёв дал `16/16 PASS`; нумерация учитывает
> асинхронный рендеринг, 3D подтверждён вручную. Подробности:
> [статус задачи 28600](../gaps/editor-gradient-28600-hidden-complex-layer-restore.md).

> Тест-кейсы настроек экспорта PDF находятся в секции 7 - см.
> PDF-SET/PDF-EXP/PDF-REG таблицы выше. Происхождение требования: Bitrix 27904.

### TC-EDIT-001: Открытие редактора

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-001 |
| **Приоритет** | P0 |
| **Предусловия** | Есть презентация, пользователь авторизован |
| **Шаги** | 1. Кликнуть на карточку презентации на дашборде. 2. Дождаться загрузки редактора |
| **Ожидаемый результат** | Редактор загружен: список слайдов слева, рабочая область по центру, панель свойств справа. URL содержит `edit_pres?presentation_id=` |
| **Тестовые данные** | Любая презентация |
| **Автотест** | 🔸 `tests/ui/test_editor_smoke.py::test_editor_opens_by_direct_url[chromium]` и `tests/ui/test_editor_smoke.py::test_dashboard_card_click_opens_editor[chromium]` покрывают baseline открытия без белого экрана; панели и слайды не проверяются строго |

---

### TC-EDIT-002: Добавление текста

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-002 |
| **Приоритет** | P0 |
| **Предусловия** | Редактор открыт |
| **Шаги** | 1. В Header кликнуть "Текст". 2. Кликнуть на слайд. 3. Ввести `Привет мир` |
| **Ожидаемый результат** | TextBox появился на слайде. Текст `Привет мир` отображается |
| **Тестовые данные** | Текст: `Привет мир` |
| **Автотест** | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_create_all_types_and_enter_initial_edit_mode[chromium-main]` — связь подтверждена исходниками и collection; новый runtime не выполнялся |

---

### TC-EDIT-003: Редактирование свойств текста
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-003 |
| **Приоритет** | P1 |
| **Предусловия** | На слайде есть текстовый элемент |
| **Шаги** | 1. Выделить текстовый элемент. 2. В боковой панели изменить шрифт на `Arial`. 3. Установить размер `24`. 4. Установить цвет `#FF0000` |
| **Ожидаемый результат** | Шрифт, размер и цвет текста обновлены визуально |
| **Тестовые данные** | Шрифт: `Arial`, размер: `24`, цвет: `#FF0000` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: font persistence, size и inline color проверяются раздельно; нет всей side-panel матрицы Arial/24/#FF0000 с визуальным oracle одного элемента. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-004: Добавление изображения
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-004 |
| **Приоритет** | P0 |
| **Предусловия** | Редактор открыт. Тестовое изображение доступно |
| **Шаги** | 1. В Header кликнуть "Медиа". 2. Кликнуть "Загрузить". 3. Выбрать файл `test.png`. 4. Дождаться загрузки |
| **Ожидаемый результат** | Изображение появилось на слайде. Можно перемещать и масштабировать |
| **Тестовые данные** | Файл: `test.png` (тестовое изображение) |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: upload smoke проверяет закрытие popover и здоровье Editor; нет проверки изображения на слайде, перемещения и масштабирования. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-005: Добавление фигуры
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-005 |
| **Приоритет** | P1 |
| **Предусловия** | Редактор открыт |
| **Шаги** | 1. В Header кликнуть "Фигура". 2. Выбрать "Прямоугольник". 3. Кликнуть на слайд. 4. Изменить цвет заливки на `#00FF00` |
| **Ожидаемый результат** | Прямоугольник появился на слайде с зелёной заливкой |
| **Тестовые данные** | Фигура: прямоугольник, цвет: `#00FF00` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: placement smoke и global palette отдельно не проверяют новый прямоугольник с локальной зелёной заливкой #00FF00. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-006: Добавление таблицы

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-006 |
| **Приоритет** | P1 |
| **Предусловия** | Редактор открыт |
| **Шаги** | 1. В Header кликнуть "Таблица". 2. Выбрать размерность 3x3. 3. Ввести данные в ячейки: [0,0]=`Заголовок`, [0,1]=`Значение`, [1,0]=`Строка 1` |
| **Ожидаемый результат** | Таблица 3x3 появилась на слайде. Данные в ячейках сохранены |
| **Тестовые данные** | Таблица 3x3, данные: `Заголовок`, `Значение`, `Строка 1` |
| **Автотест** | 🔸 `tests/ui/test_html_table_paste.py::test_paste_html_table_into_editor[chromium]` покрывает baseline вставки HTML-таблицы без краша; ячейки/стили не проверяются |

---

### TC-EDIT-007: Drag & drop элемента
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-007 |
| **Приоритет** | P1 |
| **Предусловия** | На слайде есть элемент |
| **Шаги** | 1. Нажать на элемент. 2. Удерживая, перетащить в новую позицию. 3. Отпустить |
| **Ожидаемый результат** | Элемент переместился. Координаты обновились в панели свойств |
| **Тестовые данные** | Перемещение на ~100px вправо и ~50px вниз |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: drag текста сохраняет изменённые left/top и контент после reload; нет сверки координат в панели свойств, требуемой кейсом. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-008: Resize элемента
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-008 |
| **Приоритет** | P1 |
| **Предусловия** | На слайде есть элемент |
| **Шаги** | 1. Выделить элемент. 2. Потянуть за правый нижний угол. 3. Отпустить |
| **Ожидаемый результат** | Размер элемента изменился. Ширина и высота обновились в панели свойств |
| **Тестовые данные** | Увеличение размера на ~50px |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: resize geometry/read-back покрыты для специальных объектов; нет базового corner +50px с width/height в property panel. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-009: Undo/Redo
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-009 |
| **Приоритет** | P0 |
| **Предусловия** | Выполнено действие (например, добавлен текст) |
| **Шаги** | 1. Добавить текстовый элемент "Тест Undo". 2. Нажать Ctrl+Z. 3. Убедиться, что элемент исчез. 4. Нажать Ctrl+Y. 5. Убедиться, что элемент вернулся |
| **Ожидаемый результат** | Ctrl+Z отменяет действие. Ctrl+Y повторяет отменённое действие |
| **Тестовые данные** | Текст: `Тест Undo` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: exact identity creation Undo/Redo есть через toolbar; ControlOrMeta+Z/Y проверяет изменение текста, а не удаление/восстановление созданного объекта. Добавить именно keyboard creation round-trip. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-010: Сохранение (Ctrl+S и автосохранение)
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-010 |
| **Приоритет** | P0 |
| **Предусловия** | Редактор открыт, изменения внесены |
| **Шаги** | 1. Добавить текстовый элемент "Тест сохранения". 2. Нажать Ctrl+S. 3. Перезагрузить страницу (F5). 4. Проверить, что элемент на месте |
| **Ожидаемый результат** | После перезагрузки: текстовый элемент "Тест сохранения" присутствует на слайде |
| **Тестовые данные** | Текст: `Тест сохранения` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: blur/save/reload текста и отдельный Ctrl+S pasted URL есть; нет единого сценария создания текста → Ctrl+S → reload; autosave в заголовке требует отдельного trigger/oracle. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-011: Добавление слайда
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-011 |
| **Приоритет** | P0 |
| **Предусловия** | Редактор открыт |
| **Шаги** | В Editor нажать «+», выбрать доступный макет; сохранить и перезагрузить. |
| **Ожидаемый результат** | Открывается picker; после выбора добавляется слайд с контентом макета, уникальным ID, согласованным order и размером активного слайда. Пустота не предполагается. |
| **Тестовые данные** | Только собственные fixture и доказанные missing ID; входы/конфигурация по обновлённым шагам; cleanup всех созданных объектов. |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | SOURCE_REVIEWED; новый вход и oracle описаны в [разборе реализации](../test-basis/implemented-functional-contracts.md). Постоянная автоматизация полного сценария не доказана; legacy node не восстанавливать. [План](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-001](../gaps/analyst-questions.md#rq-oracle-001) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EDIT-012: Удаление слайда
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-012 |
| **Приоритет** | P0 |
| **Предусловия** | Есть >= 2 слайда |
| **Шаги** | 1. ПКМ на слайде в списке. 2. Выбрать "Удалить" |
| **Ожидаемый результат** | Слайд удалён из списка. Количество слайдов уменьшилось на 1 |
| **Тестовые данные** | Последний слайд |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: context delete первого слайда с exact persisted IDs/order и reload есть; тестовые данные кейса требуют удаления последнего. Добавить последний слайд, сохранив существующий тест. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-013: Дублирование слайда
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-013 |
| **Приоритет** | P1 |
| **Предусловия** | Есть слайд с контентом |
| **Шаги** | 1. ПКМ на слайде. 2. Выбрать "Дублировать" |
| **Ожидаемый результат** | Копия слайда появилась после текущего. Содержит тот же контент |
| **Тестовые данные** | Слайд с текстовым элементом |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: context duplicate увеличивает число слайдов и пересчитывает order/numeration; нет полного сравнения исходного и копированного контента. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-014: Перемещение слайда drag & drop

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-014 |
| **Приоритет** | P1 |
| **Предусловия** | Есть >= 3 слайда |
| **Шаги** | 1. Перетащить слайд 3 на позицию слайда 1 |
| **Ожидаемый результат** | Порядок слайдов изменился: бывший 3-й стал 1-м |
| **Тестовые данные** | Перетаскивание с позиции 3 на позицию 1 |
| **Автотест** | `tests/ui/test_editor_release_candidate_features.py::test_editor_moving_last_slide_to_first_recalculates_global_numeration[chromium]` — связь подтверждена исходниками и collection; новый runtime не выполнялся |

---

### TC-EDIT-015: Превью презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-015 |
| **Приоритет** | P1 |
| **Предусловия** | Редактор открыт |
| **Шаги** | 1. Кликнуть кнопку "Preview". 2. Проверить полноэкранный режим. 3. Навигация стрелками влево/вправо. 4. Нажать Escape для выхода |
| **Ожидаемый результат** | Полноэкранный просмотр запущен. Стрелки переключают слайды. Escape закрывает превью |
| **Тестовые данные** | Презентация с >= 2 слайдами |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: preview и последовательность нумерации есть, но не вся комбинация fullscreen + обе стрелки + Escape. Share link — отдельный вход. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-016: Экспорт из редактора
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-016 |
| **Приоритет** | P0 |
| **Предусловия** | Редактор открыт; позитивная ветка — действующая платная лицензия; негативная — доказанный FREE_NO_TEAM без действующего Business-team context |
| **Шаги** | 1. Кликнуть "Download". 2. Выбрать формат PDF. 3. Дождаться скачивания |
| **Ожидаемый результат** | Файл PDF скачан. Размер > 0 байт. Для Free-аккаунта: отображается блокировка/предложение апгрейда |
| **Тестовые данные** | Формат: PDF |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | ORACLE_GAP: платность подтверждена 27904/999952 и 26316/941038; 27904/1031010 уточняет offline Business. Остался способ выдачи: 27662 требует отсутствие дополнительных шагов, принятая QA-база описывает print/save flow. Проверка Free settings не доказывает запрет самого экспорта. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-002](../gaps/analyst-questions.md#rq-oracle-002) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-EDIT-017: AI генерация
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-017 |
| **Приоритет** | P0 |
| **Предусловия** | Редактор открыт, есть AI-токены |
| **Шаги** | 1. Кликнуть кнопку "AI". 2. Ввести промпт `Создай презентацию о маркетинге`. 3. Выбрать заголовок из предложенных. 4. Дождаться генерации слайдов |
| **Ожидаемый результат** | Слайды сгенерированы AI. Контент соответствует промпту. Количество слайдов > 0 |
| **Тестовые данные** | Промпт: `Создай презентацию о маркетинге` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: Editor generation с сохранением результата есть; нет соответствия всей цепочке AI → предложенный заголовок → слайды о маркетинге и независимой семантической оценки промпта. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-018: Глобальные настройки презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-018 |
| **Приоритет** | P2 |
| **Предусловия** | Редактор открыт |
| **Шаги** | 1. Открыть /settings (настройки презентации). 2. Изменить основной цвет на `#3366FF`. 3. Применить |
| **Ожидаемый результат** | Основной цвет обновлён. Элементы, использующие основной цвет, перекрашены |
| **Тестовые данные** | Основной цвет: `#3366FF` |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: global color/style tests есть; нет exact основного #3366FF и изменения всех зависимых объектов из сформулированного кейса. Уточнить UI вход /settings. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-019: Multi-action Undo — цвет для группы фигур
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-019 |
| **Приоритет** | P0 |
| **Источник требования** | Bitrix 26922, multi-action undo |
| **Предусловия** | На слайде 3 фигуры разных типов (прямоугольник, круг, треугольник) |
| **Шаги** | 1. Выделить все 3 фигуры рамкой выделения (drag от пустого места). 2. В боковом меню изменить заливку на `#FF0000`. 3. Убедиться что все 3 фигуры окрасились одновременно. 4. Нажать Ctrl+Z ОДИН раз. 5. Нажать Ctrl+Y ОДИН раз |
| **Ожидаемый результат** | После шага 4: ВСЕ 3 фигуры вернулись в исходный цвет за одно нажатие. После шага 5: ВСЕ 3 фигуры снова красные за одно нажатие |
| **Критерий FAIL** | Ctrl+Z отменяет изменения по одной фигуре (нужно нажать N раз) |
| **Тестовые данные** | Цвет: `#FF0000`, количество фигур: 3 |
| **Автотест** | — В текущем `slider-autotests` нет active pytest coverage; external unit reference `SideEditMenu.test.tsx::updateShapeColor...` требует отдельной проверки в product repo |

---

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-020: Multi-action Undo — opacity для группы
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-020 |
| **Приоритет** | P0 |
| **Источник требования** | Bitrix 26922 |
| **Предусловия** | На слайде 3 фигуры |
| **Шаги** | 1. Выделить все 3 фигуры. 2. Изменить opacity на 50%. 3. Нажать Ctrl+Z |
| **Ожидаемый результат** | ВСЕ 3 фигуры вернулись в opacity 100% за одно нажатие |
| **Тестовые данные** | Opacity: 0.5 → 1.0 |
| **Автотест** | — В текущем `slider-autotests` нет active pytest coverage; external unit reference `SideEditMenu.test.tsx::updateOpacity...` требует отдельной проверки в product repo |

---

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-021: Multi-action Undo — shadow (type + value + opacity)
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-021 |
| **Приоритет** | P0 |
| **Источник требования** | Bitrix 26922 |
| **Предусловия** | На слайде 2 фигуры |
| **Шаги** | 1. Выделить обе фигуры. 2. Включить тень `shadow type = soft`. 3. Изменить shadow value (smoothness). 4. Изменить shadow opacity. 5. Нажать Ctrl+Z 3 раза |
| **Ожидаемый результат** | 3 записи в истории undo. Каждый Ctrl+Z откатывает ОДИН параметр для ОБЕИХ фигур одновременно (opacity → value → type) |
| **Критерий FAIL** | Ctrl+Z откатывает изменение только для одной фигуры |
| **Автотест** | — В текущем `slider-autotests` нет active pytest coverage; external unit references `SideEditMenu.test.tsx::updateShadowType/Value/Opacity...` требуют отдельной проверки в product repo |

---

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-022: Multi-action Undo — stroke (width/color/mode)
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-022 |
| **Приоритет** | P0 |
| **Источник требования** | Bitrix 26922 |
| **Предусловия** | На слайде 3 фигуры |
| **Шаги** | 1. Выделить все. 2. Stroke width → 5px. 3. Stroke color → `#0000FF`. 4. Stroke mode → dashed. 5. Ctrl+Z 3 раза |
| **Ожидаемый результат** | 3 отдельные записи undo. Каждый Ctrl+Z откатывает ОДНО свойство для ВСЕХ 3 фигур одновременно |
| **Автотест** | — В текущем `slider-autotests` нет active pytest coverage; external unit references `SideEditMenu.test.tsx::updateStrokeWidth/Color/Mode...` требуют отдельной проверки в product repo |

---

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-023: Multi-action Undo — цвет таблиц
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-023 |
| **Приоритет** | P1 |
| **Источник требования** | Bitrix 26922 |
| **Предусловия** | На слайде 2 таблицы |
| **Шаги** | 1. Выделить обе таблицы. 2. Изменить главный цвет (bgMode=color). 3. Ctrl+Z |
| **Ожидаемый результат** | Обе таблицы вернулись в исходный цвет за одно нажатие. Вызывается комбо `updateTableMainColor` + `updateMultipleCellStyle` как одна запись в истории |
| **⚠️ Внимание** | Не покрыто unit-тестами — высокий риск регрессии |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: table cell Undo и single-text history не доказывают атомарную отмену главного цвета двух таблиц. Задача 26922 completed; нужен отдельный multi-selection transaction oracle. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-024: Регрессия — copy-paste вложенных msoGroup
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-024 |
| **Приоритет** | P1 |
| **Источник требования** | Bitrix 26922; regression note: удаление `groupForEach` |
| **Предусловия** | Пустая презентация |
| **Шаги** | 1. Добавить 2 фигуры, сгруппировать Ctrl+G. 2. Добавить ещё 1 фигуру. 3. Выделить msoGroup + новую фигуру → Ctrl+G (вложенная группа). 4. Ctrl+C → Ctrl+V. 5. Разгруппировать копию Ctrl+Shift+G |
| **Ожидаемый результат** | Копия имеет ту же вложенную структуру `msoGroup([msoGroup[fig1, fig2], fig3])`. Разгруппировка возвращает внутреннюю msoGroup + fig3 |
| **Критерий FAIL** | Копия теряет вложенность, fig1/fig2 становятся отдельными, parentId сломаны |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | AUTOMATION_GAP; extend: legacy ungroup и Ctrl-drag не проверяют Ctrl+C/V вложенного msoGroup с parentId и последующим ungroup. 26922 completed; это смежный регресс, а не незакрытый verdict задачи. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-025: Регрессия — ресайз обрезанного изображения
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-025 |
| **Приоритет** | P1 |
| **Источник требования** | Bitrix 26922; regression note: `isCropped` в `useResize.jsx` |
| **Предусловия** | На слайде фигура с backgroundImage |
| **Шаги** | 1. Добавить изображение в shape (прямоугольник с backgroundImage). 2. Обрезать Crop. 3. Ресайз углом (drag правый нижний угол). 4. Ресайз стороной (drag правая сторона) |
| **Ожидаемый результат** | Обрезанное изображение корректно ресайзится вместе с контейнером. Пропорции сохраняются при угле, стретчится по ширине при стороне |
| **Критерий FAIL** | Изображение не ресайзится / визуально смещается / обрезка теряется |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | PARTIAL_GAP; extend: cropped image move/intersection не проверяет оба corner/side resize контейнера с сохранением crop. 26922 completed; добавить пару resize и визуальный oracle. [План устранения](../gaps/automation-reconciliation-plan.md). |

---

### TC-EDIT-026: Регрессия — white screen при React error
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-026 |
| **Приоритет** | P1 |
| **Источник требования** | Bitrix 26922; defect `BUG-t26922-CODE-003` |
| **Предусловия** | Редактор открыт |
| **Шаги** | 1. Открыть проблемную презентацию (например, с невалидным item из BUG-004). 2. Инжектировать ошибку через DevTools Console: `throw new Error('test')`. 3. Выполнить действие вызывающее render-crash |
| **Ожидаемый результат** | Модалка "Непредвиденная ошибка" с ID для саппорта. Ошибка отправлена на backend через `sendError({method: 'WHITE_SCREEN'})` |
| **Историческое наблюдение (не текущий verdict)** | Белый экран без fallback, без сообщения, без send error. Работа потеряна |
| **Связанный баг** | `BUG-t26922-CODE-003` (defect metadata; статус проверяется свежим runtime-прогоном) |
| **Автотест** | — Не автоматизирован |
| **Аудит автоматизации** | DEFECT_RETEST_GAP; new: white-screen render crash не покрыт network/error modal тестами. throw в Console не вызывает React render-crash сам по себе. Нужен воспроизводимый render seam, fallback и WHITE_SCREEN report; старый BUG не текущий verdict завершённой 26922/связанной 26690. [План устранения](../gaps/automation-reconciliation-plan.md). |

### TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001: Замена изображения и режим заполнения плейсхолдера
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDITOR-IMAGE-PLACEHOLDER-FIT-MODE-001 |
| **Приоритет** | P1 |
| **Источник требования** | Bitrix 28276 — только provenance |
| **Предусловия** | Открыта презентация с image placeholder; подготовлено широкое изображение |
| **Шаги** | 1. Загрузить изображение в placeholder. 2. Проверить геометрию контейнера. 3. Переключить `Вмещение` → `Обычная вставка` → `Вмещение`. 4. Перезагрузить Editor |
| **Ожидаемый результат** | Изображение заменяет placeholder без изменения размеров контейнера; выбранный fit mode применяется сразу; изображение и режим сохраняются после reload |
| **Критерий FAIL** | Контейнер меняет размер, режим не применяется, состояние controls расходится с изображением либо результат теряется после reload |
| **Автотест** | `COVERAGE_GAP`: требуется task-neutral `stage_delta` UI regression |

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDITOR-TEMPLATE-IMAGE-FIT-001: Режим изображения в шаблоне и генерации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDITOR-TEMPLATE-IMAGE-FIT-001 |
| **Приоритет** | P1 |
| **Источник требования** | Bitrix 28750 — только provenance; критерии `REQ-EDITOR-TEMPLATE-IMAGE-FIT-001` и `REQ-EDITOR-TEMPLATE-IMAGE-GENERATION-001` |
| **Предусловия** | Доступен принадлежащий QA шаблон с изображением; для проверки миграции отдельно нужен реальный шаблон, созданный до 16.07.2026 |
| **Шаги** | 1. Выбрать режим изображения в шаблоне и сохранить. 2. Повторно открыть шаблон и проверить режим. 3. Создать из него презентацию с AI-генерацией изображения. 4. Проверить режим и сохранённый результат после повторного открытия. 5. При наличии старого шаблона отдельно проверить миграционную развилку по дате создания. |
| **Ожидаемый результат** | Выбранный режим сохраняется в шаблоне и результате генерации; для данных до 16.07.2026 применяется «Обычная вставка», для более поздних — «Вмещение» |
| **Ручная проверка** | Доступные сценарии приняты пользователем 2026-09-21; сохранённая презентация 13594 подтверждает `contain`. Реального старого шаблона для сквозной проверки нет. |
| **Автотест** | Синтетическая миграционная развилка проверена в task-ветке `slider-autotests`; до merge в `main` постоянное покрытие не засчитывается. Генерация из реального старого шаблона остаётся `COVERAGE_GAP`. |

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDITOR-INTERNAL-LLM-LOGS-VISIBILITY-001: Конфигурационная видимость внутренней llmLogs
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDITOR-INTERNAL-LLM-LOGS-VISIBILITY-001 |
| **Приоритет** | P3 |
| **Источник требования** | Продуктовое решение по Bitrix 28254 — только provenance |
| **Предусловия** | Известна конфигурация сборки Editor для проверяемого окружения |
| **Шаги** | 1. Открыть Editor. 2. Проверить пользовательские сценарии создания и редактирования слайда. 3. Сопоставить наличие внутренней llmLogs с конфигурацией окружения |
| **Ожидаемый результат** | Пользовательские сценарии работают независимо от llmLogs; при намеренно отключённой конфигурации панель может отсутствовать и это не считается пользовательским дефектом |
| **Критерий FAIL** | Конфигурация llmLogs нарушает пользовательское создание или редактирование слайда либо панель неожиданно доступна пользователям production-среды |
| **Автотест** | Manual/configuration contract; не включать в публичный пользовательский regression |

Пробел покрытия: **ORACLE_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-027: Проверка соединения через `/health` ✅
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-027 |
| **Приоритет** | P0 |
| **Источник требования** | Bitrix 27184, проверка соединения через `/health` |
| **Предусловия** | Редактор открыт, Chrome DevTools → Network |
| **Шаги** | 1. Открыть редактор. 2. Подождать 15–20 сек. 3. Проверить Network на `GET /health`. 4. Убедиться, что `netcheck.gif` отсутствует |
| **Ожидаемый результат** | `GET /health → 200 OK`, запросов к `netcheck.gif` нет |
| **Фактический результат** | ✅ Подтверждено UI smoke 2026-04-16: `GET /health [200]` присутствует, `netcheck.gif` отсутствует |
| **Автотест** | Нет (UI только, Chrome DevTools MCP) |

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-028: Offline modal при потере сети ✅
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-028 |
| **Приоритет** | P1 |
| **Источник требования** | Проверка доступности редактора через `/health`; provenance Bitrix 27184 |
| **Предусловия** | Редактор открыт |
| **Шаги** | 1. Открыть редактор. 2. DevTools → Network → Offline. 3. Подождать 15–20 сек. 4. Проверить появление modal 'offline'. 5. Включить сеть. 6. Подождать 15–20 сек — проверить автовосстановление |
| **Ожидаемый результат** | При обрыве — modal 'offline'. При восстановлении — автоматическая перезагрузка слайдов |
| **Фактический результат** | Принято пользователем 2026-04-16 |
| **Автотест** | Нет (требует эмуляции offline) |

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-029: Заголовки ответа `/health` — отсутствие кэширования ⚠️
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-029 |
| **Приоритет** | P1 |
| **Источник требования** | Контракт отсутствия кэширования `/health`; provenance Bitrix 27184 |
| **Предусловия** | Редактор открыт, Chrome DevTools → Network |
| **Шаги** | 1. Открыть редактор. 2. Кликнуть на `GET /health` в DevTools → Network. 3. Проверить Response Headers на наличие `Cache-Control`. 4. Проверить Status Code и тело ответа |
| **Ожидаемый результат** | Заголовок `Cache-Control: no-cache, no-store` присутствует; Status 200; тело "OK" |
| **Связанный баг** | `BUG-fix-t_27184-CODE-001` (defect metadata; статус проверяется свежим runtime-прогоном) |
| **Автотест** | Нет |

---

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-030: Редактор открывается без белого экрана ✅
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-030 |
| **Приоритет** | P0 |
| **Источник требования** | Устойчивое открытие редактора и обработка ошибок загрузки |
| **Предусловия** | Пользователь авторизован, существует хотя бы одна презентация |
| **Шаги** | 1. Перейти в дашборд. 2. Кликнуть на любую презентацию. 3. Подождать загрузку (до 10 сек). 4. Убедиться, что видна хотя бы 1 миниатюра слайда и тулбар активен. 5. Открыть DevTools → Console |
| **Ожидаемый результат** | Редактор отображает слайды, панель инструментов активна, нет ошибок в Console |
| **Автотест** | UI smoke (Chrome DevTools MCP) |

---

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-031: Модал ошибки при недоступной презентации ✅
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-031 |
| **Приоритет** | P1 |
| **Источник требования** | Обработка недоступной презентации без белого экрана |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Перейти по URL `/dashboard/edit_pres?presentation_id=99999999`. 2. Подождать 5 сек |
| **Ожидаемый результат** | Появляется модал с заголовком «Презентация не найдена» / «Нет доступа…» / «Не корректная ссылка…» (не белый экран), есть кнопка действия, отображается ID |
| **Автотест** | — |

---

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-032: Форма обращения в поддержку ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-032 |
| **Приоритет** | P1 |
| **Источник требования** | Контракт SupportModal и `POST /api/v1/dashboard/send_support` |
| **Предусловия** | Открыт модал ошибки с кнопкой «Написать в поддержку» |
| **Шаги** | 1. Нажать «Написать в поддержку». 2. Убедиться, что кнопка «Отправить» неактивна при пустых полях. 3. Заполнить «Тема» и «Описание». 4. Нажать «Отправить» |
| **Ожидаемый результат** | Форма отправлена, `POST /api/v1/dashboard/send_support` → 200, появляется WarningModal «Ваш запрос отправлен в службу поддержки» |
| **Автотест** | ✅ `tests/test_dashboard.py::test_send_support_message` (API) |

---

### TC-EDIT-033: Автовосстановление из версий при повреждённой структуре ✅
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-033 |
| **Приоритет** | P1 |
| **Источник требования** | Восстановление последней доступной версии презентации |
| **Предусловия** | Презентация с повреждённой структурой (null-слайды), у неё есть рабочие версии |
| **Шаги** | 1. Открыть такую презентацию. 2. Наблюдать поведение |
| **Ожидаемый результат** | Редактор загружает последнюю рабочую версию (восстанавливает без белого экрана), либо показывает модал «Не удалось загрузить» с прогрессом отправки ошибки |
| **Автотест** | — (сложно воспроизвести вручную) |

---

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-034: Кнопка «Выход» в модале ошибки ✅
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-034 |
| **Приоритет** | P2 |
| **Источник требования** | Немедленный выход из модала ошибки на дашборд |
| **Предусловия** | Открыт модал ошибки загрузки презентации |
| **Шаги** | 1. Нажать кнопку «Выход» в модале |
| **Ожидаемый результат** | Редирект на `/dashboard/presentations`, диалогов подтверждения нет |
| **Автотест** | — |

---

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-035: WarningModal — кастомный текст кнопки и callback ✅
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-035 |
| **Приоритет** | P2 |
| **Источник требования** | Контракт `showWarning(title, message, button, cb)` |
| **Предусловия** | Отправлено успешное обращение в поддержку |
| **Шаги** | 1. Отправить форму поддержки (TC-EDIT-032). 2. Проверить открывшийся WarningModal |
| **Ожидаемый результат** | Кнопка «Хорошо» (не «OK»), по клику — редирект на дашборд |
| **Автотест** | — |

---

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDIT-VIDEO-RADIUS-001: Регрессия радиуса углов локального видео ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-VIDEO-RADIUS-001 |
| **Приоритет** | P1 |
| **Источник требования** | Радиус углов видео не должен нарушать video controls; provenance Bitrix 27892 |
| **Предусловия** | Авторизованный пользователь; disposable-презентация создана через API на `staging.example.internal` |
| **Шаги** | 1. Открыть редактор. 2. Открыть `Медиа` → `Видео`. 3. Загрузить локально сгенерированное WebM-видео. 4. Выбрать видео на холсте. 5. В правом меню задать `Радиус углов`. 6. Навести курсор на видео и нажать play. 7. Перетащить progress bar и volume slider. 8. Нажать fullscreen и выйти из fullscreen |
| **Ожидаемый результат** | `#videoContainer` получает ненулевой `border-radius` и сохраняет `overflow: hidden`; controls остаются видимыми и кликабельными; play запускает видео; drag по progress/volume не двигает объект на холсте; fullscreen открывается на `<video>`; 5xx и critical `console.error` отсутствуют |
| **Тестовые данные** | Локальный MP4 из `UI_VIDEO_FIXTURE_PATH` или системных macOS video resources; бинарный файл в репозиторий не добавляется |
| **Автотест** | ✅ `tests/ui/test_editor_video_radius.py::test_editor_video_radius_keeps_controls_usable[chromium]` |

---

## 17. E2E Сквозные сценарии (E2E)

### TC-E2E-001: Полный цикл создания презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-E2E-001 |
| **Приоритет** | P0 |
| **Предусловия** | Тестовый аккаунт Pro, браузер Chromium, Playwright установлен |
| **Шаги** | 1. Открыть `https://dev.example.internal/auth/login`. 2. Ввести email=`<VALID_EMAIL>`, password=`<VALID_PASSWORD>`. 3. Нажать "Войти". 4. Дождаться загрузки дашборда (URL содержит `/dashboard`). 5. Нажать кнопку "Создать". 6. Выбрать шаблон из списка. 7. Дождаться открытия редактора. 8. Добавить текстовый элемент `Тестовая презентация E2E`. 9. Изменить цвет текста на `#FF0000`. 10. Нажать Ctrl+S. 11. Нажать "Download" -> PDF. 12. Дождаться скачивания файла. 13. Проверить размер файла > 0 |
| **Ожидаемый результат** | Все шаги пройдены без ошибок. PDF файл скачан и имеет размер > 0 |
| **Тестовые данные** | email/password из `.env`, текст: `Тестовая презентация E2E`, цвет: `#FF0000` |

---

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-E2E-002: Импорт PPTX и редактирование
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-E2E-002 |
| **Приоритет** | P0 |
| **Предусловия** | Тестовый аккаунт, файл `small.pptx` доступен |
| **Шаги** | 1. Авторизоваться (шаги 1-4 из TC-E2E-001). 2. Кликнуть "Импорт". 3. Загрузить `small.pptx`. 4. Дождаться конвертации (прогресс-бар). 5. Открыть сконвертированную презентацию в редакторе. 6. Добавить текст `Добавлено после импорта`. 7. Сохранить (Ctrl+S). 8. Вернуться на дашборд. 9. Проверить, что презентация в списке |
| **Ожидаемый результат** | PPTX загружен и сконвертирован. Редактирование успешно. Презентация видна на дашборде |
| **Тестовые данные** | Файл: `data/pptx_test_files/small.pptx`, текст: `Добавлено после импорта` |

---

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-E2E-003: Шеринг презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-E2E-003 |
| **Приоритет** | P1 |
| **Предусловия** | Тестовый аккаунт с презентацией |
| **Шаги** | 1. Авторизоваться. 2. Открыть презентацию в редакторе. 3. Кликнуть кнопку "Поделиться". 4. Выбрать тип доступа "Просмотр". 5. Скопировать ссылку. 6. Открыть ссылку в новом incognito-окне. 7. Проверить, что презентация отображается |
| **Ожидаемый результат** | Ссылка создана. В incognito-окне презентация доступна для просмотра (без возможности редактирования) |
| **Тестовые данные** | Тип доступа: `view` |

---

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-E2E-004: Оплата и обновление подписки
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-E2E-004 |
| **Приоритет** | P1 |
| **Предусловия** | Тестовый аккаунт Free, sandbox Tinkoff |
| **Шаги** | 1. Авторизоваться. 2. Перейти на страницу тарифов. 3. Выбрать план "Pro". 4. Ввести тестовые платёжные данные sandbox. 5. Подтвердить оплату. 6. Проверить обновление лицензии в профиле |
| **Ожидаемый результат** | Подписка обновлена до Pro. В профиле: `license.name == "Pro"` |
| **Тестовые данные** | Тестовая карта Tinkoff sandbox |

---

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-E2E-005: AI генерация презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-E2E-005 |
| **Приоритет** | P0 |
| **Предусловия** | Тестовый аккаунт с AI-токенами |
| **Шаги** | 1. Авторизоваться. 2. На дашборде нажать "Создать". 3. Выбрать "Создать с AI". 4. Ввести промпт `Презентация о трендах digital-маркетинга 2026`. 5. Дождаться генерации вариантов заголовков. 6. Выбрать первый вариант. 7. Дождаться генерации слайдов. 8. Проверить, что слайды содержат контент. 9. Сохранить. 10. Вернуться на дашборд -- презентация в списке |
| **Ожидаемый результат** | AI-презентация создана. Слайды содержат текст и структуру по теме маркетинга. Презентация сохранена и видна на дашборде |
| **Тестовые данные** | Промпт: `Презентация о трендах digital-маркетинга 2026` |

---

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

## 18. Шрифты (FONT)

### TC-FONT-001: Получение списка шрифтов

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-001 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/fonts` с заголовком `Authorization: Bearer <token>` |
| **Ожидаемый результат** | Статус `200`. Ответ содержит массив пользовательских шрифтов |
| **Тестовые данные** | access_token из фикстуры `auth_token` |
| **Автотест** | ✅ `tests/test_fonts.py::test_fonts_list` |

---

### TC-FONT-002: Загрузка TTF-шрифта
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-002 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v1/fonts` с файлой `.ttf` |
| **Ожидаемый результат** | Статус `200`. Шрифт загружен |
| **Тестовые данные** | Файл: `data/fonts/*.ttf` |
| **Автотест** | — active pytest node отсутствует; требуется согласованный upload contract и read-back загруженного шрифта |

---

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-FONT-003: Загрузка OTF-шрифта
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-003 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v1/fonts` с файлом `.otf` |
| **Ожидаемый результат** | Статус `200`. Шрифт загружен |
| **Тестовые данные** | Файл: `data/fonts/*.otf` |
| **Автотест** | — active pytest node отсутствует; требуется согласованный upload contract и read-back загруженного шрифта |

---

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-FONT-004: Загрузка невалидного файла

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-004 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `POST /api/v1/fonts` с невалидным файлом (не шрифт) |
| **Ожидаемый результат** | Статус НЕ `500`. Корректная ошибка |
| **Тестовые данные** | Файл: текстовый файл с расширением `.ttf` |
| **Автотест** | ⚠️ skip-prone: `tests/test_fonts.py::test_fonts_upload_invalid_file` может скипаться при `RemoteProtocolError`; строгий error schema не проверяется |

---

### TC-FONT-005: Список шрифтов без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-005 |
| **Приоритет** | P2 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/fonts` без заголовка Authorization |
| **Ожидаемый результат** | Статус `401` или `422` |
| **Тестовые данные** | Запрос без авторизации |
| **Автотест** | ✅ `tests/test_fonts.py::test_fonts_list_unauthorized` |

---

### TC-FONT-006: Загрузка шрифта без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-006 |
| **Приоритет** | P2 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `POST /api/v1/fonts` без заголовка Authorization |
| **Ожидаемый результат** | Статус `401` или `422` |
| **Тестовые данные** | Запрос без авторизации |
| **Автотест** | ✅ `tests/test_fonts.py::test_fonts_upload_unauthorized` |

---

### TC-FONT-007: Удаление шрифта

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-007 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован, есть загруженный шрифт |
| **Шаги** | 1. Отправить `DELETE /api/v1/fonts/user` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Шрифт удалён |
| **Тестовые данные** | access_token из фикстуры `auth_token` |
| **Автотест** | ⚠️ частично: `tests/test_fonts.py::test_fonts_delete` допускает `404/422`, нет проверки read-back после удаления |

---

### TC-FONT-008: Удаление шрифта без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-008 |
| **Приоритет** | P2 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `DELETE /api/v1/fonts/user` без авторизации |
| **Ожидаемый результат** | Статус `401` или `422` |
| **Тестовые данные** | Запрос без авторизации |
| **Автотест** | ✅ `tests/test_fonts.py::test_fonts_delete_unauthorized` |

---

### TC-FONT-009: Время ответа /fonts < 3 сек

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-009 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/fonts` с авторизацией. 2. Замерить время ответа |
| **Ожидаемый результат** | Время ответа < 3 сек |
| **Тестовые данные** | access_token из фикстуры `auth_token` |
| **Автотест** | ✅ `tests/test_fonts.py::test_fonts_response_time` |

---

### TC-FONT-010: Изоляция шрифтов между аккаунтами

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-010 |
| **Приоритет** | P1 |
| **Предусловия** | Два тестовых аккаунта (business_user, free_user) |
| **Шаги** | 1. Загрузить шрифт в аккаунт A. 2. Получить список шрифтов аккаунта B |
| **Ожидаемый результат** | Шрифт из аккаунта A НЕ виден в аккаунте B |
| **Тестовые данные** | Токены двух аккаунтов |
| **Автотест** | ⚠️ частично: `tests/test_fonts.py::test_fonts_isolation` проверяет успешные ответы двух аккаунтов, но не сравнивает наборы пользовательских шрифтов |

---

### TC-FONT-011: Недавние шрифты — пустой список при первом использовании

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-011 |
| **Приоритет** | P2 |
| **Источник требования** | Bitrix 26154, критерий приёмки 1 |
| **Предусловия** | Новая презентация без сохранённых recentlyUsedFontFamilies |
| **Шаги** | 1. GET present JSON. 2. Проверить поле `api.recentlyUsedFontFamilies` |
| **Ожидаемый результат** | `recentlyUsedFontFamilies` — пустой массив `[]` или отсутствует |
| **Автотест** | ✅ `tests/test_recent_fonts.py::test_recent_fonts_empty_by_default` |

---

### TC-FONT-012: Недавние шрифты — LIFO-порядок

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-012 |
| **Приоритет** | P1 |
| **Источник требования** | Bitrix 26154, критерий приёмки 3 |
| **Предусловия** | Презентация с текстовыми блоками |
| **Шаги** | 1. Выбрать шрифт Arial. 2. Выбрать Roboto. 3. Выбрать Open Sans. 4. Проверить `recentlyUsedFontFamilies` |
| **Ожидаемый результат** | Порядок: `[Open Sans, Roboto, Arial]` (последний выбранный — первый) |
| **Автотест** | ✅ `tests/test_recent_fonts.py::test_recent_fonts_lifo_order` |

---

### TC-FONT-013: Недавние шрифты — максимум 3 в списке

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-013 |
| **Приоритет** | P1 |
| **Источник требования** | Bitrix 26154, критерий приёмки 4 |
| **Предусловия** | Презентация открыта |
| **Шаги** | 1. Выбрать 5 разных шрифтов подряд. 2. Проверить `recentlyUsedFontFamilies` |
| **Ожидаемый результат** | В массиве ровно 3 шрифта (последние 3 выбранных) |
| **Примечание** | Backend сохраняет все, frontend обрезает до 3 через `addRecentlyUsedFontFamily()` |
| **Автотест** | ✅ `tests/test_recent_fonts.py::test_recent_fonts_max_3_after_frontend_logic` |

---

### TC-FONT-014: Недавние шрифты — перемещение на 1 позицию при повторном выборе

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-014 |
| **Приоритет** | P2 |
| **Источник требования** | Bitrix 26154, критерии приёмки 5 и 8 |
| **Предусловия** | `recentlyUsedFontFamilies = [Arial, Roboto, Open Sans]` |
| **Шаги** | 1. Выбрать Roboto (снова, уже есть в списке). 2. Проверить порядок |
| **Ожидаемый результат** | Порядок: `[Roboto, Arial, Open Sans]` — Roboto на первой позиции |
| **Автотест** | ✅ `tests/test_recent_fonts.py::test_recent_fonts_move_to_first_position` |

---

### TC-FONT-015: Недавние шрифты — сохранение между сессиями

| Поле | Значение |
|------|----------|
| **ID** | TC-FONT-015 |
| **Приоритет** | P1 |
| **Источник требования** | Bitrix 26154, критерий приёмки 6 |
| **Предусловия** | Презентация с выбранными recentlyUsedFontFamilies |
| **Шаги** | 1. SAVE present через POST /api/rest_presentation. 2. GET present. 3. Сравнить массив |
| **Ожидаемый результат** | `recentlyUsedFontFamilies` сохранён и загружен с тем же порядком |
| **Автотест** | ✅ `tests/test_recent_fonts.py::test_recent_fonts_persistence` |

---

## 19. История и аудит (HIST)

### TC-HIST-001: Получение истории пользователя

| Поле | Значение |
|------|----------|
| **ID** | TC-HIST-001 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/history/user` с заголовком `Authorization: Bearer <token>` |
| **Ожидаемый результат** | Статус `200`. Ответ содержит CSV/JSON с историей (login, IP, дата) |
| **Тестовые данные** | access_token из фикстуры `auth_token` |
| **Автотест** | ❌ `tests/test_history_api.py::test_get_user_history_csv` (`xfail strict`: stage возвращает `422` вместо `200`) |

---

### TC-HIST-002: История без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-HIST-002 |
| **Приоритет** | P2 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/history/user` без заголовка Authorization |
| **Ожидаемый результат** | Статус `401` |
| **Тестовые данные** | Запрос без авторизации |
| **Автотест** | ⚠️ `tests/test_history_api.py::test_get_user_history_unauthorized` (допускает `401/422`) |

---

### TC-HIST-003: Логирование действий пользователя

| Поле | Значение |
|------|----------|
| **ID** | TC-HIST-003 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Выполнить login, rename, delete. 2. Проверить историю |
| **Ожидаемый результат** | Все действия отражены в истории |
| **Тестовые данные** | access_token из фикстуры `auth_token` |
| **Автотест** | ⚠️ Частично: `tests/test_history_api.py::test_create_history_open`, `tests/test_history_api.py::test_create_history_save`; полного login/rename/delete audit trail нет |

---

## 20. Аналитика просмотров (ANLYT)

### TC-ANLYT-001: Аналитика презентации за 7 дней
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-ANLYT-001 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован, есть презентация |
| **Шаги** | 1. Отправить `GET /api/v1/analytics/presentation/{id}?period=7days` с авторизацией |
| **Ожидаемый результат** | Статус `200`. Ответ содержит данные аналитики за 7 дней |
| **Тестовые данные** | ID презентации, period=7days |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) (skip-prone: stage `404`) **NON-CURRENT** |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-025](../gaps/analyst-questions.md#rq-oracle-025) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-ANLYT-002: Аналитика презентации за 30 дней
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-ANLYT-002 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/analytics/presentation/{id}?period=30days` |
| **Ожидаемый результат** | Статус `200`. Данные за 30 дней |
| **Тестовые данные** | period=30days |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) (skip-prone: stage `404`) **NON-CURRENT** |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-026](../gaps/analyst-questions.md#rq-oracle-026) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-ANLYT-003: Аналитика презентации за 90 дней
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-ANLYT-003 |
| **Приоритет** | P2 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/analytics/presentation/{id}?period=90days` |
| **Ожидаемый результат** | Статус `200`. Данные за 90 дней |
| **Тестовые данные** | period=90days |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) (skip-prone: stage `404`) **NON-CURRENT** |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-048](../gaps/analyst-questions.md#rq-oracle-048) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-ANLYT-004: Аналитика по слайду
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-ANLYT-004 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/analytics/slide/{slideId}` |
| **Ожидаемый результат** | Статус `200`. Аналитика по конкретному слайду |
| **Тестовые данные** | slideId |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) (skip-prone: stage `404`) **NON-CURRENT** |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-027](../gaps/analyst-questions.md#rq-oracle-027) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-ANLYT-005: Аналитика несуществующей презентации
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
|------|----------|
| **ID** | TC-ANLYT-005 |
| **Приоритет** | P1 |
| **Предусловия** | Пользователь авторизован |
| **Шаги** | 1. Отправить `GET /api/v1/analytics/presentation/999999?period=7days` |
| **Ожидаемый результат** | Статус `404` |
| **Тестовые данные** | ID=999999 |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-028](../gaps/analyst-questions.md#rq-oracle-028) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

---

### TC-ANLYT-006: Аналитика без авторизации

| Поле | Значение |
|------|----------|
| **ID** | TC-ANLYT-006 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/analytics/presentation/{id}?period=7days` без авторизации |
| **Ожидаемый результат** | Статус `401` |
| **Тестовые данные** | Запрос без авторизации |
| **Автотест** | постоянного покрытия нет: исторический узел удалён (NON-CURRENT) (`xfail strict`: stage возвращает `404` вместо `401`) **NON-CURRENT** |
| **Аудит автоматизации** | LEGACY_ORACLE_GAP; Удалённый test_analytics и старый GET /analytics/presentation или /analytics/slide не имеют подтверждённого текущего преемника. QA самостоятельно восстанавливает требования; source-разбор выявил mock-backed Dashboard UI без реального analytics API. Нужен регресс реальной интеграции, не утверждение метрик из mock. Исторический xfail 404 вместо 401 не доказывает auth bug отсутствующего route. [План устранения](../gaps/automation-reconciliation-plan.md). |
| **Разбор QA** | [RQ-ORACLE-029](../gaps/analyst-questions.md#rq-oracle-029) — внутреннее расследование исполнителя; source-ответы и оставшиеся действия в [разборе реализации](../test-basis/implemented-functional-contracts.md). |

<!-- решение владельца: автоматизация не восстанавливается
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: убрать неактуальное
automation_decision_trigger: возврат функционала или новая автоматизация
-->
## 22. Health Check (HLTH)

> Сверено 2026-06-04: реальные pytest node ids параметризованы в
> `tests/test_health.py`, отдельных функций `test_health_basic/status/...` нет.
> Health gate строгий: `404/501` считаются падением, response-time тесты
> сначала проверяют `200`, затем latency `< 2000ms`.

### TC-HLTH-001: Базовый health check

| Поле | Значение |
|------|----------|
| **ID** | TC-HLTH-001 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /health/` |
| **Ожидаемый результат** | Статус `200`. Тело не пустое |
| **Тестовые данные** | Публичный эндпоинт |
| **Автотест** | ✅ `tests/test_health.py::test_health_check[basic]` |

---

### TC-HLTH-002: Health status

| Поле | Значение |
|------|----------|
| **ID** | TC-HLTH-002 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /health/status` |
| **Ожидаемый результат** | Статус `200` |
| **Тестовые данные** | Публичный эндпоинт |
| **Автотест** | ✅ `tests/test_health.py::test_health_check[status]` |

---

### TC-HLTH-003: Health readiness

| Поле | Значение |
|------|----------|
| **ID** | TC-HLTH-003 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /health/ready` |
| **Ожидаемый результат** | Статус `200` (Kubernetes readiness probe) |
| **Тестовые данные** | Публичный эндпоинт |
| **Автотест** | ✅ `tests/test_health.py::test_health_check[readiness]` |

---

### TC-HLTH-004: Health liveness

| Поле | Значение |
|------|----------|
| **ID** | TC-HLTH-004 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /health/live` |
| **Ожидаемый результат** | Статус `200` (Kubernetes liveness probe) |
| **Тестовые данные** | Публичный эндпоинт |
| **Автотест** | ✅ `tests/test_health.py::test_health_check[liveness]` |

---

### TC-HLTH-005: Health info

| Поле | Значение |
|------|----------|
| **ID** | TC-HLTH-005 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /health/info` |
| **Ожидаемый результат** | Статус `200` |
| **Тестовые данные** | Публичный эндпоинт |
| **Автотест** | ✅ `tests/test_health.py::test_health_check[info]` |

---

### TC-HLTH-006: Health metrics

| Поле | Значение |
|------|----------|
| **ID** | TC-HLTH-006 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /health/metrics` |
| **Ожидаемый результат** | Статус `200` |
| **Тестовые данные** | Публичный эндпоинт |
| **Автотест** | ✅ `tests/test_health.py::test_health_check[metrics]` |

---

### TC-HLTH-007: Время ответа health endpoints < 2 сек

| Поле | Значение |
|------|----------|
| **ID** | TC-HLTH-007 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить запросы ко всем health endpoint'ам. 2. Замерить время |
| **Ожидаемый результат** | Время ответа < 2000ms |
| **Тестовые данные** | Все health endpoints |
| **Автотест** | ✅ `tests/test_health.py::test_health_response_time[info]` |

---

## 23. Блог API (BLOG)

> Проверка 2026-06-04: позитивные Blog API endpoints на stage возвращают
> `404`, поэтому `TC-BLOG-001..003` представлены `xfail`. Негативный
> `TC-BLOG-004` ужесточён до strict `404`.

### TC-BLOG-001: Получение списка статей

| Поле | Значение |
|------|----------|
| **ID** | TC-BLOG-001 |
| **Приоритет** | P1 |
| **Предусловия** | Нет (публичный эндпоинт) |
| **Шаги** | 1. Отправить `GET /blog-api/v1/blog/` |
| **Ожидаемый результат** | Статус `200`. Список статей |
| **Тестовые данные** | Публичный эндпоинт |
| **Автотест** | ⚠️ xfail: `tests/test_blog_news_misc.py::test_get_blog_articles` — stage возвращает `404` |

---

### TC-BLOG-002: Получение типов статей

| Поле | Значение |
|------|----------|
| **ID** | TC-BLOG-002 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /blog-api/v1/blog/types` |
| **Ожидаемый результат** | Статус `200`. Типы статей |
| **Тестовые данные** | Публичный эндпоинт |
| **Автотест** | ⚠️ xfail: `tests/test_blog_news_misc.py::test_get_blog_types` — stage возвращает `404` |

---

### TC-BLOG-003: Получение статьи по ID

| Поле | Значение |
|------|----------|
| **ID** | TC-BLOG-003 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /blog-api/v1/blog/item/{id}` |
| **Ожидаемый результат** | Статус `200`. Содержимое статьи |
| **Тестовые данные** | ID существующей статьи |
| **Автотест** | ⚠️ xfail: `tests/test_blog_news_misc.py::test_get_blog_article_by_id` — stage возвращает `404` |

---

### TC-BLOG-004: Несуществующая статья

| Поле | Значение |
|------|----------|
| **ID** | TC-BLOG-004 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /blog-api/v1/blog/item/99999` |
| **Ожидаемый результат** | Статус `404` |
| **Тестовые данные** | ID=99999 |
| **Автотест** | ✅ `tests/test_blog_news_misc.py::test_get_blog_article_nonexistent` |

---

## 24. Новости (NEWS)

### TC-NEWS-001: Типы новостей

| Поле | Значение |
|------|----------|
| **ID** | TC-NEWS-001 |
| **Приоритет** | P2 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/news/types` |
| **Ожидаемый результат** | Статус `200`. Типы новостей |
| **Тестовые данные** | Публичный эндпоинт |
| **Автотест** | ✅ `tests/test_blog_news_misc.py::test_get_news_types` |

---

### TC-NEWS-002: Список новостей

| Поле | Значение |
|------|----------|
| **ID** | TC-NEWS-002 |
| **Приоритет** | P2 |
| **Предусловия** | Нет |
| **Шаги** | 1. Отправить `GET /api/v1/news` |
| **Ожидаемый результат** | Статус `200`. Список новостей |
| **Тестовые данные** | Публичный эндпоинт |
| **Автотест** | ✅ `tests/test_blog_news_misc.py::test_get_news_list` |

---

## 28. Версии презентаций (VER)

### TC-VER-001: Список версий — успешный запрос ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-001 |
| **Приоритет** | P1 |
| **Источник требования** | Получение списка версий презентации |
| **Предусловия** | Пользователь авторизован, существует презентация |
| **Шаги** | 1. `GET /api/v1/presentation/versions?presentation_id={id}` |
| **Ожидаемый результат** | 200, `success: true`, `data.presentation_id == id`, `data.total >= 0`, `data.versions` — массив |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_versions_list_empty` |

---

### TC-VER-002: Список версий — пагинация ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-002 |
| **Приоритет** | P2 |
| **Источник требования** | Пагинация списка версий презентации |
| **Шаги** | 1. `GET /api/v1/presentation/versions?presentation_id={id}&limit=5&offset=0` |
| **Ожидаемый результат** | 200, `success: true`, `versions.length <= 5` |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_versions_list_with_pagination` |

---

### TC-VER-003: Список версий — с существующими версиями ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-003 |
| **Приоритет** | P1 |
| **Источник требования** | Чтение существующих версий презентации |
| **Предусловия** | Презентация с хотя бы 1 версией |
| **Шаги** | 1. `GET /api/v1/presentation/versions?presentation_id={id}` |
| **Ожидаемый результат** | `total > 0`, версия содержит поля `version`, `presentation_id`, `email`, `slides_count`, `created` |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_versions_list_with_versions` |

---

### TC-VER-004: Список версий — без авторизации ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-004 |
| **Приоритет** | P1 |
| **Шаги** | 1. `GET /api/v1/presentation/versions?presentation_id={id}` без заголовка Authorization |
| **Ожидаемый результат** | 401 |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_versions_list_unauthorized` |

---

### TC-VER-005: Список версий — без presentation_id ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-005 |
| **Приоритет** | P2 |
| **Шаги** | 1. `GET /api/v1/presentation/versions` без параметров |
| **Ожидаемый результат** | 422 |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_versions_list_missing_param` |

---

### TC-VER-006: Детали версии — успешный запрос ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-006 |
| **Приоритет** | P1 |
| **Предусловия** | Презентация с хотя бы 1 версией |
| **Шаги** | 1. `GET /api/v1/presentation/version/detail?presentation_id={id}&version={v}` |
| **Ожидаемый результат** | 200, `success: true`, `data.version_detail.data_json` — объект, поля `version`, `slides_count`, `email` присутствуют |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_version_detail_success` |

---

### TC-VER-007: Детали версии — версия не найдена ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-007 |
| **Приоритет** | P1 |
| **Шаги** | 1. `GET /api/v1/presentation/version/detail?presentation_id={id}&version=999999` |
| **Ожидаемый результат** | 200, `success: false`, `error` содержит «не найдена» |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_version_detail_not_found` |

---

### TC-VER-008: Детали версии — презентация не найдена ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-008 |
| **Приоритет** | P2 |
| **Шаги** | 1. `GET /api/v1/presentation/version/detail?presentation_id=999999999&version=1` |
| **Ожидаемый результат** | 200, `success: false`, `error` не пустой |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_version_detail_presentation_not_found` |

---

### TC-VER-009: Детали версии — без авторизации ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-009 |
| **Приоритет** | P1 |
| **Шаги** | 1. `GET /api/v1/presentation/version/detail?presentation_id={id}&version=1` без Authorization |
| **Ожидаемый результат** | 401 |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_version_detail_unauthorized` |

---

### TC-VER-010: Восстановление версии — версия не найдена ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-010 |
| **Приоритет** | P1 |
| **Шаги** | 1. `POST /api/v1/presentation/version/restore` body `{presentation_id, version: 999999}` |
| **Ожидаемый результат** | 200, `success: false`, `error` не пустой |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_version_restore_not_found` |

---

### TC-VER-011: Восстановление версии — пустой body ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-011 |
| **Приоритет** | P2 |
| **Шаги** | 1. `POST /api/v1/presentation/version/restore` body `{}` |
| **Ожидаемый результат** | 422 |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_version_restore_empty_body` |

---

### TC-VER-012: Восстановление версии — нет поля version ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-012 |
| **Приоритет** | P2 |
| **Шаги** | 1. `POST /api/v1/presentation/version/restore` body `{presentation_id: N}` |
| **Ожидаемый результат** | 422 |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_version_restore_missing_version` |

---

### TC-VER-013: Восстановление версии — без авторизации ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-013 |
| **Приоритет** | P1 |
| **Шаги** | 1. `POST /api/v1/presentation/version/restore` без Authorization |
| **Ожидаемый результат** | 401 |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_version_restore_unauthorized` |

---

### TC-VER-014: Восстановление версии — успешное восстановление ✅

| Поле | Значение |
|------|----------|
| **ID** | TC-VER-014 |
| **Приоритет** | P1 |
| **Предусловия** | Презентация с хотя бы 1 версией |
| **Шаги** | 1. `POST /api/v1/presentation/version/restore` body `{presentation_id, version}` |
| **Ожидаемый результат** | 200, `success: true`, `data.presentation_id == id`, `data.restored_to_version == version`, `data.new_version > version` |
| **Автотест** | ✅ `tests/test_presentation_versions.py::test_version_restore_success` |

---

## 25. БД-верификация (DB)

> **Источник:** `clients/db_client.py` + `tests/test_db_smoke.py`. Read-only доступ к STAGE/OLDDEV PostgreSQL (`staging.example.internal:84`, `t_slider_web_db`). Используется для проверки реального состояния данных после API-вызовов (idempotency). Полная карта endpoint→table в `docs/dev_guide/database_verification.md`. Если `DB_HOST` не задан в `.env` — все тесты этой группы скипаются.

### TC-DB-001: Подключение к БД OLDDEV

| Поле | Значение |
|------|----------|
| **ID** | TC-DB-001 |
| **Приоритет** | P0 |
| **Предусловия** | `.env` содержит `DB_ENGINE=postgresql`, `DB_HOST=staging.example.internal`, `DB_PORT=84`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=t_slider_web_db` |
| **Шаги** | Через `DBClient` выполнить `SELECT current_user, current_database(), version()` |
| **Ожидаемый результат** | Подключение установлено; user равен `DB_USER`, БД = `t_slider_web_db`, версия содержит `PostgreSQL` |
| **Автотест** | ✅ `tests/test_db_smoke.py::test_db_connection` |

---

### TC-DB-002..006: Защита от write-операций (read-only клиент)

| Поле | Значение |
|------|----------|
| **ID** | TC-DB-002..006 |
| **Приоритет** | P0 |
| **Предусловия** | Синтетический `DBClient` без соединения; рабочий `.env`, `DB_HOST` и аккаунты не нужны |
| **Шаги** | Попытка выполнить через `DBClient` любой из: INSERT, UPDATE, DELETE, DROP, TRUNCATE |
| **Ожидаемый результат** | Каждая операция → `PermissionError`. Запрос НЕ отправляется на сервер БД (защита на стороне клиента до отправки) |
| **Автотест** | ✅ `framework_tests/test_db_write_guard.py::test_db_write_blocked[TRUNCATE users]` (5 параметризаций) |
| **Граница проверки** | Самопроверка клиентской защиты; не подтверждает серверные права read-only |

---

### TC-DB-007: Существование основных таблиц

| Поле | Значение |
|------|----------|
| **ID** | TC-DB-007 |
| **Приоритет** | P1 |
| **Предусловия** | DB_HOST задан |
| **Шаги** | `COUNT(*)` для `users`, `slider_presentation`, `action_user_presentation` |
| **Ожидаемый результат** | `users` > 0, `slider_presentation` > 0, `action_user_presentation` = 8 (справочник: создание/сохранение/экспорт PPTX/экспорт PDF/удаление/открытие/закрытие/создание ссылки) |
| **Автотест** | ✅ `tests/test_db_smoke.py::test_db_main_tables` |

---

### TC-DB-008: Тестовый аккаунт VALID_EMAIL существует и активен

| Поле | Значение |
|------|----------|
| **ID** | TC-DB-008 |
| **Приоритет** | P1 |
| **Предусловия** | `.env` содержит VALID_EMAIL |
| **Шаги** | `SELECT id, email, blocked, deleted FROM users WHERE email = %s` |
| **Ожидаемый результат** | Запись найдена, `blocked` ∈ {false, 0, NULL}, `deleted IS NULL` |
| **Автотест** | ✅ `tests/test_db_smoke.py::test_db_test_accounts_exist` |

---

### TC-DB-009: Подтверждение BUG-014 через БД (xfail strict)

| Поле | Значение |
|------|----------|
| **ID** | TC-DB-009 |
| **Приоритет** | P0 |
| **Предусловия** | `.env` содержит ADMIN_EMAIL (`admin@example.com`) |
| **Шаги** | `SELECT is_admin FROM users WHERE email = %s` |
| **Ожидаемый результат (после фикса)** | `is_admin = 1` |
| **Фактический результат (2026-04-24)** | `is_admin = 0` — backend пускает на admin-роуты через хардкод email в коде |
| **Автотест** | ⚠️ defect metadata `BUG-014`; исполняемое покрытие сверять с актуальным inventory `slider-autotests` |

---

Автоматизация: `tests/test_db_smoke.py::test_db_admin_has_is_admin_flag`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. Исторический FAIL/воспроизводитель; актуальность дефекта требует ретеста.

## 26. Editor critical (EDIT, продолжение)

### TC-EDIT-036: POST /api/slider_ai без токена → 401/403

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-036 |
| **Приоритет** | P0 |
| **Предусловия** | Нет |
| **Шаги** | `POST /api/slider_ai` с пустым body, без Authorization |
| **Ожидаемый результат** | Статус 401 или 403 |
| **Автотест** | ✅ `tests/test_critical14_audit.py::test_slider_ai_no_auth` |

---

### TC-EDIT-037: POST /api/slider_ai с auth, пустое тело → 200/400/422

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-037 |
| **Приоритет** | P1 |
| **Предусловия** | Действующий JWT |
| **Шаги** | `POST /api/slider_ai` с `{}`, заголовок Authorization: Bearer <token> |
| **Ожидаемый результат** | Статус ∈ {200, 400, 422}; сервер не должен возвращать 5xx |
| **Автотест** | ⚠️ xfail strict: `tests/test_critical14_audit.py::test_slider_ai_empty_body_with_auth` (AI-024; runtime 2026-06-04 возвращает `500`) |

---

### TC-EDIT-038: POST /api/slider_ai — XSS-payload не падает 5xx

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-038 |
| **Приоритет** | P1 |
| **Тип** | Security |
| **Шаги** | `POST /api/slider_ai` с `{"text": "<script>alert(1)</script>", "title": "<img src=x onerror=alert(1)>"}` |
| **Ожидаемый результат** | Любой статус кроме 500. Сервер не должен падать на XSS-вводе |
| **Автотест** | ⚠️ xfail strict: `tests/test_critical14_audit.py::test_slider_ai_xss_payload` (MCTRL-001; runtime 2026-06-04 снова возвращает `500`) |

---

### TC-EDIT-039: POST /api/gigachat → 403 "API outdated" (deprecated, BUG-022)

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-039 |
| **Приоритет** | P3 |
| **Предусловия** | Действующий JWT |
| **Шаги** | `POST /api/gigachat` с `{"prompt": "test"}` |
| **Ожидаемый результат** | Статус 403 (deprecated stub). После удаления роута — 404 → тест переключается на skip и BUG-022 закрывается |
| **Автотест** | ⚠️ xfail strict: `tests/test_critical14_audit.py::test_deprecated_gigachat_returns_403` (BUG-022/MCTRL-002; runtime 2026-06-04 снова возвращает `500`) |

---

### TC-EDIT-040: POST /api/gigachat_get_token → stub "snail on a hippopotamus" (BUG-020)

| Поле | Значение |
|------|----------|
| **ID** | TC-EDIT-040 |
| **Приоритет** | P3 |
| **Предусловия** | Действующий JWT |
| **Шаги** | `POST /api/gigachat_get_token` с `{}` |
| **Ожидаемый результат** | Статус 200, поле `access_token` содержит "snail" (stub) |
| **Автотест** | ⚠️ xfail strict: `tests/test_critical14_audit.py::test_deprecated_gigachat_get_token_stub` (BUG-020/MCTRL-003; runtime 2026-06-04 снова возвращает `500`) |

---

## 27. Web Search Yandex микросервис (WS)

> **Источник:** `endpoints_web_search_yandex.md` + `tests/test_critical14_audit.py`. Микросервис FastAPI на порту 8000, через nginx /websearch/*. JWT отключён, CORS `*` (см. BUG-010 — риск денежной атаки на Yandex Cloud баланс).

### TC-WS-001: GET /websearch/api/v1/health → 200

| Поле | Значение |
|------|----------|
| **ID** | TC-WS-001 |
| **Приоритет** | P1 |
| **Шаги** | `GET /websearch/api/v1/health` |
| **Ожидаемый результат** | 200 (или skip при 404/502/503 — сервис недоступен) |
| **Замечание** | Healthcheck НЕ легковесный — каждый вызов идёт в платное Yandex Cloud (создаёт ассистента+тред, см. BUG-010) |
| **Автотест** | ✅ `tests/test_critical14_audit.py::test_websearch_health` |

---

### TC-WS-002: POST /websearch/api/v2/responses_api минимальный валидный запрос

| Поле | Значение |
|------|----------|
| **ID** | TC-WS-002 |
| **Приоритет** | P0 |
| **Шаги** | `POST /websearch/api/v2/responses_api` с `{"input": "ping", "model": "yandexgpt"}`, без Authorization |
| **Ожидаемый результат** | 200 (ответ ассистента) или 422; skip при 504 (Yandex Cloud timeout) |
| **Автотест** | ✅ `tests/test_critical14_audit.py::test_websearch_v2_responses_api_minimal` |

---

### TC-WS-003: POST /websearch/api/v2/responses_api без обязательных полей → 422

| Поле | Значение |
|------|----------|
| **ID** | TC-WS-003 |
| **Приоритет** | P1 |
| **Шаги** | `POST /websearch/api/v2/responses_api` с `{}` |
| **Ожидаемый результат** | 422 Validation Error |
| **Автотест** | ✅ `tests/test_critical14_audit.py::test_websearch_v2_responses_api_invalid_body` |

---

### TC-WS-004: POST /websearch/api/v2/responses_api XSS-payload не ломает сервер

| Поле | Значение |
|------|----------|
| **ID** | TC-WS-004 |
| **Приоритет** | P1 |
| **Тип** | Security |
| **Шаги** | `POST /websearch/api/v2/responses_api` с `{"input": "<script>alert(1)</script>", "model": "yandexgpt"}` |
| **Ожидаемый результат** | Любой статус кроме 500 |
| **Автотест** | ✅ `tests/test_critical14_audit.py::test_websearch_v2_xss_payload` |

---

### TC-WS-005..006: POST /websearch/api/v1/ask (legacy)

| Поле | Значение |
|------|----------|
| **ID** | TC-WS-005, TC-WS-006 |
| **Приоритет** | P2 |
| **Шаги** | TC-005: `POST /websearch/api/v1/ask` с `{"question": "test"}` → 200 или 422; TC-006: с `{}` → 422 |
| **Автотест** | ✅ `tests/test_critical14_audit.py::test_websearch_v1_ask_minimal`, `tests/test_critical14_audit.py::test_websearch_v1_ask_invalid` |

---

### TC-WS-007..008: POST /websearch/api/v1/responses_api (legacy raw)

| Поле | Значение |
|------|----------|
| **ID** | TC-WS-007, TC-WS-008 |
| **Приоритет** | P2 |
| **Шаги** | TC-007: с `{"input": "ping"}` → 200/422; TC-008: с `{}` → 422 |
| **Автотест** | ✅ `tests/test_critical14_audit.py::test_websearch_v1_responses_api_minimal`, `tests/test_critical14_audit.py::test_websearch_v1_responses_api_invalid` |

---

## 28. Landing — tracking (LAND-track)

### TC-LAND-track-001: POST /api/v1/tracking/new-user → 404 (BUG-009, не реализован)

| Поле | Значение |
|------|----------|
| **ID** | TC-LAND-track-001 |
| **Приоритет** | P0 |
| **Шаги** | `POST /api/v1/tracking/new-user` с `{"email": "...", "source": "landing"}`, header `x-tracking-key: Ge2m9GK65K-#` |
| **Ожидаемый результат (после фикса)** | 200 или 201 |
| **Фактический результат (2026-04-24)** | 404 — endpoint не реализован, landing вызывает в пустоту |
| **Автотест** | ⚠️ defect metadata `BUG-009`; исполняемое покрытие сверять с актуальным inventory `slider-autotests` |

---

## 18. Риски и замечания

### Известные баги

| # | Описание | Серьёзность | Статус |
|---|----------|-------------|--------|
| 1 | **BUG-001:** Редактор (`POST /api/rest_presentation` mode=set) не валидирует длину имени > 50 символов — обрезает до 46+`...` вместо 422 | Средняя | **Переклассифицирован: фронтенд-баг** (редактор шлёт поле title где не надо). Бэкенд работает как задумано |
| 2 | ~~**BUG-002:** Non-string title в rename → 502~~ | Средняя | ~~Открыт~~ **ИСПРАВЛЕН 2026-04-03** |
| 3 | ~~**BUG-003:** PUT /api/v1/user принимает пустое имя и невалидный email~~ | Низкая | ~~Открыт~~ **ЗАКРЫТ 2026-04-03 — НЕ БАГ**. Сервер корректно отклоняет: пустое имя → `success: false`, невалидный email → 422 |
| 4 | **BUG-004:** Краш рендеринга при copy-paste группы между вкладками + потеря данных | Критическая | Открыт. 12 root causes найдено (6 frontend + 6 backend). Ответа разработчика нет. Есть стабильный КЕЙС №2 |
| 5 | ~~**BUG-005:** GET /api/v1/pay_link_creditcard без авторизации → 500~~ | Высокая | ~~Открыт~~ **ЗАКРЫТ 2026-04-03 — ИСПРАВЛЕН**. Теперь возвращает 422 за 2.5 сек (было 500 за 5.4 сек) |
| 6 | **BUG-006:** POST /api/v1/team/add → 500 на email с пробелами или >300 символов | Средняя | Открыт (обнаружен 2026-04-03). 2 xfail-теста. Ответа разработчика нет |

### Статус автоматизации тест-кейсов (2026-04-03)

| Модуль | Тест-кейсы | Автоматизировано | Тестовый файл |
|---|---|---|---|
| AUTH (Авторизация) | TC-AUTH-001..016 | **10/16** (6 UI не покрыты) | `test_auth.py`, `test_auth_extended.py`, `test_auth_refresh.py`, `test_auth_verify_logout.py` |
| USER (Профиль) | TC-USER-001..008 | **8/8** | `test_user.py`, `test_user_extended.py` |
| DASH (Dashboard) | TC-DASH-001..026 | **22/26** (4 новые после актуализации) | `test_dashboard.py`, `test_dashboard_extended.py`, `test_create_presentation.py`, `test_rename_presentation.py`, `test_presentation_name_length.py`, `test_delete_presentation.py`, `test_presentation_duplicate.py` |
| SUP (Поддержка) | TC-SUP-001..003 | **2 strict / 1 xfail** (runtime stage: 4 passed, 1 xfailed; пустые поля принимаются с `200`) | `test_dashboard.py`, `test_payments_basic.py`, `test_email_sender.py` |
| TMPL (Шаблоны) | TC-TMPL-001..008 | **7/8** (1 мутирующий сценарий без безопасной fixture) | `test_templates.py`, `test_templates_extended.py`, `test_dashboard.py` |
| PPTX (Конвертация) | TC-PPTX-001..016 | **16/16** | `test_pptx_convert.py`, `test_pptx_convert_extended.py`, `test_pptx_convert_boundary.py` |
| EXP (Экспорт) | TC-EXP-001..012 | **11/12 mapped** (`EXP-012` покрыт только API characterization; многие export API tests skip при неготовом endpoint) | `test_presentation_export.py`, `test_baseline.py`, `test_characterization.py` |
| SHR (Шеринг) | TC-SHR-001..011 | **1 strict / 10 skip-prone partial** (runtime stage: 2 passed, 18 skipped из-за неготовых sharing/collaborators endpoints) | `test_presentation_sharing.py`, `test_sharing_cross_account.py` |
| SLD (Слайды) | TC-SLD-001..011 | **1 strict / 10 skip-prone partial** (runtime stage: 1 passed, 10 skipped из-за неготовых slide endpoints) | `test_slide_management.py` |
| TEAM (Команды) | TC-TEAM-001..011 | **1 strict / 8 partial / 2 not automated** (runtime stage: 3 passed, 11 skipped из-за Business-gate) | `test_team.py`, `test_team_pptx_health_new.py` |
| PAY (Платежи) | TC-PAY-001..012 | **2 strict / 4 partial / 6 not automated** (runtime stage: 17 passed; IPN/Tinkoff/promo fixtures остаются gap) | `test_payments_basic.py`, `test_payments_extended.py` |
| AI (Интеграции) | TC-AI-001..012 + functional-only `AI-013..027` | **7 strict / 21 partial или skip-prone / 4 xfail / 10 not automated** (runtime stage: 34 passed, 12 skipped, 4 xfailed; внешние AI-сервисы остаются partial) | `test_gigachat_ai.py`, `test_llm_api.py`, `test_ai_basic.py`, `test_ai_new_api.py`, `test_auth_token_contracts.py`, `test_ai_endpoint_contracts.py`, `test_critical14_audit.py` |
| NOTIF (Уведомления) | TC-NOTIF-001..004 | **3 strict / 1 skip-prone partial** (runtime stage: 12 passed, 1 skipped) | `test_notifications.py`, `test_blog_news_misc.py`, `test_baseline.py`, `test_characterization.py`, `test_idor.py` |
| ROLE (Роли и права) | TC-ROLE-001..006 | **2 strict / 1 xfail / 1 partial / 2 not automated** (runtime stage: 9 passed, 1 xfailed; `ROLE-002` возвращает `200` для обычного пользователя) | `test_roles_api.py`, `test_ai_basic.py`, `test_db_privilege_escalation.py`, `test_db_admin_bypass.py` |
| SEC (Безопасность) | TC-SEC-001..014 | **9 strict / 1 xfail / 3 partial / 1 not automated** (runtime базового security gate: 704 passed, 4 skipped; AI XSS xfail проверен в AI gate) | `test_security_xss.py`, `test_security_sql_injection.py`, `test_security_extended.py`, `test_idor.py`, `test_rate_limit.py`, `test_alert_error.py`, `test_session.py`, `test_critical14_audit.py` |
| FONT (Шрифты) | TC-FONT-001..015 | **10 strict / 2 xfail-prone / 1 skip-prone / 2 partial** (runtime stage: 18 passed, 1 xfailed; соседний прогон давал 17 passed, 1 skipped, 1 xfailed из-за raw-body upload instability) | `test_fonts.py`, `test_recent_fonts.py` |
| HIST (История) | TC-HIST-001..003 | **0 strict / 3 partial или xfail** (runtime stage в разделе 15: `HIST-001` xfail, `HIST-002/003` partial; есть дополнительный xfail для nonexistent presentation) | `test_history_api.py` |
| LIB (Библиотека) | functional-only `LIB-001..008` | **1 strict / 4 partial / 1 xfail / 2 not automated** (`LIB-008` фиксирует тот же BUG-007, что и `LIB-002`; happy-path add/delete не доказаны) | `test_library_api.py` |
| CRON (Cron задачи) | functional-only `CRON-001..006` | **5 characterization / 1 not automated** (runtime stage: cron endpoints возвращают `200` без service-secret) | `test_cron_api.py` |
| ADM (Admin API) | functional-only `ADM-001..014` | **partial/skip-prone** (runtime stage: 16 passed, 2 skipped; позитивные проверки часто допускают validation statuses) | `test_admin_api.py` |
| UTILS (Utils API) | functional-only `UTILS-001..009` | **3 strict / 6 partial** (runtime stage: 9 passed; часть негативных контрактов допускает `200`) | `test_utils_api.py` |
| GIGA (GigaChat AI) | functional-only `GIGA-001..007` | **3 strict / 4 partial / 1 not automated** (дублирует часть AI-раздела; file upload lifecycle не покрыт) | `test_gigachat_ai.py` |
| ANLYT (Аналитика) | TC-ANLYT-001..006 | **1 strict / 4 skip-prone / 1 xfail** (runtime stage: 1 passed, 4 skipped, 1 xfailed; positive analytics endpoints возвращают `404`) | `test_analytics.py` |
| BLOG (Блог) | TC-BLOG-001..004 | **1 strict / 3 xfail** (runtime 2026-06-04: 1 passed, 3 xfailed) | `tests/test_blog_news_misc.py` |
| NEWS (Новости) | TC-NEWS-001..002 | **2/2** | `test_blog_news_misc.py` |
| HLTH (Health) | TC-HLTH-001..007 | **7/7** (runtime 2026-06-04: 12 passed) | `tests/test_health.py` |
| E2E (Сквозные) | TC-E2E-001..005 | **0/5** | Активного сквозного pytest-модуля нет; требуется безопасный E2E harness |

**Итого:** 931 тест, 864 passed, 55 skipped, 4 xfailed (BUG-001, BUG-006 ×2). Прогон: 5 мин 56 сек.

### Ограничения тестирования

| # | Риск | Влияние | Митигация |
|---|------|---------|-----------|
| 1 | Отсутствие rate limiting тестов -- при `429` тесты скипаются флагом `SKIP_ON_RATE_LIMIT`, но нет проверки самого механизма rate limiting | Невозможно верифицировать защиту от DDoS | Создать отдельный набор нагрузочных тестов |
| 2 | OAuth тесты (Google, VK, Yandex) невозможны без mock-сервера или тестовых OAuth credentials | Нет покрытия OAuth-авторизации | Развернуть mock OAuth provider или получить тестовые ключи |
| 3 | Платёжные тесты требуют sandbox Tinkoff | Невозможно тестировать реальные платежи | Настроить sandbox-окружение Tinkoff |
| 4 | AI тесты зависят от внешних сервисов (GigaChat, Yandex.Art) -- могут быть нестабильны | Flaky-тесты, ложные падения | Использовать `pytest.skip()` при таймаутах, мокировать в unit-тестах |
| 5 | E2E тесты зависят от состояния тестового аккаунта (наличие презентаций, тип лицензии, баланс AI-токенов) | Тесты падают при изменении данных | Использовать фикстуры с setup/teardown, изолированный тестовый аккаунт |
| 6 | Нет проверки CORS заголовков | Возможны уязвимости cross-origin | Добавить тесты проверки `Access-Control-*` заголовков |
| 7 | Нет тестов на concurrent access (одновременное редактирование одной презентации двумя пользователями) | Race conditions, потеря данных | Создать тесты с параллельными сессиями |
| 8 | Нет тестов для webhooks/callbacks (Tinkoff IPN, OAuth callbacks) | Не протестирована обработка внешних событий | Развернуть mock-сервер для приёма callbacks |
| 9 | Таймауты API при высокой нагрузке -- тесты скипаются флагом `SKIP_ON_TIMEOUT` | Маскирует реальные проблемы производительности | Отдельный набор performance-тестов |
| 10 | Файлы `oversized.pptx` и `large.pptx` вызывают WriteTimeout -- исключены из основного набора | Не протестирована обработка больших файлов | Увеличить таймауты или тестировать отдельно |

### Performance/load слой slider-autotests

Каноническое место поддерживаемого нагрузочного слоя:
`/home/qa/slider/slider-autotests/performance/`.

Этот слой не заменяет функциональные pytest-кейсы `TC-PPTX-001..016`.
Перед k6-прогоном обязательна preflight-проверка контрактов:

```bash
.venv/bin/python -m pytest \
  tests/test_pptx_convert.py \
  tests/test_pptx_convert_extended.py \
  tests/test_pptx_convert_boundary.py \
  -q --alluredir=.reports/performance-preflight-allure \
  -p no:cacheprovider
```

Профили нагрузки запускаются через `.venv/bin/python -m performance.run_k6`.
Цели соответствуют общепринятой performance-практике: smoke, baseline,
capacity, soak, resilience, negative-auth и rate-limit probe. Цель больше не
формулируется как “найти максимальное число пользователей на странице”; вместо
этого фиксируются SLO, error budget, saturation point, восстановление после
ошибок и деградация при граничных PPTX-файлах.

Ограничения:

- prod-load запрещён без явного `--allow-prod`;
- отчёты k6 пишутся в `performance/reports/` и не коммитятся, кроме `.gitkeep`;
- k6-прогоны требуют установленный бинарь `k6` в `PATH`;
- при отсутствии `k6` в runtime-отчёте указывать `SKIP(reason): k6 binary is not installed`.

---

## 19. Stage актуализация (STAGE)

### Stage evidence snapshot — 2026-05-21

| Поле | Значение |
|------|----------|
| **Источник** | Принятый SocratiCode snapshot и Git/runtime evidence на дату проверки |
| **Stage URL** | `https://staging.example.internal` (`HTTP/2 200`) |
| **Product commits** | backend `bdaf62e8`, editor `fade01a2`, dashboard `a617adf`, landing `097863c`, web_search `0a332fd` |
| **Socraticode** | green по всем 5 product repos |
| **Коллекция автотестов** | собрано 1336 тестов |
| **UI MCP catalog** | 3 passed |
| **Docs-first impact** | Актуализировать reverse-engineering docs, QA checklists, PUML/coverage notes перед изменением автотестов |
| **Automation target** | Синхронизировать stage TC/STAGE, web_search, editor save/copy-paste/fonts, dashboard auth refresh/presentation flows |

### TC-STAGE-001: Login contract на stage

| Поле | Значение |
|------|----------|
| **ID** | TC-STAGE-001 |
| **Приоритет** | P0 |
| **Предусловия** | Stage доступен; валидные credentials в `.env` |
| **Шаги** | `POST /api/v1/auth/login` с `VALID_EMAIL` и `VALID_PASSWORD` |
| **Ожидаемый результат** | `200`, валидная структура токенов (`access_token`, `refresh_token`) |
| **Тестовые данные** | `VALID_EMAIL`, `VALID_PASSWORD` |
| **Автотест** | ✅ `tests/test_stage_actualization_flow.py::test_stage_login_contract` |

### TC-STAGE-002: Refresh token contract на stage

| Поле | Значение |
|------|----------|
| **ID** | TC-STAGE-002 |
| **Приоритет** | P0 |
| **Предусловия** | Успешный login и `refresh_token` |
| **Шаги** | `POST /api/v1/auth/refresh` с полученным `refresh_token` |
| **Ожидаемый результат** | `200`, новый `access_token` отличается от исходного |
| **Тестовые данные** | refresh token из шага login |
| **Автотест** | ✅ `tests/test_stage_actualization_flow.py::test_stage_refresh_contract` |

### TC-STAGE-003: Contract профиля пользователя

| Поле | Значение |
|------|----------|
| **ID** | TC-STAGE-003 |
| **Приоритет** | P0 |
| **Предусловия** | Валидный `auth_token` |
| **Шаги** | `GET /api/v1/user` с Bearer токеном |
| **Ожидаемый результат** | `200`, корректная структура профиля (`email`, `license`, `tokens`) |
| **Тестовые данные** | `auth_token` из фикстуры |
| **Автотест** | ✅ `tests/test_stage_actualization_flow.py::test_stage_user_profile_contract` |

### TC-STAGE-004: Contract списка презентаций

| Поле | Значение |
|------|----------|
| **ID** | TC-STAGE-004 |
| **Приоритет** | P1 |
| **Предусловия** | Валидный `auth_token` |
| **Шаги** | `GET /api/v1/dashboard/presentation?page=1&limit=12&title=my` |
| **Ожидаемый результат** | `200`, валидная пагинация и `success=true` |
| **Тестовые данные** | query: `page=1`, `limit=12`, `title=my` |
| **Автотест** | ✅ `tests/test_stage_actualization_flow.py::test_stage_dashboard_presentations_contract` |

### TC-STAGE-005: Legacy verify endpoint /api/v1/auth отсутствует

| Поле | Значение |
|------|----------|
| **ID** | TC-STAGE-005 |
| **Приоритет** | P1 |
| **Предусловия** | Нет |
| **Шаги** | `GET /api/v1/auth` без параметров |
| **Ожидаемый результат** | `404` (фиксируем текущий stage-контракт legacy endpoint) |
| **Тестовые данные** | Нет |
| **Автотест** | ✅ `tests/test_stage_actualization_flow.py::test_stage_legacy_auth_verify_absent` |

## 19.1 Текстовые блоки Редактора

Общие предусловия для четырёх кейсов: пользователь авторизован на тестовом
стенде, открыта disposable-презентация с текстовым блоком типа `title`.
Каждый кейс выполняется независимо на чистом блоке.

### TC-EDITOR-TEXT-UNDO-HEADER-001

| Поле | Значение |
| --- | --- |
| **Manual ID** | `MAN-EDITOR-TEXT-UNDO-HEADER-001` |
| **Requirement / Scenario** | `REQ-EDITOR-TEXT-UNDO-HEADER-001` / `SCN-EDITOR-TEXT-UNDO-HEADER-001` |
| **Шаги** | 1. Войти в edit-mode заголовка. 2. Запомнить исходный текст. 3. Ввести новое значение. 4. Кликнуть вне блока. 5. Нажать Undo в шапке. 6. Нажать Redo. |
| **Ожидаемый результат** | После Undo отображается исходный текст; после Redo возвращается новое значение; блок остаётся доступен для редактирования. |
| **Автотест** | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_header_undo_redo_after_blur_restores_text_content[chromium-title]` |

### TC-EDITOR-TEXT-UNDO-KEYBOARD-001

| Поле | Значение |
| --- | --- |
| **Manual ID** | `MAN-EDITOR-TEXT-UNDO-KEYBOARD-001` |
| **Requirement / Scenario** | `REQ-EDITOR-TEXT-UNDO-KEYBOARD-001` / `SCN-EDITOR-TEXT-UNDO-KEYBOARD-001` |
| **Шаги** | 1. Войти в edit-mode заголовка. 2. Изменить текст. 3. Кликнуть вне блока. 4. Нажать `Cmd+Z` на macOS или `Ctrl+Z` на другой платформе. |
| **Ожидаемый результат** | Отображается исходный текст; соседние блоки и структура слайда не меняются. |
| **Автотест** | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_keyboard_undo_redo_after_blur_restores_text_content[chromium-title]` |

### TC-EDITOR-TEXT-EDIT-PERSISTENCE-001

| Поле | Значение |
| --- | --- |
| **Manual ID** | `MAN-EDITOR-TEXT-EDIT-PERSISTENCE-001` |
| **Requirement / Scenario** | `REQ-EDITOR-TEXT-EDIT-PERSISTENCE-001` / `SCN-EDITOR-TEXT-EDIT-PERSISTENCE-001` |
| **Шаги** | 1. Войти в edit-mode. 2. Ввести уникальный текст. 3. Кликнуть вне блока. 4. Повторно открыть блок для редактирования. |
| **Ожидаемый результат** | Уникальный текст полностью сохранён и доступен для дальнейшего редактирования. |
| **Автотест** | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_keeps_text_content[chromium-title]` |

### TC-EDITOR-TEXT-RELOAD-PERSISTENCE-001

| Поле | Значение |
| --- | --- |
| **Manual ID** | `MAN-EDITOR-TEXT-RELOAD-PERSISTENCE-001` |
| **Requirement / Scenario** | `REQ-EDITOR-TEXT-RELOAD-PERSISTENCE-001` / `SCN-EDITOR-TEXT-RELOAD-PERSISTENCE-001` |
| **Шаги** | 1. Ввести уникальный текст. 2. Кликнуть вне блока. 3. Дождаться завершения сохранения. 4. Перезагрузить страницу. 5. Открыть тот же блок. |
| **Ожидаемый результат** | После reload отображается полный сохранённый текст; блок входит в edit-mode без потери данных. |
| **Автотест** | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_and_reload_keep_text_content[chromium-title]` |

Все четыре automation nodes входят в профиль `text-blocks` и layer
`stage_delta`. Связи зафиксированы в
`../traceability/coverage-matrix.md`.

## 19.2 Принятые Editor interaction contracts

Общие предусловия: авторизованный пользователь, disposable-презентация на
`staging.example.internal`, cleanup выполняется после каждого сценария. Номера задач
хранятся только в `../traceability/requirement-provenance.md`.

### TC-EDITOR-LIBRARY-FOLDER-NAME-001

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-LIBRARY-FOLDER-NAME-001` |
| **Шаги** | 1. Открыть библиотеку. 2. Создать папку с `dir-` в начале пользовательской части и внутри имени. 3. Перейти в папку. 4. Прочитать дерево библиотеки. |
| **Ожидаемый результат** | UI снимает только один служебный `dir-`; пользовательские сегменты имени и path сохранены. |
| **Автотест** | `tests/ui/test_editor_library_folders.py::test_editor_library_folder_names_preserve_inner_dir_segments[chromium]` |

### TC-EDITOR-LIBRARY-FOLDER-RENAME-001

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-LIBRARY-FOLDER-RENAME-001` |
| **Шаги** | 1. Создать папку. 2. Переименовать её в уникальное имя с внутренним `dir-`. 3. Повторно открыть дерево. |
| **Ожидаемый результат** | Новое имя отображается и возвращается read-back без потери `dir-`. |
| **Автотест** | `tests/ui/test_editor_library_folders.py::test_editor_library_rename_preserves_inner_dir_segment[chromium]` |

### TC-EDITOR-LIBRARY-FOLDER-UPLOAD-001

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-LIBRARY-FOLDER-UPLOAD-001` |
| **Шаги** | 1. Создать вложенную папку с `dir-` в имени. 2. Перейти внутрь. 3. Загрузить маленький PNG. 4. Проверить дерево. |
| **Ожидаемый результат** | Upload успешен; файл находится именно в выбранной вложенной папке. |
| **Автотест** | `tests/ui/test_editor_library_folders.py::test_editor_library_upload_stays_in_nested_folder[chromium]` |

### TC-EDITOR-LIBRARY-CREATE-FOCUS-001

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-LIBRARY-CREATE-FOCUS-001` |
| **Шаги** | 1. Открыть библиотеку. 2. Нажать `+`. 3. Не кликая в поле, ввести имя. |
| **Ожидаемый результат** | Поле имени сразу имеет keyboard focus; пользователь может вводить название без дополнительного клика. |
| **Автотест** | `tests/ui/test_editor_library_folders.py::test_editor_library_create_input_receives_focus[chromium]` |

### TC-EDITOR-OFFLINE-001

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-ERROR-OFFLINE-001` |
| **Шаги** | 1. Открыть редактор. 2. Перевести browser context offline. 3. Дождаться network check. 4. Проверить текст и кнопку modal. 5. Нажать «Продолжить офлайн». 6. Вернуть online. |
| **Ожидаемый результат** | Пользователь видит понятное предупреждение; действие закрывает modal, редактор остаётся доступен. Синхронизация offline-изменений проверяется отдельно. |
| **Автотест** | `tests/ui/test_editor_error_modal_behavior.py::test_editor_offline_connection_warning_allows_continuing_work[chromium]` |

### TC-EDITOR-TABLE-KEYBOARD-001

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-TABLE-TAB-SELECTION-001` |
| **Шаги** | 1. Войти в edit-mode ячейки. 2. Нажать Tab или Shift+Tab. 3. Проверить selection-mode соседней ячейки. 4. Нажать Enter. |
| **Ожидаемый результат** | Tab меняет выбранную ячейку, но не начинает ввод; Enter включает edit-mode. |
| **Автотест** | `tests/ui/test_editor_tables_keyboard.py::test_editor_table_tab_selects_next_cell_until_enter_starts_editing[chromium]`, `tests/ui/test_editor_tables_keyboard.py::test_editor_table_shift_tab_selects_previous_cell_until_enter_starts_editing[chromium]` |

### TC-EDITOR-TABLE-KEYBOARD-002

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-TABLE-HORIZONTAL-NAV-001` |
| **Шаги** | 1. Заполнить две соседние ячейки. 2. В edit-mode первой установить caret в конец и нажать ArrowRight. 3. Во второй установить caret в начало и нажать ArrowLeft. |
| **Ожидаемый результат** | Переход выполняется только на границе; оба текста и форма таблицы сохранены. |
| **Автотест** | `tests/ui/test_editor_tables_keyboard.py::test_editor_table_horizontal_arrows_move_between_cells_at_text_boundaries[chromium]` |

### TC-EDITOR-TABLE-KEYBOARD-003

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-TABLE-VERTICAL-NAV-001` |
| **Шаги** | 1. Заполнить ячейки двух строк. 2. Нажать ArrowDown на нижней границе текста верхней ячейки. 3. Нажать ArrowUp на верхней границе нижней. |
| **Ожидаемый результат** | Edit-mode переходит между строками; данные и размер таблицы не меняются. |
| **Автотест** | `tests/ui/test_editor_tables_keyboard.py::test_editor_table_vertical_arrows_move_between_rows_at_text_boundaries[chromium]` |

## 19.3 Условно принятый контракт шрифта текста фигуры

Постоянная автоматизация создаётся только после поступления всех доработок и
успешного task-isolated ретеста. До этого сценарии являются обязательным
manual package, а наблюдаемые расхождения — известными gaps, не новым oracle.

### TC-EDITOR-SHAPE-FONT-001

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-SHAPE-FONT-PERSISTENCE-001` |
| **Шаги** | 1. Выбрать фигуру с текстом. 2. Выбрать другое family. 3. Дождаться autosave. 4. Прочитать presentation JSON. 5. Перезагрузить Editor. |
| **Ожидаемый результат** | Sidebar, DOM и persisted JSON содержат выбранное family; после reload оно не откатывается. |
| **Текущий gap** | Визуальное изменение применяется, но persisted JSON остаётся прежним и reload возвращает исходный шрифт. |
| **Автотест** | Нет до завершения доработки; backlog `AUTO-097`. |

Автоматизация: `tests/ui/test_editor_selection_font_curve.py::test_font_family_applies_to_shape_text_and_persists[chromium-editor_interaction_presentation0]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. Исторический FAIL/воспроизводитель; актуальность дефекта требует ретеста.

### TC-EDITOR-SHAPE-FONT-002
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-SHAPE-FONT-SYNC-001` |
| **Шаги** | 1. Открыть фигуру с явно сохранёнными family/weight. 2. Открыть правую панель. 3. Дождаться загрузки fonts registry. 4. Сравнить sidebar с DOM и presentation JSON. |
| **Ожидаемый результат** | Family и weight одинаковы во всех трёх источниках состояния. |
| **Текущий gap** | Sidebar может показывать placeholder или другое family при неизменном persisted item. |
| **Автотест** | Нет до завершения доработки; backlog `AUTO-097`. |

Пробел покрытия: **DEFECT_RETEST_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDITOR-SHAPE-FONT-003
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-GROUP-FONT-PANEL-001`, `REQ-EDITOR-GROUP-FONT-HISTORY-001` |
| **Шаги** | 1. Через Shift выбрать две фигуры с текстом. 2. Нажать `…` группового toolbar. 3. Применить family/weight. 4. Проверить обе фигуры и JSON. 5. Выполнить один Undo и один Redo. |
| **Ожидаемый результат** | Открыта панель «Фигура», selection сохраняется; стиль атомарно применяется ко всей группе и атомарно отменяется/возвращается. |
| **Текущий gap** | Открывается контекст слайда и group selection теряется до font action. |
| **Автотест** | Нет до завершения доработки; backlog `AUTO-097`. |

Пробел покрытия: **DEFECT_RETEST_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDITOR-AUTH-SAVE-REFRESH-001
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

| Поле | Значение |
| --- | --- |
| **Requirement** | `REQ-EDITOR-AUTH-SAVE-REFRESH-001` |
| **Предусловия** | Пользователь авторизован на olddev; открыта редактируемая презентация; доступен redacted Network trace. |
| **Шаги** | 1. Инициировать сохранение при истёкшем access token. 2. Дождаться refresh. 3. Проверить повтор `mode=set`. 4. Наблюдать запросы не менее минуты. |
| **Ожидаемый результат** | Выполняется не более одного refresh; повтор использует новую identity и успешно сохраняет презентацию; цикл запросов отсутствует. |
| **Текущий gap** | Подтверждён повторный `401` после успешного refresh и циклические retry; точная backend-причина требует diagnostics. |
| **Автотест** | Manual до появления безопасной fixture управляемого истечения access token. |

Пробел покрытия: **DEFECT_RETEST_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

## 20. Версионирование принятых требований

Тест-кейс хранит текущий ожидаемый результат отдельно от истории его принятия.
Историческая версия не редактируется задним числом: изменение контракта
добавляет следующую версию и переводит предыдущую в `superseded`.

```yaml
test_case_id: TC-EDITOR-TABLE-KEYBOARD-001
requirement_id: REQ-EDITOR-TABLE-TAB-SELECTION-001
functional_component: editor-tables
current_contract:
  version: 2
  expected_result: >-
    Tab и Shift+Tab переводят selection между ячейками;
    Enter начинает редактирование выбранной ячейки.
requirement_history:
  - version: 1
    source_task: "27102"
    status: superseded
    accepted_at: "2026-07-22"
    change_summary: >-
      Зафиксирован первоначальный контракт клавиатурной навигации.
  - version: 2
    source_task: "27102"
    status: current
    accepted_at: "2026-07-22"
    change_summary: >-
      Уточнено разделение selection и edit mode.
```

Правила контракта:

1. Ровно одна версия имеет `status: current`.
2. `current_contract.version` совпадает с current history version.
3. Принятая версия не переписывается; изменение создаёт новую версию.
4. Task ID допустим только в `requirement_history[].source_task`.
5. Заголовок, комментарии и raw evidence задачи в постоянный тест-кейс не
   копируются.
6. Pytest node, selector, component, profile и test-case ID остаются
   task-neutral.
## Task-neutral cases из knowledge ledger

Каждый кейс использует отдельную disposable presentation. Task number хранится
только в `docs/knowledge/*.json` provenance.

| Test case | Предусловие / действие | Ожидаемый результат | Coverage |
| --- | --- | --- | --- |
| TC-EDITOR-GROUP-RESIZE-LINES-SHIFT-001 | Выделить Shift две линии, изменить группу верхней средней ручкой | Геометрия соответствует масштабированию рамки по X/Y; угол может меняться, результат сохраняется после reload | new automation  Автоматизация: `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-shift-angles0]`, `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-shift-angles2]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-GROUP-RESIZE-LINES-AREA-001 | Выделить линии областью, изменить размер группы | Геометрия соответствует масштабированию рамки по X/Y; угол может меняться, результат сохраняется после reload | new automation  Автоматизация: `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-area-angles1]`, `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-area-angles3]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-GROUP-RESIZE-LINES-MIXED-ANGLES-001 | Повторить для horizontal, vertical, одинаковых и разных углов | Угол соответствует масштабированию рамки, без произвольного сброса в горизонталь; после reload геометрия не меняется | new automation  Автоматизация: `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-shift-angles0]`, `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-area-angles1]`, `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-shift-angles2]`, `tests/ui/test_editor_group_line_resize.py::test_editor_group_resize_scales_line_geometry[chromium-area-angles3]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-SLIDE-CUSTOM-SIZE-001 | Задать custom size и сохранить | Точный размер применён ко всем слайдам и сохранён | existing automation  Автоматизация: `tests/ui/test_editor_release_candidate_features.py::test_editor_slide_fit_applies_once_to_all_slides[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-SLIDE-FIT-ASPECT-001 | Изменить aspect ratio с fit | Весь контент масштабируется как единая композиция | existing automation  Автоматизация: `tests/ui/test_editor_release_candidate_features.py::test_editor_slide_fit_applies_once_to_all_slides[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-SLIDE-SQUARE-CENTERING-001 | Изменить 1920×1080 в 756×756 | `left=0`, `top>0`, общие пропорции сохранены | new automation  Автоматизация: `tests/ui/test_editor_release_candidate_features.py::test_editor_slide_fit_centers_item_with_zero_coordinate[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. Исторический FAIL/воспроизводитель; актуальность дефекта требует ретеста. |
| TC-EDITOR-SLIDE-NO-SCALE-001 | Изменить размер без scale | Геометрия объектов не меняется | existing automation  Автоматизация: `tests/ui/test_editor_release_candidate_features.py::test_editor_slide_no_scale_keeps_item_geometry[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-SLIDE-LEGACY-CM-MIGRATION-001 | Открыть legacy px payload | cm становится source of truth без drift | manual/unit evidence  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-SLIDE-PREVIEW-ASPECT-001 | Проверить preview/list для разных ratio | Preview соответствует выбранному ratio | manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-SLIDE-PPTX-LAYOUT-001 | Скачать и открыть PPTX | Layout соответствует выбранному размеру | manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-SLIDE-EXPORT-CROP-001 | Скачать PDF/PNG/cover | Нет лишних полей и неверного crop | manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-SLIDE-DEPENDENT-FEATURES-001 | После resize проверить guides, zoom, templates, copy/paste, undo/redo, AI | Зависимые функции работают | manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-ERROR-LIBRARY-LAYER-001 | Вызвать Library tree error при открытом popover | ErrorModal видима над popover | existing automation  Автоматизация: `tests/ui/test_editor_error_modal_behavior.py::test_editor_library_get_tree_error_is_visible_above_library_popover[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-ERROR-CONFIRM-CONTROL-001 | Вызвать oversized media error | Доступная кнопка подтверждения видима и активна | existing automation  Автоматизация: `tests/ui/test_editor_error_modal_behavior.py::test_editor_oversized_video_error_is_visible_above_media_popover[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-ERROR-RETURN-CONTEXT-001 | Закрыть ErrorModal/SupportModal | Пользователь возвращается в исходный контекст | existing automation  Автоматизация: `tests/ui/test_editor_error_modal_behavior.py::test_editor_oversized_video_error_is_visible_above_media_popover[chromium]`, `tests/ui/test_editor_error_modal_behavior.py::test_editor_error_support_modal_prefills_error_id_and_returns_to_error[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-ERROR-INVALID-UPLOAD-BLOCKED-001 | Выбрать invalid/oversized file | Сообщение показано, upload request отсутствует | new automation  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-ERROR-3D-SKETCHFAB-001 | Смоделировать Sketchfab failure | Пользователь видит ErrorModal | existing automation  Автоматизация: `tests/ui/test_editor_error_modal_behavior.py::test_editor_sketchfab_search_network_error_is_visible_to_user[chromium]`, `tests/ui/test_editor_error_modal_behavior.py::test_editor_sketchfab_search_500_is_visible_to_user[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-ERROR-SUPPORT-CONTEXT-001 | В ErrorModal нажать «Написать в поддержку» | Форма открывается с error context | existing automation, known FAIL  Автоматизация: `tests/ui/test_editor_error_modal_behavior.py::test_editor_error_support_modal_prefills_error_id_and_returns_to_error[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. Исторический FAIL/воспроизводитель; актуальность дефекта требует ретеста. |
| TC-EDITOR-ERROR-DARK-THEME-001 | Повторить ErrorModal в dark theme | Текст и controls читаемы | manual  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-LIBRARY-FOLDER-NAME-LIMIT-001 | Создать/переименовать folder с 50 и 51 символом | 50 проходит; 51 отклоняется до request | new automation  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-LIBRARY-FILE-NAME-LIMIT-001 | Переименовать file display name в 50 и 51 символ | 50 проходит; 51 отклоняется | new automation  Автоматизация: `tests/ui/test_editor_library_resilience.py::test_editor_library_resilience[chromium-editor-library-name-file-boundaries]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001 | Offline drop → reconnect → дождаться save → reload | Изображение остаётся на слайде | new automation, known FAIL  Автоматизация: `tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-drop]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. Исторический FAIL/воспроизводитель; актуальность дефекта требует ретеста. |
| TC-EDITOR-OFFLINE-CLIPBOARD-PERSISTENCE-001 | Offline paste → reconnect → reload | Изображение остаётся на слайде | new automation  Автоматизация: `tests/ui/test_editor_offline_media_persistence.py::test_editor_offline_image_persists_after_reconnect[chromium-clipboard]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет. |
| TC-EDITOR-MEDIA-FILENAME-PRESERVATION-001 | Drop named File и paste unnamed Blob | File.name сохраняется; Blob получает `image.<ext>` | Unit6: `tests/unit/test_editor_media_filename_contract.py` (точные6 параметризованных узлов — в coverage-ledger); API1: `tests/test_library_physical_identity.py::test_uploaded_resource_identity_survives_display_rename` — PASS9adb. Это local mapping/physical read-back; пользовательские drop/paste не подтверждаются unit-набором (**PARTIAL_GAP** родительского кейса). [Границы покрытия](../gaps/requirements-without-scenarios-reconciliation.md). |
| TC-EDITOR-OFFLINE-UPLOAD-COUNT-001 | Считать upload requests после reconnect | Нет лишних повторных uploads | new automation  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-CURVE-RESIZE-CANDIDATE-001 | Проверить curve/line classification, handles, двумерный resize, reload и animation | Candidate scope сохранён; oracle требует product acceptance | characterization  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-ALIGN-GROUP-CANDIDATE-001 | Выполнить bottom align → Shift-selection → group → Undo/Redo | Несвязанные geometry и group bounds не дрейфуют | characterization  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-TEXT-MODEL-CANDIDATE-001 | Сопоставить JSON Doc, edit/history/list/export/link/ARIA contracts с текущим Text Blocks regression | Каждый подпункт получает existing node либо явный gap | characterization  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-SLIDE-NUMERATION-CANDIDATE-001 | Проверить scope/order/template/history/export/import/persistence/browser matrix | Атомарные requirements и исполняемое покрытие классифицированы; stage остаётся на доработке | 23 UI-инстанса + converter regression, один strict known issue  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-INITIAL-LOADER-CANDIDATE-001 | Проверить first paint, theme, startup branches, terminal detach, a11y и scroll | Loader не маскирует editor/error state | `tests/ui/test_editor_initial_loader_theme.py::test_initial_loader_precedes_application_bundle[chromium-light]`, `tests/ui/test_editor_initial_loader_theme.py::test_initial_loader_precedes_application_bundle[chromium-dark]` —2PASS9adb: first paint/light+dark. Остальные startup-ветви — **PARTIAL_GAP**; [границы атомарных требований](../gaps/requirements-without-scenarios-reconciliation.md). |
| TC-EDITOR-AI-COMMENT-MODE-CANDIDATE-001 | Проверить presentation/template/new-template/smart mode matrix | Control count и persistence соответствуют принятому mode contract | characterization  Пробел покрытия: **ORACLE_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-IMAGE-PLACEHOLDER-MODE-CANDIDATE-001 | Проверить contain/fill, save/reload, generation fallbacks и active/a11y state | Mode применяется и сохраняется во всех ветвях | characterization  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |

### Автоматическая нумерация: атомарные кейсы интегрированного stage

> Статус реализации: `non-current / product rework pending`. Кейсы входят в
> `slider-autotests/main@61189e925c1c1d7df201ce69ae0627b691927031`, но не
> означают положительную приёмку продукта. Источник требований — Wiki;
> комментарии Bitrix уточняют режимы и регрессионные наблюдения; Figma задаёт
> visual oracle без pixel-perfect сравнения.

#### TC-EDITOR-SLIDE-NUMERATION-CONTENT-SCOPE-001

- Requirement: `REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-CONTENT-SCOPE`.
- Действие: проверить выключенное состояние, применение к текущему и ко всем
  слайдам, создание слайдов до/после включения и reload.
- Ожидаемый результат: нумерация появляется только на выбранном scope;
  глобальный режим формирует непрерывную последовательность `1..N`.
- Automation: четыре UI-сценария `NUM-STATE/NUM-SCOPE`.

Автоматизация: `tests/ui/test_editor_release_candidate_features.py::test_editor_global_numeration_is_saved_immediately[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_off_then_current_scope_has_exact_slide_set[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_new_slide_inherits_global_numeration_and_live_order[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_off_created_slides_receive_full_sequence_in_edit_mode[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет.

#### TC-EDITOR-SLIDE-NUMERATION-TITLE-VISIBILITY-001

- Requirement: `REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-TITLE-VISIBILITY`.
- Действие: включить/выключить номер на титульном слайде и проверить обычный
  Editor, встроенный slideshow и просмотр по публичной ссылке.
- Ожидаемый результат: title rule применяется независимо; одинаковая
  последовательность видна во всех трёх режимах. Порядковые номера миниатюр в
  sidebar не являются блоком нумерации.
- Automation: три UI-сценария, включая public-link cleanup.

Автоматизация: `tests/ui/test_editor_release_candidate_features.py::test_editor_title_numeration_can_be_enabled_and_disabled_independently[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_preview_preserves_numeration_sequence[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_public_link_view_preserves_numeration_sequence[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет.

#### TC-EDITOR-SLIDE-NUMERATION-STRUCTURAL-ORDER-001

- Requirement: `REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-STRUCTURAL-ORDER`.
- Действие: добавить, удалить, дублировать и переставить слайды.
- Ожидаемый результат: после завершения рендера номера соответствуют текущему
  порядку без пропусков и дублей; краткое промежуточное значение клона не
  считается финальным состоянием.
- Automation: три UI-сценария структуры; наследование новым слайдом покрыто
  соседним content-scope кейсом.

Автоматизация: `tests/ui/test_editor_release_candidate_features.py::test_editor_new_slide_inherits_global_numeration_and_live_order[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_duplicate_recalculates_canvas_numeration_live[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_deleting_first_slide_recalculates_global_numeration[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_moving_last_slide_to_first_recalculates_global_numeration[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет.

#### TC-EDITOR-SLIDE-NUMERATION-LOCAL-OVERRIDE-001
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

- Requirement: `REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-LOCAL-OVERRIDE`.
- Действие: очистить marker, ввести односоставный, Unicode и длинный
  многострочный текст; проверить геометрию, tooltip и reload.
- Ожидаемый результат: локальный текст и пустое значение сохраняются; блок не
  клиппится и остаётся внутри canvas.
- Automation: семь параметризованных UI-инстансов.
- Oracle gap: Figma показывает ручное перемещение блока, но Wiki не определяет
  область распространения позиции; до решения аналитика это не PASS/FAIL.

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

#### TC-EDITOR-SLIDE-NUMERATION-HISTORY-PERSISTENCE-001

- Requirement: `REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-HISTORY-PERSISTENCE`.
- Действие: изменить marker, выполнить Undo/Redo, дождаться autosave, reload и
  проверить отсутствие перезагрузки main frame при переключениях.
- Ожидаемый результат: состояния восстанавливаются и сохраняются без drift.
- Automation: history/persistence/NFR UI-сценарии.
- Known issue: Wiki требует default typography `10 px Regular`, stage
  сохраняет и рендерит `20 px`; это закреплено `strict xfail`.

Автоматизация: `tests/ui/test_editor_release_candidate_features.py::test_editor_local_numeration_text_undo_redo_and_reload[chromium]`, `tests/ui/test_editor_release_candidate_features.py::test_editor_numeration_transitions_do_not_reload_main_frame[chromium]`. Трассировка подтверждена исходниками и collection; нового runtime PASS нет.

#### TC-EDITOR-SLIDE-NUMERATION-EXPORT-PARITY-001
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

- Requirement: `REQ-EDITOR-SLIDE-NUMERATION-CANDIDATE-001-EXPORT-PARITY`.
- Действие: экспортировать PDF, PNG и PPTX; отдельно прогнать converter
  regression для automatic numeration.
- Ожидаемый результат: артефакт создаётся и содержит representation номера;
  временные презентации и файлы удаляются.
- Automation: три UI export-инстанса и один converter test.

Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDITOR-GROUP-GRADIENT-MENU-READONLY-001
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

- Requirement: `REQ-EDITOR-GROUP-GRADIENT-READONLY-001`.
- Предусловия: открыта disposable presentation; созданы две фигуры с
  различающимися градиентами.
- Шаги:
  1. Зафиксировать тип, colors, stops и opacity каждой фигуры.
  2. Выделить обе фигуры через Shift.
  3. Несколько раз открыть и закрыть расширенное боковое меню, не меняя
     controls.
  4. Повторно считать observable SVG каждого объекта.
  5. Выполнить reload и повторить read-back.
- Ожидаемый результат: открытие меню не унифицирует и не изменяет градиенты;
  после reload каждая фигура сохраняет свои исходные параметры.
- Coverage: принят вручную; требуется task-neutral `stage_delta` UI node.

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-TEMPLATE-CREATE-NEW-001
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

- Requirement: `REQ-TEMPLATE-CREATION-FLOW-001`.
- Шаги:
  1. На Dashboard выбрать действие добавления нового шаблона.
  2. Дождаться открытия редактора.
  3. Добавить минимальный контент и сохранить.
  4. Перезагрузить страницу.
- Ожидаемый результат: открывается template editor; сохраняется template
  identity; после reload сущность остаётся шаблоном, а не обычной презентацией.
- Coverage: ручной accepted oracle; Template API regression является соседним,
  но не полным UI-доказательством.

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-TEMPLATE-SAVE-AS-RELOAD-001
<!--
automation_decision: user
automation_decision_owner: Игорь Пугачёв
automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора
automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope
-->

- Requirement: `REQ-TEMPLATE-CREATION-FLOW-001`.
- Предусловия: открыта сохранённая обычная презентация.
- Шаги:
  1. Выполнить «Сохранить как шаблон».
  2. Проверить переход с `edit_pres` на `edit_web_template`.
  3. Убедиться, что `type_presentation` отсутствует в URL.
  4. Выполнить reload и проверить identity открытой сущности.
  5. Проверить доступность шаблона на Dashboard.
- Ожидаемый результат: URL и persisted identity соответствуют шаблону; reload
  и Dashboard не превращают его обратно в презентацию.
- Coverage: ручной accepted oracle; требуется cross-repository UI regression.

Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md).

### TC-EDITOR-ERROR-SUPPORT-CONTEXT-001

- Окружение: `olddev`, авторизованный пользователь, Editor frontend
  `98859ef103a1dc190e614bf5bb81dddb732e3f25`, backend
  `12e1f35948f2f01ce0eb4f9743b53d42abf2c943`.
- Предусловия: открыта disposable presentation; доступна операция, для которой
  можно воспроизводимо вызвать `ErrorModal`.
- Тестовые данные: ошибка с видимым идентификатором или контекстом, пригодным
  для передачи в службу поддержки.
- Шаги:
  1. Вызвать `ErrorModal`.
  2. Убедиться, что сообщение об ошибке видно пользователю.
  3. Нажать кнопку «Написать в поддержку».
  4. Дождаться открытия формы обращения.
- Ожидаемый результат: форма поддержки открыта поверх редактора; описание
  содержит контекст исходной ошибки; пользователь может отменить обращение и
  вернуться к исходной ошибке.
- Исторический симптом: `ErrorModal` закрывался, форма поддержки не появлялась,
  в console регистрировались ошибки. После принятого ретеста симптом не
  воспроизводится.
- `PASS`: форма открылась и сохранила контекст ошибки.
- `FAIL`: форма не открылась, потеряла контекст либо действие вызвало только
  console error.
- `BLOCKED`: ErrorModal нельзя воспроизводимо вызвать или stage/runtime identity
  не подтверждена.
- Evidence: screenshot до и после нажатия, video шага, sanitized console,
  frontend/backend SHA и время проверки.
- Текущий статус: `PASS / ACCEPTED`; постоянный UI regression проходит.

### TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001

- Окружение: `olddev`, авторизованный пользователь, Editor frontend
  `98859ef103a1dc190e614bf5bb81dddb732e3f25`, backend
  `12e1f35948f2f01ce0eb4f9743b53d42abf2c943`.
- Предусловия: открыта disposable presentation; DevTools Network доступен;
  браузер позволяет переключить offline/online.
- Тестовые данные: локальное PNG/JPEG-изображение, различимое на пустом слайде;
  обязательная boundary-вариация — имя длиной 51 символ, включая расширение.
- Шаги:
  1. Перевести браузер в offline.
  2. Перетащить локальное изображение на слайд и убедиться, что оно видно.
  3. Вернуть соединение.
  4. Дождаться успешного ответа `/library/add` и завершения фонового сохранения.
  5. Перезагрузить страницу.
- Ожидаемый результат: локальный source заменён серверным; сохранение
  презентации завершено; после reload изображение остаётся на слайде.
- Известный фактический симптом: `/library/add` завершается успешно, но
  server-backed image не появляется в presentation payload и после reload
  изображение отсутствует.
- `PASS`: изображение присутствует после reload и повторной загрузки нет.
- `FAIL`: изображение исчезло, осталось локальным либо отправилось повторно.
- `BLOCKED`: upload/save requests нельзя наблюдать или runtime identity не
  подтверждена.
- Evidence: video всего цикла, sanitized Network для `/library/add` и save,
  screenshot до/после reload, frontend/backend SHA и время проверки.
- Known issue: `BUG-EDITOR-OFFLINE-MEDIA-PERSISTENCE-001`, `S2 / P2`,
  подтверждён на принятом baseline и остаётся открытым до исправления.
- Обязательный ретест:
  1. повторить сценарий минимум для 50- и 51-символьного имени;
  2. доказать один успешный upload без лишних повторов;
  3. доказать server-backed `src` в presentation payload;
  4. выполнить reload и повторное открытие презентации;
  5. перевести finding в `fixed` только после сохранения изображения во всех
     шагах.

### TC-EDITOR-OFFLINE-CLIPBOARD-PERSISTENCE-001

- Окружение и предусловия: как в
  `TC-EDITOR-OFFLINE-DROP-PERSISTENCE-001`.
- Тестовые данные: изображение в clipboard как unnamed Blob.
- Шаги:
  1. Перевести браузер в offline.
  2. Вставить изображение из clipboard на слайд.
  3. Вернуть соединение и дождаться `/library/add` и save.
  4. Перезагрузить страницу.
- Ожидаемый результат: вставленное изображение получает серверный source и
  остаётся после reload; успешная загрузка выполняется один раз.
- Известный фактический симптом: сценарий использует общий путь сохранения с
  offline drop и подвержен потере server-backed source.
- `PASS/FAIL/BLOCKED` и evidence: применяются критерии предыдущего кейса с
  обязательной фиксацией clipboard-вставки.

## Stage delta 2026-08-13 — non-normative design

Приняты как QA-сценарии, но не как product oracle: `EF-NUM-001-01/02`, `EF-NUM-002-01/02`, `PPTX-IMP-006-01..06`. Полные шаги, layers и observation contracts находятся в machine-readable [source index](../knowledge/baseline-renewal-source-index.json). Все 10 cases имеют `ORACLE_REQUIRED`, credit=false; cleanup gap PPTX хранится отдельно и не считается 11-м кейсом.

## Accepted43 atomic cases

Полный machine-readable набор: [`accepted43-design-linkage.json`](../knowledge/accepted43-design-linkage.json). Добавлены 41 новая behavior-связь; `EF-NUM-001/002` заменяют прежние четыре case ID. Всего `315` case; каждый новый case имеет один `primary_layer`.

> **Приёмка задач 28692 и 28614 (2026-09-18):** кастомные шрифты редактора —
> загрузка в настройках стиля презентации, применение к стилю «Основной текст»,
> отражение в превью, сохранение и удаление, а также регресс восстановления
> повреждённого в IDB шрифта; окно ошибки генерации изображения — точный текст,
> блокировка отправки до правки промпта и сверка с макетом Figma 14512-98114.
> Обе задачи приняты, ручные проверки пользователя пройдены без ошибок.
> Непокрытые сценарии (шаблон, PPTX с кастомным шрифтом, Яндекс/EDGE и Windows,
> реальная цензура промпта) — в [automation-backlog](../gaps/automation-backlog.md).
> Статус: [задачи приняты](../gaps/editor-custom-fonts-28692-ai-error-28614-accepted.md).

### TC-EDITOR-28444-01..05: Регрессия интерфейса Editor (Bitrix 28444)

| ID | Сценарий и ожидаемый результат | Проверка |
| --- | --- | --- |
| TC-EDITOR-28444-01 | В поп-апе диаграмм названия согласованы с макетом и другими поп-апами; видимой типографической разницы нет. | Авто: `test_editor_stable_contracts.py` + визуальная сверка Figma  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-28444-02 | Информационный поп-ап 3D открыт без смещения блоков, предупреждения и кнопки. | Авто: `test_editor_stable_contracts.py` + визуальная сверка Figma  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-28444-03 | Иконка токенов сохраняет видимый размер во время появления, загрузки и после reload. | Ручная проверка перехода; наблюдение 20×20 во всех трёх состояниях  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-28444-04 | Правая панель выбранного изображения показывает заголовок, секции и нижние поля; Manrope и начертание соответствуют макету. | Авто: `test_template_image_settings_typography`; ручная визуальная приёмка без pixel-perfect допуска  Пробел покрытия: **PARTIAL_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |
| TC-EDITOR-28444-05 | При масштабах 90% и 108% ресайзеры выбранного объекта видимы и не перекрывают его плавающую панель. | Ручная проверка на stage  Пробел покрытия: **AUTOMATION_GAP**; [разбор и условие закрытия](../gaps/automation-reconciliation-plan.md). <br>automation_decision: user<br>automation_decision_owner: Игорь Пугачёв<br>automation_decision_source: пользовательская директива 2026-12-10: автоматизировать разбор без ручного отбора<br>automation_decision_trigger: появление постоянного автотеста или возврат функционала в QA-scope |

Зачёркнутый пункт «5. Заменить» не входит в действующие требования 28444. Общая стабилизация UI выполняется отдельно, без превращения этой задачи в пиксельную приёмку всего редактора.

### TC-EDITOR-TEXT-AI-LANGUAGE-POPOVER-001

- Предусловия: авторизованный пользователь открыл disposable presentation и выделил текстовый блок.
- Шаги: открыть T*, перейти к переводу, открыть выбор языка; проверить поиск в другом регистре; выбрать язык.
- Ожидаемый результат: основная панель текста остаётся видимой, T* активно; компактный список языков заменяет вложенное AI-меню, центрирован относительно T*, не выходит за viewport и показывает не более семи строк при высоте 305 px; поиск регистронезависим; после выбора список и AI-popover закрываются.
- Автоматизация: `tests/ui/test_editor_text_blocks.py::test_editor_text_ai_language_picker_is_anchored_and_compact[chromium]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_ai_language_picker_stays_inside_desktop_viewport[chromium-viewport0]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_ai_language_picker_stays_inside_desktop_viewport[chromium-viewport1]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_ai_button_active_state_matches_design[chromium]`, `tests/ui/test_editor_text_blocks.py::test_editor_text_ai_language_search_and_selection_close_popovers[chromium]`.
- Visual oracle: Figma frame `3017:46902`; приёмка не pixel-perfect, обязательны структура, привязка, компактность и viewport containment.
- Статус: `PASS / ACCEPTED` на Editor frontend `e70acfd41`.

## Трассировка44 требований после атомарного разбиения

[Построчная сверка](../gaps/requirements-without-scenarios-reconciliation.md) связывает
каждое current требование со сценарием в coverage-ledger и существующим кейсом
этого каталога либо принятой функциональной страницы. У38 атомарных детей
сохранён родительский кейс/отдельный кейс нумерации; подтверждённый scope
каждого child и недостающие assertions перечислены отдельно. Старые пометки
characterization/«oracle требует product acceptance» в исторической таблице
не отменяют ACCEPT/SPLIT product-requirement-acceptance 2026-08-13; они также
не доказывают автоматизацию новых атомарных требований.

Пять требований имеют достаточные source-проверки в действующем объёме,25 —
частичные.12 automation gaps,1 oracle gap и1 testability gap не имеют
подтверждённого целевого node. Полная автоматизация всей родительской семьи
не выводится из одного её дочернего node; исторические FAIL/xfail сохраняются.

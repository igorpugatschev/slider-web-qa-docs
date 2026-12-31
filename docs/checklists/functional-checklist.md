# Полный функциональный чек-лист — Slider AI

```yaml
freshness_status: accepted
freshness_provenance: source, last_verified and acceptance_gate metadata in this block
owner_role: QA/SDET Coverage Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: accepted functional checks and QA knowledge ledger
last_verified: 2026-07-24
acceptance_gate: user-approved task-level acceptance and known-issue decision, 2026-07-24
socraticode_baseline: "slider-qa-docs main@4212eed pre-change index green, 266 chunks; post-change QA DOCS CHECK PASS"
test_surface: product functional checklist and automation status
manual_gap: offline media требует retest; group-gradient и template UI flows требуют permanent automation
```

> **Дата:** 2026-04-07
> **Версия:** 2.0 (обновлено после Волны 3 — новые API)
> **Автор:** QA Team
> **Статус:** Актуален

> **Stage evidence 2026-05-21:** olddev отвечает `HTTP/2 200`; Socraticode
> green по всем 5 product repos; текущий docs-first аудит требует синхронизации
> checklist после обновления reverse-engineering docs и TC/test-data.

### Обозначения колонки «Автотест»

| Значок | Значение |
|--------|----------|
| ✅ | Покрыт автотестом |
| ⚠️ xfail | Автотест есть, помечен как ожидаемый баг (xfail) — баг НЕ исправлен |
| 🔸 | Частично покрыт (тест есть, но эндпоинт возвращает 404/501 — функционал не реализован на бэкенде) |
| — | Не покрыт автотестом |

---

## Содержание

1. [Авторизация и регистрация](#1-авторизация-и-регистрация)
2. [Профиль пользователя](#2-профиль-пользователя)
3. [Dashboard — Презентации](#3-dashboard--презентации)
4. [Шаблоны](#4-шаблоны)
5. [PPTX конвертация](#5-pptx-конвертация)
6. [Экспорт презентаций](#6-экспорт-презентаций)
7. [Шеринг и совместный доступ](#7-шеринг-и-совместный-доступ)
8. [Управление слайдами](#8-управление-слайдами)
9. [Команды](#9-команды)
10. [Платежи и подписки](#10-платежи-и-подписки)
11. [AI интеграции](#11-ai-интеграции)
12. [Уведомления](#12-уведомления)
13. [Роли и права](#13-роли-и-права)
14. [Шрифты](#14-шрифты)
15. [История и аудит](#15-история-и-аудит)
16. [Аналитика просмотров](#16-аналитика-просмотров)
17. [Поддержка](#17-поддержка)
18. [Безопасность](#18-безопасность)
19. [Landing — UI](#19-landing--ui)
20. [Dashboard — UI](#20-dashboard--ui)
21. [Редактор — UI](#21-редактор--ui)
22. [Health Check (Smoke)](#22-health-check-smoke)
23. [Blog API](#23-blog-api)
24. [Новости (Monolith)](#24-новости-monolith)
25. [Опросы](#25-опросы)
26. [Уроки](#26-уроки)
27. [E2E сквозные сценарии](#27-e2e-сквозные-сценарии)
28. [Версии презентаций](#28-версии-презентаций-ver)

---

## 1. Авторизация и регистрация

### 1.1 Вход по email/пароль (POST /api/v1/auth/login)

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AUTH-001 | Вход с валидным email и паролем → 200, получены access_token и refresh_token | Позитивный | P0 | API | ✅ `tests/test_auth.py::test_auth_login_success` |
| AUTH-002 | Вход с неверным паролем → 401 с сообщением об ошибке | Негативный | P0 | API | ✅ `tests/test_auth.py::test_auth_login_invalid_credentials[wrong_password]` |
| AUTH-003 | Вход с несуществующим email → 401 | Негативный | P0 | API | ✅ `tests/test_auth.py::test_auth_login_invalid_credentials[wrong_email]` |
| AUTH-004 | Вход с невалидным форматом email → 422 Validation Error | Негативный | P1 | API | ✅ `tests/test_auth.py::test_auth_login_validation_error[invalid_email]` |
| AUTH-005 | Вход с пустым полем password → 422 Validation Error | Негативный | P1 | API | ✅ `tests/test_auth.py::test_auth_login_validation_error[empty_password]` |
| AUTH-006 | Вход без поля email в body → 422 | Негативный | P1 | API | ✅ `tests/test_auth.py::test_auth_login_validation_error[missing_email]` |
| AUTH-007 | Вход без поля password в body → 422 | Негативный | P1 | API | ✅ `tests/test_auth.py::test_auth_login_validation_error[missing_password]` |
| AUTH-008 | Вход с пустым body → 422 | Негативный | P1 | API | ✅ `tests/test_auth.py::test_auth_login_validation_error[empty_body]` |
| AUTH-009 | Вход с email содержащим пробелы → 422 | Граничный | P2 | API | ✅ `tests/test_auth_extended.py::test_auth_login_boundary_email[email_with_space]` |
| AUTH-010 | Вход с email максимальной длины (254 символа) → корректная обработка | Граничный | P2 | API | ✅ `tests/test_auth_extended.py::test_auth_login_boundary_email[email_254_chars]` |

### 1.2 Обновление токена (POST /api/v1/auth/refresh)

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AUTH-011 | Refresh с валидным refresh_token → 200, новый access_token | Позитивный | P0 | API | ✅ `tests/test_auth_refresh.py::test_auth_refresh_token` |
| AUTH-012 | Новый access_token отличается от старого | Позитивный | P0 | API | ✅ `tests/test_auth_refresh.py::test_auth_refresh_token` |
| AUTH-013 | Refresh с невалидным refresh_token → 401 | Негативный | P0 | API | ✅ `tests/test_auth_extended.py::test_auth_refresh_invalid_token` |
| AUTH-014 | Refresh с истекшим refresh_token → 401 | Негативный | P1 | API | ✅ `tests/test_auth_extended.py::test_auth_refresh_expired_token` |
| AUTH-015 | Refresh без body → 422 | Негативный | P1 | API | ✅ `tests/test_auth_extended.py::test_auth_refresh_empty_body` |

### 1.3 Проверка Bearer token на защищённом API

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AUTH-016 | `GET /api/v1/dashboard/presentation` с валидным Bearer token → 200 | Позитивный | P0 | API | ✅ `tests/test_auth_extended.py::test_auth_check_valid_token` |
| AUTH-017 | `GET /api/v1/dashboard/presentation` без заголовка Authorization → 401 | Негативный | P0 | API | ✅ `tests/test_auth_extended.py::test_auth_check_no_header` |
| AUTH-018 | `GET /api/v1/dashboard/presentation` с повреждённым JWT → 401 | Негативный | P0 | API | ✅ `tests/test_auth_extended.py::test_auth_check_corrupted_jwt` |
| AUTH-019 | `GET /api/v1/dashboard/presentation` с истекшим access_token → 401 | Негативный | P1 | API | ✅ `tests/test_auth_extended.py::test_auth_check_expired_jwt` |
| AUTH-020 | `GET /api/v1/dashboard/presentation` с модифицированным payload JWT → 401 | Негативный | P1 | API | ✅ `tests/test_auth_extended.py::test_auth_check_modified_jwt` |

### 1.4 OAuth авторизация

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AUTH-021 | Google OAuth: инициация GET /login/google → редирект на accounts.google.com | Позитивный | P1 | API | ✅ `tests/test_auth_verify_logout.py::test_oauth_initiation[google]` |
| AUTH-022 | Google OAuth: callback /callback/google → регистрация нового пользователя | Позитивный | P1 | UI | — |
| AUTH-023 | Google OAuth: callback → вход существующего пользователя | Позитивный | P1 | UI | — |
| AUTH-024 | VK OAuth: инициация GET /login/vk → редирект на oauth.vk.com | Позитивный | P1 | API | ✅ `tests/test_auth_verify_logout.py::test_oauth_initiation[vk]` |
| AUTH-025 | VK OAuth: callback /callback/vk → вход | Позитивный | P1 | UI | — |
| AUTH-026 | Yandex OAuth: инициация GET /login/yandex → редирект на oauth.yandex.ru | Позитивный | P1 | API | ✅ `tests/test_auth_verify_logout.py::test_oauth_initiation[yandex]` |
| AUTH-027 | Yandex OAuth: callback /callback/yandex → вход | Позитивный | P1 | UI | — |
| AUTH-028 | OAuth callback с невалидным state → ошибка | Негативный | P2 | API | ✅ `tests/test_auth_verify_logout.py::test_oauth_complete_invalid_state` |

### 1.5 Регистрация

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AUTH-029 | Регистрация с валидными данными (name, email, password, капча) → аккаунт создан, JWT получен | Позитивный | P0 | UI | — |
| AUTH-030 | Регистрация с дубликатом email → ошибка "Email уже зарегистрирован" | Негативный | P0 | UI | — |
| AUTH-031 | Регистрация с невалидным email → ошибка валидации | Негативный | P1 | UI | — |
| AUTH-032 | Регистрация с коротким паролем (< 6 символов) → ошибка | Негативный | P1 | API | ✅ `tests/test_auth_verify_logout.py::test_auth_register_short_password` |
| AUTH-033 | Регистрация без заполнения капчи → ошибка | Негативный | P1 | API | ✅ `tests/test_auth_verify_logout.py::test_auth_register_captcha` |
| AUTH-034 | Регистрация с пустым именем → ошибка | Негативный | P1 | UI | — |

### 1.6 Восстановление пароля

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AUTH-035 | Запрос восстановления с валидным email → письмо отправлено | Позитивный | P1 | UI | — |
| AUTH-036 | Запрос восстановления с несуществующим email → корректная обработка (без раскрытия) | Негативный | P1 | UI | — |
| AUTH-037 | Переход по ссылке из письма → форма нового пароля | Позитивный | P1 | UI | — |
| AUTH-038 | Установка нового пароля → успех, /auth/reset_success | Позитивный | P1 | UI | — |
| AUTH-039 | Повторное использование ссылки сброса → ошибка | Негативный | P2 | UI | — |

### 1.7 Выход

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AUTH-040 | Logout → сервер принимает запрос выхода | Позитивный | P0 | API | ✅ `tests/test_auth_verify_logout.py::test_auth_logout` |
| AUTH-041 | После logout старый access_token гарантированно отклоняется | Позитивный | P0 | API | — Требуется уточнение product contract; текущий `tests/test_auth_verify_logout.py::test_auth_logout` фиксирует допустимые ответы, но не делает строгий gate |

---

## 2. Профиль пользователя

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| USER-001 | GET /api/v1/user → 200, JSON с email, name, license, tokens, avatar, cards | Позитивный | P0 | API | ✅ `tests/test_user.py::test_get_user_profile_success` |
| USER-002 | GET /api/v1/user без авторизации → 401 | Негативный | P0 | API | ✅ `tests/test_user_extended.py::test_get_user_profile_unauthorized` |
| USER-003 | PUT /api/v1/user: обновить имя → 200, имя изменено | Позитивный | P1 | API | ⚠️ xfail `tests/test_user_extended.py::test_update_user_name`: runtime возвращает `200`, но имя в профиле не меняется |
| USER-004 | PUT /api/v1/user: пустое имя → не `500`; строгая `422`-валидация требует product decision | Негативный | P1 | API | ✅ `tests/test_user_extended.py::test_update_user_empty_name` |
| USER-005 | PUT /api/v1/user: имя со спецсимволами `<script>alert(1)</script>` → экранирование или 422 | Негативный | P1 | API | ✅ `tests/test_user_extended.py::test_update_user_name_xss` |
| USER-006 | PUT /api/v1/user: обновить email → 200 или процесс подтверждения | Позитивный | P1 | API | ✅ `tests/test_user_extended.py::test_update_user_email` |
| USER-007 | PUT /api/v1/user: невалидный email → не `500`; строгая `422`-валидация требует product decision | Негативный | P1 | API | ✅ `tests/test_user_extended.py::test_update_user_invalid_email` |
| USER-008 | PUT /api/v1/user: обновить аватар (URL) → 200 | Позитивный | P2 | API | ✅ `tests/test_user_extended.py::test_update_user_avatar` |
| USER-009 | DELETE /api/v1/user → аккаунт удалён, токен инвалидирован | Позитивный | P1 | API | — |
| USER-010 | DELETE /api/v1/user без авторизации → 401 | Негативный | P1 | API | ✅ `tests/test_user_extended.py::test_delete_user_unauthorized` |

---

## 3. Dashboard — Презентации

### 3.1 Списки и пагинация

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| DASH-001 | GET /api/v1/dashboard/presentation (title=my) → список личных презентаций | Позитивный | P0 | API | ✅ `tests/test_dashboard.py::test_get_my_presentations` |
| DASH-002 | GET /api/v1/dashboard/presentation (title=team) → список командных презентаций | Позитивный | P0 | API | ✅ `tests/test_dashboard.py::test_get_team_presentations` |
| DASH-003 | GET /api/v1/dashboard/presentation (title=trash) → список удалённых | Позитивный | P0 | API | ✅ `tests/test_dashboard.py::test_get_trash_presentations` |
| DASH-004 | Пагинация: page=1, limit=12 → первая страница | Позитивный | P1 | API | ✅ `tests/test_dashboard_extended.py::test_dashboard_pagination_page1` |
| DASH-005 | Пагинация: page=2 → вторая страница (если есть) | Позитивный | P1 | API | ✅ `tests/test_dashboard_extended.py::test_dashboard_pagination_page2` |
| DASH-006 | Пагинация: page=9999 → пустой список | Граничный | P2 | API | ✅ `tests/test_dashboard_extended.py::test_dashboard_pagination_out_of_range` |
| DASH-007 | Без авторизации → 401 "Access is denied" | Негативный | P0 | API | ✅ `tests/test_dashboard.py::test_dashboard_unauthorized` |

### 3.2 Создание из шаблона

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| DASH-008 | Создание из шаблона 1765 (Lemon) → presentation_id, появление на дашборде | Позитивный | P0 | API | ✅ `tests/test_create_presentation.py::test_create_presentation_from_template_prepared_json[1765]` |
| DASH-009 | Создание из шаблона 1766 (Bright Business) | Позитивный | P0 | API | ✅ `tests/test_create_presentation.py::test_create_presentation_from_template_prepared_json[1766]` |
| DASH-010 | Создание из шаблона 1767 (Business Lemon) | Позитивный | P0 | API | ✅ `tests/test_create_presentation.py::test_create_presentation_from_template_prepared_json[1767]` |
| DASH-011 | Создание из шаблона 1768 (Prezi) | Позитивный | P0 | API | ✅ `tests/test_create_presentation.py::test_create_presentation_from_template_prepared_json[1768]` |
| DASH-012 | Создание из шаблона 1251 | Позитивный | P1 | API | ✅ `tests/test_create_presentation.py::test_create_presentation_from_template_prepared_json[1251]` |
| DASH-013 | Создание без JSON body → ошибка | Негативный | P1 | API | ✅ `tests/test_dashboard_extended.py::test_create_presentation_no_body` |

### 3.3 Переименование (POST /api/v1/presentation/rename)

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| DASH-014 | Переименование: title="Новое название" (валидное, < 50 символов) → 200 | Позитивный | P0 | API | ✅ `tests/test_rename_presentation.py::test_rename_presentation_dashboard_and_editor` |
| DASH-015 | Переименование: title="A" (1 символ — граница) → 200 | Граничный | P1 | API | ✅ `tests/test_presentation_name_length.py::test_rename_dashboard_valid[1_char-A]` |
| DASH-016 | Переименование: title="A"×50 (50 символов — граница) → 200 | Граничный | P1 | API | ✅ `tests/test_presentation_name_length.py::test_rename_dashboard_valid[50_chars-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA]` |
| DASH-017 | Переименование: title="A"×51 (51 символ — превышение) → 422 | Граничный | P0 | API | ✅ `tests/test_presentation_name_length.py::test_rename_dashboard_too_long[51_chars-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA]` |
| DASH-018 | Переименование: title="A"×100 → 422 | Негативный | P1 | API | ✅ `tests/test_presentation_name_length.py::test_rename_dashboard_too_long[100_chars-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA]` |
| DASH-019 | Переименование: title="" (пустая строка) → 422 | Негативный | P1 | API | ✅ `tests/test_dashboard_extended.py::test_rename_empty_title` |
| DASH-020 | Переименование: title=null → 422 | Негативный | P1 | API | ✅ `tests/test_presentation_name_length.py::test_rename_dashboard_invalid_type_should_be_422[null-None]` ~~БАГ-002 ИСПРАВЛЕН 2026-04-03~~ |
| DASH-021 | Переименование: title=12345 (число) → 422 | Негативный | P1 | API | ✅ `tests/test_presentation_name_length.py::test_rename_dashboard_invalid_type_should_be_422[number-123]` ~~БАГ-002 ИСПРАВЛЕН 2026-04-03~~ |
| DASH-022 | Переименование: title=[] (массив) → 422 | Негативный | P2 | API | ✅ `tests/test_presentation_name_length.py::test_rename_dashboard_invalid_type_should_be_422[array-name2]` ~~БАГ-002 ИСПРАВЛЕН 2026-04-03~~ |
| DASH-023 | XSS в title: `<script>alert('xss')</script>` → НЕ 500, данные экранированы | Негативный | P0 | API | ✅ `tests/test_security_xss.py::test_xss_in_rename_dashboard[${alert(1)}]` |
| DASH-024 | XSS в title: `<img src=x onerror=alert(1)>` → НЕ 500 | Негативный | P1 | API | ✅ `tests/test_security_xss.py::test_xss_in_rename_dashboard[${alert(1)}]` |
| DASH-025 | Переименование в редакторе: title > 50 символов → должно быть 422 | Негативный | P1 | API | ⚠️ xfail `tests/test_presentation_name_length.py::test_rename_editor_name_too_long_should_fail[51_chars-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA]`, `tests/test_presentation_name_length.py::test_rename_editor_name_too_long_should_fail[100_chars-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA]` **БАГ: 200** |

### 3.4 Дублирование (POST /api/v1/dashboard/presentation/duplicate)

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| DASH-026 | Дублирование без параметров → копия создана, duplicate_id != original_id | Позитивный | P0 | API | ✅ `tests/test_presentation_duplicate.py::test_duplicate_presentation` **NON-CURRENT** |
| DASH-027 | Дублирование с custom name: {"new_name": "Копия тест"} → имя совпадает | Позитивный | P1 | API | ✅ `tests/test_presentation_duplicate.py::test_duplicate_with_custom_name` **NON-CURRENT** |
| DASH-028 | Дублирование сохраняет количество слайдов | Позитивный | P1 | API | ✅ `tests/test_presentation_duplicate.py::test_duplicate_preserves_structure` **NON-CURRENT** |
| DASH-029 | Дублирование создаёт независимую копию (изменение оригинала ≠ дубликат) | Позитивный | P1 | API | ✅ `tests/test_presentation_duplicate.py::test_duplicate_independent_copy` **NON-CURRENT** |
| DASH-030 | Дублирование из корзины → ожидаем ошибку | Негативный | P1 | API | ✅ `tests/test_presentation_duplicate.py::test_duplicate_from_trash` **NON-CURRENT** |
| DASH-031 | Дублирование без авторизации → 401 | Негативный | P0 | API | ✅ `tests/test_presentation_duplicate.py::test_duplicate_unauthorized` **NON-CURRENT** |
| DASH-032 | Дублирование несуществующей ID=999999 → 404/422 | Негативный | P1 | API | ✅ `tests/test_presentation_duplicate.py::test_duplicate_nonexistent` **NON-CURRENT** |

### 3.5 Удаление и восстановление

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| DASH-033 | DELETE /api/v1/dashboard/presentation/{id} → мягкое удаление (презентация в корзине) | Позитивный | P0 | API | ✅ `tests/test_delete_presentation.py::test_delete_presentation_moves_to_trash` |
| DASH-034 | Проверка: после DELETE презентация исчезает из списка "my" | Позитивный | P0 | API | ✅ `tests/test_delete_presentation.py::test_delete_presentation_moves_to_trash` (в составе теста) |
| DASH-035 | Проверка: после DELETE презентация появляется в списке "trash" | Позитивный | P0 | API | ✅ `tests/test_delete_presentation.py::test_delete_presentation_moves_to_trash` (в составе теста) |
| DASH-036 | PUT /api/v1/dashboard/presentation/{id} (восстановление) → возвращение на дашборд | Позитивный | P0 | API | ✅ `tests/test_dashboard.py::test_restore_presentation` |
| DASH-037 | DELETE несуществующей ID → 404/422 | Негативный | P1 | API | ✅ `tests/test_dashboard_extended.py::test_delete_nonexistent_presentation` |

### 3.6 Превью

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| DASH-038 | GET /api/v1/preview-{id} → данные превью (src, title, cover) | Позитивный | P1 | API | ✅ `tests/test_dashboard.py::test_preview_presentation` |
| DASH-039 | Превью несуществующей ID → 404 | Негативный | P1 | API | ✅ `tests/test_dashboard_extended.py::test_preview_nonexistent_presentation` |
| DASH-040 | Превью чужой презентации → 403/404 | Негативный | P1 | API | — |

---

## 4. Шаблоны

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| TMPL-001 | GET /api/v3/animated-powerpoint-templates → список шаблонов | Позитивный | P0 | API | ✅ `tests/test_templates.py::test_get_public_templates` |
| TMPL-002 | Пагинация: page=1, limit=10 → первые 10 шаблонов | Позитивный | P1 | API | ✅ `tests/test_templates.py::test_templates_pagination` |
| TMPL-003 | GET /api/v3/animated-powerpoint-template/{id} → данные шаблона | Позитивный | P0 | API | ✅ `tests/test_templates.py::test_get_template_by_id` |
| TMPL-004 | Несуществующий шаблон ID=999999 → 404 | Негативный | P1 | API | ✅ `tests/test_templates.py::test_get_nonexistent_template` |
| TMPL-005 | GET /api/v1/dashboard/templates (личные шаблоны) → список | Позитивный | P1 | API | ✅ `tests/test_dashboard.py::test_get_my_templates` |
| TMPL-006 | Переименование шаблона POST /api/v1/template/rename → 200 | Позитивный | P1 | API | ⚠️ частично `tests/test_templates_extended.py::test_rename_template_with_data` |
| TMPL-007 | Удаление шаблона → удалён | Позитивный | P1 | API | — |
| TMPL-008 | Отправка шаблона в команду POST /api/v1/team/add_team_pres → 200 | Позитивный | P2 | API | — |
| TMPL-009 | Без авторизации → 401 | Негативный | P0 | API | ✅ `tests/test_templates.py::test_templates_unauthorized`, `tests/test_templates_extended.py::test_rename_template_unauthorized` |
| TMPL-010 | Пагинация: page=9999 → пустой список | Граничный | P2 | API | ✅ `tests/test_templates.py::test_templates_pagination_out_of_range`, `tests/test_templates.py::test_templates_pagination_pages_do_not_overlap` |

---

## 5. PPTX конвертация

Source evidence 2026-06-23: `pptx-converter-service` обслуживает маршруты
`/api/convert`, `/api/status`, `/api/confirm-read`; на Slider AI стенде
`slider-autotests` использует внешний префикс `/pptx_to_web/api/*`. Контракт зависит
от Bearer token, binary PPTX body, `Content-Type:
application/vnd.openxmlformats-officedocument.presentationml.presentation` и
заголовка `x-upload-uid` для status/confirm-read. Runtime state хранится в
Redis: `not-found`/`outdated` возвращаются как `404`, successful result живёт
около 10 минут, обычный processing status -- около 5 минут.

### 5.1 Загрузка (POST /pptx_to_web/api/convert)

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| PPTX-001 | Загрузка валидного small.pptx с x-title → 200, uid получен | Позитивный | P0 | API | ✅ `tests/test_pptx_convert.py::test_pptx_convert_valid[small.pptx]` |
| PPTX-002 | Загрузка валидного medium.pptx → 200, uid получен | Позитивный | P0 | API | ✅ `tests/test_pptx_convert.py::test_pptx_convert_valid[medium.pptx]` |
| PPTX-003 | Загрузка валидного dummy.pptx → 200, uid получен | Позитивный | P1 | API | ✅ `tests/test_pptx_convert.py::test_pptx_convert_valid[dummy.pptx]` |
| PPTX-004 | Загрузка повреждённого corrupted_tiny.pptx → ошибка (200 с error или 400/502) | Негативный | P0 | API | ✅ `tests/test_pptx_convert.py::test_pptx_convert_invalid[corrupted_tiny.pptx-\u041d\u0435\u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u044b\u0439 \u0444\u043e\u0440\u043c\u0430\u0442 \u0444\u0430\u0439\u043b\u0430]` |
| PPTX-005 | Загрузка фейкового файла (текст с .pptx расширением) → ошибка | Негативный | P1 | API | ✅ `tests/test_pptx_convert_extended.py::test_pptx_convert_fake_file` |
| PPTX-006 | Загрузка пустого файла → ошибка | Негативный | P1 | API | ✅ `tests/test_pptx_convert_boundary.py::test_pptx_convert_empty_file` |
| PPTX-007 | Загрузка без заголовка x-title → 200, title сгенерирован автоматически | Позитивный | P1 | API | ✅ `tests/test_pptx_convert_extended.py::test_pptx_convert_missing_x_title` |
| PPTX-008 | Загрузка без авторизации → 401 | Негативный | P0 | API | ✅ `tests/test_pptx_convert_extended.py::test_pptx_convert_no_auth` |
| PPTX-009 | Двойная загрузка одного файла → разные uid | Позитивный | P2 | API | ✅ `tests/test_pptx_convert_extended.py::test_pptx_upload_same_file_twice` |

### 5.2 Статус (GET /pptx_to_web/api/status)

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| PPTX-010 | Polling с валидным uid → status: pending → processing → done, при `done` есть минимальная структура serialized `data.content.slides` | Позитивный | P0 | API | ✅ `tests/test_pptx_convert.py::test_pptx_convert_valid[small.pptx]`, `tests/test_pptx_convert.py::test_pptx_convert_valid[dummy.pptx]`, `tests/test_pptx_convert.py::test_pptx_convert_valid[medium.pptx]`, `tests/test_pptx_convert.py::test_pptx_convert_invalid[corrupted_tiny.pptx-\u041d\u0435\u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u044b\u0439 \u0444\u043e\u0440\u043c\u0430\u0442 \u0444\u0430\u0439\u043b\u0430]` (через `wait_for_conversion_complete`) |
| PPTX-011 | Polling с несуществующим uid → status: not-found или 404 | Негативный | P1 | API | ✅ `tests/test_pptx_convert_extended.py::test_pptx_status_nonexistent_uid` |
| PPTX-012 | Polling без заголовка x-upload-uid → 400/422 | Негативный | P1 | API | ✅ `tests/test_pptx_convert_extended.py::test_pptx_status_missing_uid` |
| PPTX-013 | Polling с чужим uid → изоляция (не видит чужие данные) | Негативный | P1 | API | ✅ `tests/test_pptx_convert_extended.py::test_pptx_status_other_user_uid` |
| PPTX-017 | Polling без Authorization, но с `x-upload-uid` → 400 validation error по `Authorization` | Негативный | P0 | API | ✅ `tests/test_pptx_convert_extended.py::test_pptx_status_no_auth` |

### 5.3 Подтверждение (POST /pptx_to_web/api/confirm-read)

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| PPTX-014 | Confirm-read с валидным uid → 200 | Позитивный | P0 | API | ✅ `tests/test_pptx_convert.py::test_pptx_convert_valid[small.pptx]`, `tests/test_pptx_convert.py::test_pptx_convert_valid[dummy.pptx]`, `tests/test_pptx_convert.py::test_pptx_convert_valid[medium.pptx]`, `tests/test_pptx_convert.py::test_pptx_convert_invalid[corrupted_tiny.pptx-\u041d\u0435\u043a\u043e\u0440\u0440\u0435\u043a\u0442\u043d\u044b\u0439 \u0444\u043e\u0440\u043c\u0430\u0442 \u0444\u0430\u0439\u043b\u0430]` (в составе полного цикла) |
| PPTX-015 | Confirm-read с несуществующим uid → 200 (идемпотентность) или 404 | Негативный | P1 | API | ✅ `tests/test_pptx_convert_extended.py::test_pptx_confirm_nonexistent_uid` |
| PPTX-016 | Повторный confirm-read → корректная обработка | Граничный | P2 | API | ✅ `tests/test_pptx_convert_boundary.py::test_pptx_confirm_read_repeated` |
| PPTX-018 | Confirm-read без Authorization, но с `x-upload-uid` → 400 validation error по `Authorization` | Негативный | P0 | API | ✅ `tests/test_pptx_convert_extended.py::test_pptx_confirm_no_auth` |

---

## 6. Экспорт презентаций

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| EXP-001 | Экспорт в PPTX → export_id получен | Позитивный | P0 | API | 🔸 `tests/test_presentation_export.py::test_export_to_pptx` **NON-CURRENT** |
| EXP-002 | Статус экспорта → pending/processing/completed/failed | Позитивный | P0 | API | 🔸 `tests/test_presentation_export.py::test_export_pptx_status` **NON-CURRENT** |
| EXP-003 | Скачивание файла при status=completed → файл > 0 байт | Позитивный | P0 | API | 🔸 `tests/test_presentation_export.py::test_export_download` **NON-CURRENT** |
| EXP-004 | Экспорт в PDF → export_id | Позитивный | P0 | API | 🔸 `tests/test_presentation_export.py::test_export_to_pdf` **NON-CURRENT** |
| EXP-005 | Экспорт в PNG с указанием slide_id → export_id | Позитивный | P1 | API | 🔸 `tests/test_presentation_export.py::test_export_to_png` **NON-CURRENT** |
| EXP-006 | Экспорт большой презентации (таймаут 10с) → корректная обработка | Граничный | P1 | API | 🔸 `tests/test_presentation_export.py::test_export_pdf_large` **NON-CURRENT** |
| EXP-007 | Отмена экспорта POST .../cancel → отменён | Позитивный | P2 | API | 🔸 `tests/test_presentation_export.py::test_export_cancel` **NON-CURRENT** |
| EXP-008 | Экспорт без авторизации → 401 | Негативный | P0 | API | ✅ `tests/test_presentation_export.py::test_export_unauthorized` **NON-CURRENT** |
| EXP-009 | Экспорт несуществующей презентации → 404/422 | Негативный | P1 | API | ✅ `tests/test_presentation_export.py::test_export_nonexistent` **NON-CURRENT** |
| EXP-010 | Экспорт с невалидным форматом ("docx") → 400/422 | Негативный | P1 | API | ✅ `tests/test_presentation_export.py::test_export_invalid_format` **NON-CURRENT** |
| EXP-011 | Экспорт пустой презентации → корректная обработка | Граничный | P2 | API | 🔸 `tests/test_presentation_export.py::test_export_empty_presentation` **NON-CURRENT** |
| EXP-012 | Free + NO_TEAM: export controls отсутствуют в UI | Негативный | P2 | UI | ⚠️ точный UI absence gate отсутствует; accepted Business-team membership требует отдельной effective-context ветки; bodyless API 500 сохранён только как retracted/unconfirmed BE-T10 observation |

---

## 7. Шеринг и совместный доступ

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| SHR-001 | Создание ссылки для просмотра (access_type=view) → share_link | Позитивный | P0 | API | ⚠️ skip-prone: `tests/test_sharing_cross_account.py::test_share_create_view_link` + `tests/test_presentation_sharing.py::test_share_create_link` **NON-CURRENT** |
| SHR-002 | Создание ссылки для редактирования (access_type=edit) → share_link | Позитивный | P1 | API | ⚠️ частично: `tests/test_presentation_sharing.py::test_share_create_edit_link` + `tests/test_sharing_cross_account.py::test_share_create_edit_link` **NON-CURRENT** |
| SHR-003 | Доступ по ссылке просмотра → презентация отображается | Позитивный | P0 | UI | ⚠️ частично: `tests/test_sharing_cross_account.py::test_share_access_by_link`; legacy `tests/test_presentation_sharing.py::test_share_view_access` всегда skip **NON-CURRENT** |
| SHR-004 | Отзыв доступа DELETE → ссылка перестаёт работать | Позитивный | P0 | API | ⚠️ частично: `tests/test_presentation_sharing.py::test_share_revoke_access` + `tests/test_sharing_cross_account.py::test_share_revoke_link` **NON-CURRENT** |
| SHR-005 | Email приглашение с валидным email → 200 | Позитивный | P1 | API | ⚠️ частично: `tests/test_presentation_sharing.py::test_share_email_invite` + `tests/test_sharing_cross_account.py::test_share_invite_real_user` **NON-CURRENT** |
| SHR-006 | Email приглашение с невалидным email → 422 | Негативный | P1 | API | ⚠️ skip-prone: `tests/test_presentation_sharing.py::test_share_email_invite_invalid` **NON-CURRENT** |
| SHR-007 | Список соавторов GET → массив collaborators | Позитивный | P1 | API | ⚠️ частично: `tests/test_presentation_sharing.py::test_share_get_collaborators` + `tests/test_sharing_cross_account.py::test_share_collaborators_list_after_invite` **NON-CURRENT** |
| SHR-008 | Изменение прав соавтора PUT → права обновлены | Позитивный | P1 | API | ⚠️ частично: `tests/test_presentation_sharing.py::test_share_permissions_change` + `tests/test_sharing_cross_account.py::test_share_change_permissions` **NON-CURRENT** |
| SHR-009 | Шеринг без авторизации → 401 | Негативный | P0 | API | ⚠️ skip-prone: `tests/test_presentation_sharing.py::test_share_unauthorized` + `tests/test_sharing_cross_account.py::test_share_unauthorized` **NON-CURRENT** |
| SHR-010 | Шеринг несуществующей презентации → 404/422 | Негативный | P1 | API | ✅ `tests/test_presentation_sharing.py::test_share_nonexistent_presentation` + `tests/test_sharing_cross_account.py::test_share_nonexistent_presentation` **NON-CURRENT** |
| SHR-011 | Шеринг презентации из корзины → 403/422 | Негативный | P1 | API | ⚠️ частично: `tests/test_presentation_sharing.py::test_share_trashed_presentation` **NON-CURRENT** |

---

## 8. Управление слайдами

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| SLD-001 | Добавление пустого слайда → slide_id, position | Позитивный | P0 | API | ⚠️ skip-prone: `tests/test_slide_management.py::test_add_slide` **NON-CURRENT** |
| SLD-002 | Добавление слайда с элементами (text, image, shape) → элементы сохранены | Позитивный | P1 | API | ⚠️ skip-prone: `tests/test_slide_management.py::test_add_slide_with_elements` **NON-CURRENT** |
| SLD-003 | Добавление на позицию 0 (начало) → слайд первый | Позитивный | P1 | API | ⚠️ skip-prone: `tests/test_slide_management.py::test_add_slide_at_position` **NON-CURRENT** |
| SLD-004 | Удаление слайда DELETE → слайд удалён | Позитивный | P0 | API | ⚠️ skip-prone: `tests/test_slide_management.py::test_delete_slide` **NON-CURRENT** |
| SLD-005 | Дублирование слайда → duplicate_slide_id, position | Позитивный | P0 | API | ⚠️ skip-prone: `tests/test_slide_management.py::test_duplicate_slide` **NON-CURRENT** |
| SLD-006 | Перемещение слайда (reorder) PUT → new_position | Позитивный | P1 | API | ⚠️ skip-prone: `tests/test_slide_management.py::test_move_slide_reorder` **NON-CURRENT** |
| SLD-007 | Список слайдов GET → total_slides, data[] | Позитивный | P0 | API | ⚠️ skip-prone: `tests/test_slide_management.py::test_get_slides_list` **NON-CURRENT** |
| SLD-008 | Без авторизации → 401 | Негативный | P0 | API | ⚠️ skip-prone: `tests/test_slide_management.py::test_add_slide_unauthorized` **NON-CURRENT** |
| SLD-009 | Несуществующая презентация → 404/422 | Негативный | P1 | API | ✅ `tests/test_slide_management.py::test_add_slide_nonexistent_presentation` **NON-CURRENT** |
| SLD-010 | Слайд чужой презентации → 403/404 | Негативный | P1 | API | ⚠️ skip-prone: `tests/test_slide_management.py::test_delete_slide_other_presentation` **NON-CURRENT** |
| SLD-011 | Лимит слайдов (попытка создать 201+) → 422 при достижении лимита | Граничный | P2 | API | ⚠️ частично: `tests/test_slide_management.py::test_slide_limit` **NON-CURRENT** |

---

## 9. Команды

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| TEAM-001 | GET /api/v1/team/my_team → список участников с пагинацией | Позитивный | P0 | API | ⚠️ skip-prone: `tests/test_team.py::test_team_list_success` |
| TEAM-002 | Приглашение по email POST /api/v1/team/add → 200 | Позитивный | P0 | API | ⚠️ skip-prone: `tests/test_team.py::test_team_invite_member` |
| TEAM-003 | Приглашение с невалидным email → ошибка | Негативный | P1 | API | ⚠️ skip-prone: `tests/test_team.py::test_team_invite_invalid_email[empty]` (5 кейсов) |
| TEAM-004 | Самоприглашение (свой email) → success=false | Негативный | P1 | API | ⚠️ skip-prone: `tests/test_team.py::test_team_invite_self` |
| TEAM-005 | Приглашение уже существующего участника → ошибка | Негативный | P1 | API | ⚠️ частично: `tests/test_team_pptx_health_new.py::test_team_add_existing` |
| TEAM-006 | Удаление участника DELETE /api/v1/team/member/{id} → 200 | Позитивный | P1 | API | — |
| TEAM-007 | Удаление несуществующего участника → ошибка | Негативный | P2 | API | — |
| TEAM-008 | Пагинация списка команды | Граничный | P1 | API | ⚠️ skip-prone: `tests/test_team.py::test_team_list_pagination` |
| TEAM-009 | Список команды второго аккаунта (free_user) | Позитивный | P1 | API | ⚠️ частично: `tests/test_team.py::test_team_list_second_account` |
| TEAM-010 | Без авторизации → 401 | Негативный | P0 | API | ✅ `tests/test_team.py::test_team_invite_unauthorized` + `tests/test_team.py::test_team_list_unauthorized` |
| TEAM-011 | Время ответа /team/my_team < 10 сек | Производительность | P2 | API | ⚠️ skip-prone: `tests/test_team.py::test_team_response_time` |

---

## 10. Платежи и подписки

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| PAY-001 | GET /api/v1/payment/price → список лицензий с ценами | Позитивный | P0 | API | ✅ `tests/test_payments_basic.py::test_get_payment_prices` |
| PAY-002 | Инициация платежа GET /api/pay_link_creditcard → редирект на Tinkoff | Позитивный | P0 | API | ⚠️ частично: `tests/test_payments_extended.py::test_get_pay_link_with_auth` + `tests/test_payments_extended.py::test_get_pay_link_business` |
| PAY-003 | IPN callback POST /api/ipn_tinkoff_payment: успешная оплата → лицензия обновлена | Позитивный | P0 | API | — |
| PAY-004 | IPN callback: неуспешная оплата → лицензия не изменена | Негативный | P1 | API | — |
| PAY-005 | IPN callback: дубликат → идемпотентность | Граничный | P2 | API | — |
| PAY-006 | Промокод валидный POST /api/v1/promocode → скидка применена | Позитивный | P0 | API | — |
| PAY-007 | Промокод невалидный → ошибка | Негативный | P1 | API | ⚠️ частично: `tests/test_payments_basic.py::test_promocode_invalid` |
| PAY-008 | Промокод истекший → ошибка | Негативный | P1 | API | — |
| PAY-009 | Промокод уже использованный → ошибка | Негативный | P1 | API | — |
| PAY-010 | Промокод пустой "" → 422 | Негативный | P1 | API | ⚠️ частично: `tests/test_payments_basic.py::test_promocode_empty` |
| PAY-011 | Отмена подписки DELETE /api/v1/subscription → подписка отменена | Позитивный | P1 | API | ⚠️ частично: `tests/test_payments_extended.py::test_cancel_subscription` |
| PAY-012 | Без авторизации → 401 | Негативный | P0 | API | ✅ `tests/test_payments_basic.py::test_payment_protected_endpoints_unauthorized[post-/api/v1/promocode-json_body0]`, `tests/test_payments_basic.py::test_payment_protected_endpoints_unauthorized[delete-/api/v1/subscription-None]` + `tests/test_payments_extended.py::test_cancel_subscription_unauthorized` |

---

## 11. AI интеграции

> Проверка 2026-06-04: раздел содержит исторические дубли `AI-007..AI-012` между
> GigaChat/LLM/Yandex.Art/token-блоками. До отдельной нормализации ID ниже
> оставлены исходные номера, а фактическая сила покрытия указана в колонке
> `Автотест`.

### 11.1 GigaChat

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AI-001 | GET /api/tokens → баланс токенов | Позитивный | P2 | API | ✅ `tests/test_auth_token_contracts.py::test_tokens_response_new_format`; ⚠️ smoke `tests/test_gigachat_ai.py::test_get_ai_token_balance` |
| AI-002 | POST /api/v2/gigachat: генерация текста с промптом | Позитивный | P2 | API | ⚠️ частично: `tests/test_gigachat_ai.py::test_gigachat_valid_prompt` принимает `200/422` без проверки текста |
| AI-003 | POST /api/v2/gigachat/chat: пустой промпт → 200 (генерирует по умолчанию) | Уязвимость | P2 | API | ⚠️ `tests/test_gigachat_ai.py::test_gigachat_empty_prompt` |
| AI-004 | POST /api/v1/gigachat/files: загрузка файла → file_id | Позитивный | P2 | API | — |
| AI-005 | GET /api/v1/gigachat/files → список файлов | Позитивный | P2 | API | ⚠️ частично: `tests/test_gigachat_ai.py::test_gigachat_list_files` принимает `200/422` |
| AI-006 | DELETE /api/v1/gigachat/files/{file_id} → удаление файла | Позитивный | P2 | API | ⚠️ частично: есть только boundary `tests/test_gigachat_ai.py::test_gigachat_delete_file_no_id` |
| AI-007 | Без авторизации → 401 | Негативный | P1 | API | ✅ `tests/test_gigachat_ai.py::test_gigachat_unauthorized` |

### 11.2 LLM API

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AI-008 | POST /api/v1/llm: пустой промпт → 422 | Негативный | P2 | API | ⚠️ skip-prone: `tests/test_llm_api.py::test_llm_empty_prompt` скипается на stage при `404` **NON-CURRENT** |
| AI-009 | POST /api/v1/llm: валидный промпт → ответ | Позитивный | P2 | API | ⚠️ частично: `tests/test_llm_api.py::test_llm_valid_prompt` принимает `200/422`, stage сейчас `404` **NON-CURRENT** |
| AI-010 | POST /ai/v3/prompt_decode → декодирование промпта | Позитивный | P2 | API | ⚠️ частично: `tests/test_llm_api.py::test_prompt_decode_valid` принимает `200/422` |
| AI-011 | Без авторизации → 401 | Негативный | P1 | API | ⚠️ частично: `tests/test_llm_api.py::test_llm_unauthorized` принимает `401/422`, stage сейчас `404` **NON-CURRENT** |
| AI-012 | LLM эндпоинты не реализованы на stage → 404 | Инфра | P2 | API | ✅ runtime skip для `/api/v1/llm` в `tests/test_llm_api.py::test_llm_empty_prompt`, `tests/test_llm_api.py::test_llm_unauthorized`, `tests/test_llm_api.py::test_llm_valid_prompt`, `tests/test_llm_api.py::test_prompt_decode_valid`, `tests/test_llm_api.py::test_prompt_decode_unauthorized` **NON-CURRENT** |

### 11.2 Yandex.Art

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AI-007 | POST /api/v1/yandex_art/generate: генерация изображения по промпту → task_id | Позитивный | P0 | API | ⚠️ частично: `tests/test_ai_endpoint_contracts.py::test_yandex_art_generate_endpoint_exists` проверяет только наличие endpoint; `tests/test_ai_new_api.py::test_yandex_art_generate` не проверяет URL/результат изображения |
| AI-008 | GET /api/v1/yandex_art/generate: получение результата → изображение | Позитивный | P0 | API | — |
| AI-009 | Пустой промпт → ошибка | Негативный | P1 | API | — |

### 11.3 LLM API и токены

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AI-010 | POST /api-llm/v1/chat/completions → сгенерированный текст | Позитивный | P1 | API | ⚠️ частично: `tests/test_ai_new_api.py::test_llm_chat_completions` проверяет управляемый статус, но не текст/choices |
| AI-011 | GET /api/tokens → баланс AI токенов (amount >= 0) | Позитивный | P0 | API | ✅ `tests/test_ai_endpoint_contracts.py::test_ai_tokens_balance` |
| AI-012 | Без авторизации на AI эндпоинты → 401 | Негативный | P0 | API | ✅ `tests/test_gigachat_ai.py::test_get_token_balance_unauthorized`, `tests/test_ai_basic.py::test_ai_unauthorized` |

### 11.4 Web Search (микросервис)

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AI-013 | POST /websearch/api/v1/ask с `{"question": "test"}` → 200/422 | Позитивный | P2 | API | ⚠️ skip-prone partial: `tests/test_critical14_audit.py::test_websearch_v1_ask_minimal` |
| AI-014 | POST /websearch/api/v1/ask с пустым `{}` → 422 | Негативный | P2 | API | ⚠️ skip-prone: `tests/test_critical14_audit.py::test_websearch_v1_ask_invalid` |
| AI-015 | GET /websearch/api/v1/health → 200 (НЕ легковесный — идёт в Yandex Cloud) | Позитивный | P1 | API | ⚠️ skip-prone: `tests/test_critical14_audit.py::test_websearch_health` |
| AI-016 | GET /websearch/api/v1/redis/status → статус Redis и IAM | Позитивный | P2 | API | — |
| AI-017 | POST /websearch/api/v2/responses_api минимальный → 200/422/504 | Позитивный | P0 | API | ⚠️ skip-prone partial: `tests/test_critical14_audit.py::test_websearch_v2_responses_api_minimal` |
| AI-018 | POST /websearch/api/v2/responses_api пустое тело → 422 | Негативный | P1 | API | ⚠️ skip-prone: `tests/test_critical14_audit.py::test_websearch_v2_responses_api_invalid_body` |
| AI-019 | POST /websearch/api/v2/responses_api XSS-payload → не 500 | Security | P1 | API | ⚠️ skip-prone partial: `tests/test_critical14_audit.py::test_websearch_v2_xss_payload` |
| AI-020 | POST /websearch/api/v1/responses_api минимальный → 200/422 | Позитивный | P2 | API | ⚠️ skip-prone partial: `tests/test_critical14_audit.py::test_websearch_v1_responses_api_minimal` |
| AI-021 | POST /websearch/api/v1/responses_api пустое тело → 422 | Негативный | P2 | API | ⚠️ skip-prone: `tests/test_critical14_audit.py::test_websearch_v1_responses_api_invalid` |
| AI-022 | **BUG-010:** Нет JWT на /websearch/api/v2/responses_api → любой Origin вызывает Yandex Cloud | Security | P0 | API | — (зафиксировано в аудите) |

### 11.5 Editor critical — AI обёртки

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| AI-023 | POST /api/slider_ai без токена → 401/403 | Негативный | P0 | API | ✅ `tests/test_critical14_audit.py::test_slider_ai_no_auth` |
| AI-024 | POST /api/slider_ai с auth и пустым телом → 200/400/422 (не 5xx) | Граничный | P1 | API | ⚠️ xfail strict: `tests/test_critical14_audit.py::test_slider_ai_empty_body_with_auth` (сейчас `500`) |
| AI-025 | POST /api/slider_ai с XSS → не 500 | Security | P1 | API | ⚠️ xfail strict: `tests/test_critical14_audit.py::test_slider_ai_xss_payload` (MCTRL-001, сейчас `500`) |
| AI-026 | POST /api/gigachat (deprecated) → 403 "API outdated" (BUG-022) | Deprecated | P3 | API | ⚠️ xfail strict: `tests/test_critical14_audit.py::test_deprecated_gigachat_returns_403` (сейчас `500`) |
| AI-027 | POST /api/gigachat_get_token (deprecated) → stub "snail on a hippopotamus" (BUG-020) | Deprecated | P3 | API | ⚠️ xfail strict: `tests/test_critical14_audit.py::test_deprecated_gigachat_get_token_stub` (сейчас `500`) |

---

## 12. Уведомления

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| NOTIF-001 | GET /api/v1/dashboard/notification → список уведомлений | Позитивный | P1 | API | ✅ `tests/test_notifications.py::test_get_notifications`; фильтры `seen` — `TestNotificationsBaseline/Characterization` |
| NOTIF-002 | Пагинация: page=1, page=2 | Позитивный | P2 | API | ✅ `tests/test_notifications.py::test_notifications_pagination` |
| NOTIF-003 | POST (пометить как прочитанное) → seen=true | Позитивный | P1 | API | ⚠️ частично: `tests/test_notifications.py::test_mark_notification_read` скипается на `405`; PUT boundary `tests/test_blog_news_misc.py::test_mark_notification_read_put` допускает `422` без read-back |
| NOTIF-004 | Без авторизации → 401 | Негативный | P1 | API | ✅ `tests/test_notifications.py::test_notifications_unauthorized` |

---

## 13. Роли и права

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| ROLE-001 | POST /api/v1/roles/user от admin → роль назначена | Позитивный | P1 | API | — |
| ROLE-002 | POST /api/v1/roles/user от не-admin → 403 | Негативный | P0 | API | ⚠️ xfail strict: `tests/test_roles_api.py::test_assign_role_non_admin` — stage возвращает `200` на валидный payload |
| ROLE-003 | Проверка прав модуля: rights=0 (полные) → все операции доступны | Позитивный | P1 | API | — |
| ROLE-004 | Проверка прав модуля: rights=2 (только чтение) → запись запрещена | Позитивный | P1 | API | ⚠️ частично: admin API no-rights checks в `tests/test_admin_api.py::test_admin_access_denied`, `tests/test_admin_api.py::test_admin_activate_account_no_rights`, `tests/test_admin_api.py::test_admin_blocked_users_no_rights`, `tests/test_admin_api.py::test_admin_create_fix_page_no_rights`, `tests/test_admin_api.py::test_admin_endpoints_unauthorized`, `tests/test_admin_api.py::test_admin_get_users_list`, `tests/test_admin_api.py::test_admin_get_users_teams`, `tests/test_admin_api.py::test_admin_restore_presentations`, `tests/test_admin_api.py::test_admin_subscriptions_summary`, `tests/test_admin_api.py::test_admin_activate_account`, `tests/test_admin_api.py::test_admin_block_user`, `tests/test_admin_api.py::test_admin_unblock_user`, `tests/test_admin_api.py::test_admin_create_fix_page`, `tests/test_admin_api.py::test_admin_versions_search`, `tests/test_admin_api.py::test_admin_versions_list`, `tests/test_admin_api.py::test_admin_subscription_detail`, `tests/test_admin_api.py::test_admin_upload_pptx_ready`, `tests/test_admin_api.py::test_admin_upload_pdf_ready`, но нет управляемой role_user.right=2 fixture |
| ROLE-005 | Назначение несуществующей роли → ошибка | Негативный | P2 | API | ✅ `tests/test_roles_api.py::test_assign_role_nonexistent_role`; дублирует `tests/test_ai_basic.py::test_assign_nonexistent_role` |

---

## 14. Шрифты

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| FONT-001 | GET /api/v1/fonts → список пользовательских шрифтов | Позитивный | P2 | API | ✅ `tests/test_fonts.py::test_fonts_list` |
| FONT-002 | POST /api/v1/fonts: загрузка TTF-шрифта → 200 | Позитивный | P2 | API | — active pytest node отсутствует; требуется согласованный upload contract и read-back |
| FONT-003 | POST /api/v1/fonts: загрузка OTF-шрифта → 200 | Позитивный | P2 | API | — active pytest node отсутствует; требуется согласованный upload contract и read-back |
| FONT-004 | Загрузка невалидного файла как шрифт → ошибка (не 500) | Негативный | P2 | API | ⚠️ skip-prone: `tests/test_fonts.py::test_fonts_upload_invalid_file` может скипаться при `RemoteProtocolError` |
| FONT-005 | GET /api/v1/fonts без авторизации → 401/422 | Негативный | P2 | API | ✅ `tests/test_fonts.py::test_fonts_list_unauthorized` |
| FONT-006 | POST /api/v1/fonts без авторизации → 401/422 | Негативный | P2 | API | ✅ `tests/test_fonts.py::test_fonts_upload_unauthorized` |
| FONT-007 | DELETE /api/v1/fonts/user → удаление шрифта | Позитивный | P2 | API | ⚠️ частично: `tests/test_fonts.py::test_fonts_delete` допускает `404/422`, нет read-back после удаления |
| FONT-008 | DELETE /api/v1/fonts/user без авторизации → 401/422 | Негативный | P2 | API | ✅ `tests/test_fonts.py::test_fonts_delete_unauthorized` |
| FONT-009 | Время ответа /fonts < 3 сек | Производительность | P2 | API | ✅ `tests/test_fonts.py::test_fonts_response_time` |
| FONT-010 | Изоляция шрифтов между аккаунтами | Безопасность | P1 | API | ⚠️ частично: `tests/test_fonts.py::test_fonts_isolation` проверяет статусы двух аккаунтов, но не пересечение данных |
| FONT-011 | Недавние шрифты: пустой список при первом использовании | Позитивный | P2 | API+UI | ✅ `tests/test_recent_fonts.py::test_recent_fonts_empty_by_default` |
| FONT-012 | Недавние шрифты: LIFO-порядок (выбранный → первый) | Позитивный | P1 | API+UI | ✅ `tests/test_recent_fonts.py::test_recent_fonts_lifo_order` |
| FONT-013 | Недавние шрифты: максимум 3 в списке | Позитивный | P1 | UI | ✅ `tests/test_recent_fonts.py::test_recent_fonts_max_3_after_frontend_logic` |
| FONT-014 | Недавние шрифты: клик по шрифту → перемещение на 1 позицию | Позитивный | P2 | API+UI | ✅ `tests/test_recent_fonts.py::test_recent_fonts_move_to_first_position` |
| FONT-015 | Недавние шрифты: сохранение между сессиями через present JSON (recentlyUsedFontFamilies) | Позитивный | P1 | API | ✅ `tests/test_recent_fonts.py::test_recent_fonts_persistence` |

---

## 15. История и аудит

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| HIST-001 | GET /api/v1/history/user → CSV/JSON история пользователя | Позитивный | P2 | API | ❌ `tests/test_history_api.py::test_get_user_history_csv` (`xfail strict`: stage возвращает `422`) |
| HIST-002 | GET /api/v1/history/user без авторизации → 401 | Негативный | P2 | API | ⚠️ `tests/test_history_api.py::test_get_user_history_unauthorized` (допускает `401/422`) |
| HIST-003 | Проверка: действия пользователя логируются (после login, rename, delete) | Позитивный | P2 | API | — |
| HIST-004 | GET /api/v1/history/user/presentations → история презентаций пользователя | Позитивный | P2 | API | ⚠️ `tests/test_history_api.py::test_get_user_presentations_history` (skip-prone: stage требует `email` и возвращает `422`) |
| HIST-005 | POST /api/v1/presentation/history → создание записи истории | Позитивный | P2 | API | ⚠️ `tests/test_history_api.py::test_create_history_open`, `tests/test_history_api.py::test_create_history_save`; ❌ `tests/test_history_api.py::test_create_history_nonexistent` (`xfail strict`: нет строгого `404`) |

---

## 15.1 Библиотека (Library)

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| LIB-001 | POST /library/add — добавить файл/ссылку в библиотеку | Позитивный | P2 | API | — (есть только validation-smoke `tests/test_library_api.py::test_library_add_no_body`) |
| LIB-002 | POST /library — список файлов | Позитивный | P2 | API | ❌ `tests/test_library_api.py::test_library_list` (`xfail strict`: пустой body возвращает `500`) |
| LIB-003 | POST /library/del — удалить файл из библиотеки | Позитивный | P2 | API | — (есть только validation-smoke `tests/test_library_api.py::test_library_del_no_body`) |
| LIB-004 | GET /api/library/explorer — проводник библиотеки | Позитивный | P2 | API | ⚠️ `tests/test_library_api.py::test_library_explorer_list` (Business-gate/validation: `200/403/422`) |
| LIB-005 | GET /api/library/tree — дерево файлов | Позитивный | P2 | API | ⚠️ `tests/test_library_api.py::test_library_tree` (`200/403/422`) |
| LIB-006 | POST /library без авторизации → 401 | Негативный | P2 | API | ✅ `tests/test_library_api.py::test_library_list_unauthorized` |
| LIB-007 | GET /api/library/explorer без авторизации | Security/contract | P2 | API | ⚠️ `tests/test_library_api.py::test_library_explorer_unauthorized` (`200/401/422`, нужен product decision) |
| LIB-008 | POST /library с пустым body не должен возвращать 500 | Уязвимость | P2 | API | ❌ `tests/test_library_api.py::test_library_list` (`xfail strict`, BUG-007) |
| LIB-009 | Имя папки сохраняет пользовательские `dir-` внутри и снимает только один служебный префикс сегмента | Позитивный | P1 | UI+API read-back | ✅ `tests/ui/test_editor_library_folders.py::test_editor_library_folder_names_preserve_inner_dir_segments[chromium]` |
| LIB-010 | Rename папки сохраняет внутренний `dir-` и новое имя после read-back дерева | Позитивный | P1 | UI+API read-back | ✅ `tests/ui/test_editor_library_folders.py::test_editor_library_rename_preserves_inner_dir_segment[chromium]` |
| LIB-011 | Upload во вложенную папку с `dir-` в имени сохраняет файл в выбранном узле | Позитивный | P1 | UI+API read-back | ✅ `tests/ui/test_editor_library_folders.py::test_editor_library_upload_stays_in_nested_folder[chromium]` |
| LIB-012 | После нажатия `+` поле имени новой папки сразу получает keyboard focus | UX | P2 | UI | ✅ `tests/ui/test_editor_library_folders.py::test_editor_library_create_input_receives_focus[chromium]` |

---

## 15.2 Cron задачи

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| CRON-001 | POST /api/cron/delete без service-secret → 200 | Уязвимость | P1 | API | ⚠️ `tests/test_cron_api.py::test_cron_delete_no_auth` |
| CRON-002 | POST /api/v1/cron/mini_slides без service-secret → 200 | Уязвимость | P1 | API | ⚠️ `tests/test_cron_api.py::test_cron_mini_slides_no_auth` |
| CRON-003 | POST /api/v1/cron/library/size без service-secret → 200 | Уязвимость | P1 | API | ⚠️ `tests/test_cron_api.py::test_cron_library_size_no_auth` |
| CRON-004 | POST /api/v1/cron/cover_img без service-secret → 200 | Уязвимость | P1 | API | ⚠️ `tests/test_cron_api.py::test_cron_cover_img_no_auth` |
| CRON-005 | Cron эндпоинты должны быть защищены service-secret/IP-gate | Security/contract | P0 | API | ⚠️ BUG-007 / AUTO-049 |
| CRON-006 | Cron endpoint с обычным JWT не должен отличаться от no-auth без service-secret | Characterization | P2 | API | ⚠️ `tests/test_cron_api.py::test_cron_delete_with_jwt` |

---

## 15.3 Admin API

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| ADM-001 | GET /admin/users_list → список пользователей (admin) | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_get_users_list` |
| ADM-002 | GET /admin/users_list/team → команды (admin) | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_get_users_teams` |
| ADM-003 | GET /admin/restore-presentations → восстановление (admin) | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_restore_presentations` |
| ADM-004 | GET /api/v1/admin/subscriptions/summary → сводка подписок | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_subscriptions_summary` |
| ADM-005 | POST /api/v1/admin/activation-account → активация аккаунта | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_activate_account` |
| ADM-006 | GET /api/v1/admin/presentation-versions/search → поиск версий | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_versions_search` |
| ADM-007 | GET /api/v1/admin/presentation-versions/list → список версий | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_versions_list` |
| ADM-008 | GET /api/v1/admin/subscription/detail → детали подписки | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_subscription_detail` |
| ADM-009 | POST /api/v1/admin/blocked_users → блокировка/разблокировка | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_block_user` (404 — не реализовано на stage) |
| ADM-010 | POST /api/v1/admin/create-fix-page → создать фикс-страницу | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_create_fix_page` (500 — баг сервера) |
| ADM-011 | POST /admin/presentation/upload_pptx_ready → загрузка PPTX | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_upload_pptx_ready` (500 — требует multipart) |
| ADM-012 | POST /admin/presentation/upload_pdf_ready → загрузка PDF | Позитивный | P2 | API | ✅ `tests/test_admin_api.py::test_admin_upload_pdf_ready` (500 — требует multipart) |
| ADM-013 | Обычный пользователь → 403 на все admin эндпоинты | Негативный | P1 | API | ✅ `tests/test_admin_api.py::test_admin_access_denied` |
| ADM-014 | Без авторизации → 401 | Негативный | P1 | API | ✅ `tests/test_admin_api.py::test_admin_endpoints_unauthorized` |

---

## 15.4 Utils API

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| UTILS-001 | POST /utils/v1/image — сохранить изображение из VIMEO видео | Позитивный | P2 | API | ⚠️ `tests/test_utils_api.py::test_save_image_vimeo` (`200/400/422`, без artifact read-back) |
| UTILS-002 | POST /utils/v1/image — сохранить изображение из RUTUBE видео | Позитивный | P2 | API | ⚠️ `tests/test_utils_api.py::test_save_image_rutube` (`200/400/422`, без artifact read-back) |
| UTILS-003 | POST /utils/v1/image с неподдерживаемым сервисом → 422 | Негативный | P2 | API | ⚠️ `tests/test_utils_api.py::test_save_image_unsupported_service` (допускает `200/422`) |
| UTILS-004 | POST /utils/v1/image с пустым body → 422 | Негативный | P2 | API | ✅ `tests/test_utils_api.py::test_save_image_empty_body` |
| UTILS-005 | POST /utils/v1/image без авторизации → 401 | Негативный | P2 | API | ✅ `tests/test_utils_api.py::test_save_image_unauthorized` |
| UTILS-006 | POST /utils/v1/session — сохранить параметры в сессию (SAVE) | Позитивный | P2 | API | ✅ `tests/test_utils_api.py::test_save_session_save_action` |
| UTILS-007 | POST /utils/v1/session без id_pres → 200 (optional) | Позитивный | P2 | API | ⚠️ `tests/test_utils_api.py::test_save_session_no_id_pres` (`200/422`) |
| UTILS-008 | POST /utils/v1/session с пустым body → 422 | Негативный | P2 | API | ⚠️ `tests/test_utils_api.py::test_save_session_empty_body` (`200/422`) |
| UTILS-009 | POST /utils/v1/session с невалидным action → 422 | Негативный | P2 | API | ⚠️ `tests/test_utils_api.py::test_save_session_invalid_action` (`200/422`) |

---

## 15.5 Roles API

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| ROLE-001 | POST /api/v1/roles/user — назначить роль (admin) | Позитивный | P2 | API | — (нет безопасной admin fixture; см. пункт 13) |
| ROLE-002 | Обычный пользователь → 403 | Негативный | P1 | API | ❌ `tests/test_roles_api.py::test_assign_role_non_admin` (`xfail strict`: stage возвращает `200`) |
| ROLE-003 | Невалидная роль отклоняется | Негативный | P1 | API | ⚠️ `tests/test_roles_api.py::test_assign_role_nonexistent_role` (`400/403/404/422`) |
| ROLE-004 | Пустой body отклоняется | Негативный | P2 | API | ⚠️ `tests/test_roles_api.py::test_assign_role_empty_body` (`403/422`) |
| ROLE-005 | Без авторизации с валидным body → 401 | Негативный | P1 | API | ✅ `tests/test_roles_api.py::test_assign_role_unauthorized` |

---

## 15.6 GigaChat AI

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| GIGA-001 | GET /api/tokens → баланс AI-токенов | Позитивный | P2 | API | ✅ `tests/test_gigachat_ai.py::test_get_ai_token_balance` |
| GIGA-002 | POST /api/v2/gigachat — генерация текста с промптом | Позитивный | P2 | API | ⚠️ `tests/test_gigachat_ai.py::test_gigachat_valid_prompt` (`200/422`, без проверки текста/списания токенов) |
| GIGA-003 | POST /api/v2/gigachat с пустым промптом | Contract | P2 | API | ⚠️ `tests/test_gigachat_ai.py::test_gigachat_empty_prompt` (`200/422`, нужен product decision) |
| GIGA-004 | POST /api/v1/gigachat/files — загрузка файла | Позитивный | P2 | API | — (нет file upload + cleanup; см. AUTO-041) |
| GIGA-005 | GET /api/v1/gigachat/files → список файлов | Позитивный | P2 | API | ⚠️ `tests/test_gigachat_ai.py::test_gigachat_list_files` (`200/422`) |
| GIGA-006 | DELETE /api/v1/gigachat/files/{file_id} → удаление файла | Позитивный | P2 | API | ⚠️ `tests/test_gigachat_ai.py::test_gigachat_delete_file_no_id` проверяет только отсутствие `file_id` |
| GIGA-007 | Без авторизации → 401 | Негативный | P1 | API | ✅ `tests/test_gigachat_ai.py::test_gigachat_unauthorized`, `tests/test_gigachat_ai.py::test_get_token_balance_unauthorized`, `tests/test_gigachat_ai.py::test_gigachat_files_unauthorized` |

---

## 16. Аналитика просмотров

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| ANLYT-001 | GET /api/v1/analytics/presentation/{id}?period=7days → данные аналитики | Позитивный | P1 | API | ⚠️ `tests/test_analytics.py::test_analytics_by_period[7days-ANLYT-001]` (skip-prone: stage `404`) **NON-CURRENT** |
| ANLYT-002 | Period=30days → данные за 30 дней | Позитивный | P1 | API | ⚠️ `tests/test_analytics.py::test_analytics_by_period[30days-ANLYT-002]` (skip-prone: stage `404`) **NON-CURRENT** |
| ANLYT-003 | Period=90days → данные за 90 дней | Позитивный | P2 | API | ⚠️ `tests/test_analytics.py::test_analytics_by_period[90days-ANLYT-003]` (skip-prone: stage `404`) **NON-CURRENT** |
| ANLYT-004 | GET /api/v1/analytics/slide/{slideId} → аналитика по слайду | Позитивный | P1 | API | ⚠️ `tests/test_analytics.py::test_analytics_by_slide` (skip-prone: stage `404`) **NON-CURRENT** |
| ANLYT-005 | Несуществующая презентация → 404 | Негативный | P1 | API | ✅ `tests/test_analytics.py::test_analytics_nonexistent` **NON-CURRENT** |
| ANLYT-006 | Без авторизации → 401 | Негативный | P1 | API | ❌ `tests/test_analytics.py::test_analytics_unauthorized` (`xfail strict`: stage `404`) **NON-CURRENT** |

---

## 17. Поддержка

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| SUP-001 | POST /api/v1/dashboard/send_support с category, message, title → 200 | Позитивный | P1 | API | ✅ `tests/test_dashboard.py::test_send_support_message`, `tests/test_email_sender.py::test_send_support_email` |
| SUP-002 | Пустые обязательные поля → 422 | Негативный | P1 | API | ❌ `tests/test_payments_basic.py::test_support_empty_fields` (`xfail strict`: stage возвращает `200`) |
| SUP-003 | Без авторизации → 401 | Негативный | P1 | API | ✅ `tests/test_payments_basic.py::test_support_unauthorized`, `tests/test_email_sender.py::test_send_support_no_auth` |

---

## 18. Безопасность

### 18.1 XSS Prevention

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| SEC-001 | XSS в email логина: `<script>alert(1)</script>` → 401/422, НЕ 200 | Негативный | P0 | API | ✅ `tests/test_security_xss.py::test_xss_in_auth_email[${alert(1)}]` (параметризован) |
| SEC-002 | XSS в title переименования (dashboard): `<img src=x onerror=alert(1)>` → НЕ 500 | Негативный | P0 | API | ✅ `tests/test_security_xss.py::test_xss_in_rename_dashboard[${alert(1)}]` (параметризован) |
| SEC-003 | XSS в title переименования (editor): проверка экранирования `<script>`, `<img` | Негативный | P0 | API | ✅ `tests/test_security_xss.py::test_xss_in_rename_editor[${alert(1)}]` (параметризован) |
| SEC-004 | XSS в промпте AI → экранирование | Негативный | P1 | API | ❌ `tests/test_critical14_audit.py::test_slider_ai_xss_payload` (`xfail strict`: stage возвращает `500`) |
| SEC-005 | XSS в имени пользователя → экранирование | Негативный | P1 | API | ⚠️ `tests/test_security_extended.py::test_xss_in_user_name`, `tests/test_alert_error.py::test_xss_payload` (проверяют no-500, без read-back экранирования) |

### 18.2 SQL Injection Prevention

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| SEC-006 | SQLi в email: `' OR 1=1 --` → 401/422, НЕ 500, нет "SQL" в ответе | Негативный | P0 | API | ✅ `tests/test_security_sql_injection.py::test_sqli_in_auth_email['--]` (параметризован) |
| SEC-007 | SQLi в title: `'; DROP TABLE users; --` → НЕ 500, нет утечки БД | Негативный | P0 | API | ✅ `tests/test_security_sql_injection.py::test_sqli_in_rename_dashboard['--]` (параметризован) |
| SEC-008 | SQLi в поиске презентаций → НЕ 500 | Негативный | P1 | API | ✅ `tests/test_security_extended.py::test_sqli_in_presentation_search[' OR '1'='1]`, `tests/test_security_extended.py::test_sqli_in_presentation_search['; DROP TABLE users; --]`, `tests/test_security_extended.py::test_sqli_in_presentation_search[1 UNION SELECT null,null--]`, `tests/test_security_extended.py::test_sqli_in_presentation_search[' AND SLEEP(5)--]` (4 пейлоада), `tests/test_alert_error.py::test_sqli_payload` |

### 18.3 Авторизация и доступ

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| SEC-009 | IDOR: доступ к чужой презентации по ID → 403/404 | Негативный | P0 | API | ⚠️ `tests/test_idor.py::test_idor_dashboard_returns_own_data`, `tests/test_idor.py::test_idor_rename_other_presentation`, `tests/test_idor.py::test_idor_delete_other_presentation`, `tests/test_idor.py::test_idor_duplicate_other_presentation`, `tests/test_idor.py::test_idor_export_other_presentation`, `tests/test_idor.py::test_idor_share_other_presentation`, `tests/test_idor.py::test_idor_user_profile_isolation`, `tests/test_idor.py::test_idor_update_profile_isolation`, `tests/test_idor.py::test_idor_slides_other_presentation`, `tests/test_idor.py::test_idor_notifications_isolation` (10 тестов; runtime stage: 6 passed, 4 skipped из-за неготовых endpoints/session conflict) |
| SEC-010 | JWT подмена: модифицированный payload → 401 | Негативный | P0 | API | ✅ `tests/test_security_extended.py::test_tampered_jwt` |
| SEC-011 | Просроченный JWT → 401 | Негативный | P0 | API | ✅ `tests/test_security_extended.py::test_expired_jwt` |
| SEC-012 | Rate limiting: 50 запросов за 10 секунд → 429 + Retry-After | Негативный | P1 | API | ⚠️ `tests/test_rate_limit.py::test_rate_limit_login_burst`, `tests/test_rate_limit.py::test_rate_limit_dashboard_burst`, `tests/test_rate_limit.py::test_rate_limit_concurrent` (weak characterization: проходит и без `429`, нет `Retry-After`) |
| SEC-013 | CSRF: межсайтовый запрос без CSRF-токена → блокировка | Негативный | P2 | API | — (policy/test не определены) |
| SEC-014 | Все защищённые эндпоинты без Authorization → 401 | Негативный | P0 | API | ⚠️ `tests/test_security_extended.py::test_protected_get_endpoints_unauthorized[presentation]`, `tests/test_security_extended.py::test_protected_get_endpoints_unauthorized[templates]`, `tests/test_security_extended.py::test_protected_get_endpoints_unauthorized[user]`, `tests/test_security_extended.py::test_protected_get_endpoints_unauthorized[notification]` (4 GET); дополнительно `tests/test_session.py::test_protected_get_no_session[user]`, `tests/test_session.py::test_protected_post_no_session[rename]`, `tests/test_session.py::test_protected_post_no_session[add]`, `tests/test_session.py::test_protected_delete_no_session[1]`, `tests/test_session.py::test_protected_delete_no_session[member]`, `tests/test_session.py::test_protected_endpoint_invalid_jwt`, `tests/test_session.py::test_protected_endpoint_expired_jwt` покрывает POST/DELETE, но допускает `422` |

---

## 19. Landing — UI

> **Cross-reference (2026-06-04):** targeted runtime по публичной части:
> `tests/ui/test_public_smoke.py::test_homepage_loads[chromium]`, `tests/ui/test_public_smoke.py::test_login_form_visible[chromium]`, `tests/ui/test_public_smoke.py::test_register_form_visible[chromium]`, `tests/ui/test_public_smoke.py::test_forgot_password_form_visible[chromium]`, `tests/ui/test_public_smoke.py::test_privacy_policy_loads[chromium]`, `tests/ui/test_public_smoke.py::test_public_catalog_pages_load[chromium-/templates]`, `tests/ui/test_public_smoke.py::test_public_catalog_pages_load[chromium-/plans]`, `tests/ui/test_public_smoke.py::test_public_catalog_pages_load[chromium-/blog]`, `tests/ui/test_public_smoke.py::test_public_header_navigation[chromium-\u0431\u043b\u043e\u0433-/blog]`, `tests/ui/test_public_smoke.py::test_cookie_banner_can_be_closed_or_is_absent[chromium]`, `tests/ui/test_public_smoke.py::test_public_key_links_present[chromium]`, `tests/ui/test_public_smoke.py::test_public_page_heading[chromium-/auth/forgot_password-\u0432\u043e\u0441\u0441\u0442\u0430\u043d|\u043f\u0430\u0440\u043e\u043b]` + `tests/ui/test_responsive_public.py::test_public_page_responsive[chromium-/-mobile-viewport0]`, `tests/ui/test_responsive_public.py::test_login_form_usable_on_mobile[chromium]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-mobile-viewport0]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-tablet-viewport1]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-desktop-viewport2]` →
> LAND-покрытие смешанное: homepage/login/forgot strict, register и
> responsive partial; templates/plans/payment/blog/gallery/B2B остаются manual
> до устойчивых локаторов, fixtures и sandbox-данных.

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| LAND-001 | Главная страница / → HTTP 200, заголовок, CTA кнопки | Позитивный | P0 | UI | ✅ `tests/ui/test_public_smoke.py::test_homepage_loads[chromium]` |
| LAND-002 | CTA "Попробовать Slider AI" → редирект в dashboard (авториз.) или /auth/login | Позитивный | P0 | UI | — |
| LAND-003 | Каталог шаблонов /templates → список карточек с обложками | Позитивный | P0 | UI | — |
| LAND-004 | Фильтрация шаблонов по категории → отфильтрованный список | Позитивный | P1 | UI | — |
| LAND-005 | Поиск шаблонов → релевантные результаты | Позитивный | P1 | UI | — |
| LAND-006 | Детали шаблона /templates/{category}/{slug} → обложка, описание, кнопка "Скопировать" | Позитивный | P1 | UI | — |
| LAND-007 | Тарифы /plans → 3 плана (Free, Pro, Business), цены, переключение периода | Позитивный | P0 | UI | — |
| LAND-008 | Форма входа /auth/login → поля email + password, кнопки OAuth, "Забыли пароль?" | Позитивный | P0 | UI | ✅ `tests/ui/test_public_smoke.py::test_login_form_visible[chromium]` |
| LAND-009 | Форма регистрации /auth/register → поля name + email + password + капча | Позитивный | P0 | UI | 🔸 `tests/ui/test_public_smoke.py::test_register_form_visible[chromium]` (без captcha/submit validation) |
| LAND-010 | Восстановление пароля /auth/forgot_password → поле email | Позитивный | P1 | UI | ✅ `tests/ui/test_public_smoke.py::test_forgot_password_form_visible[chromium]` |
| LAND-011 | 404 страница /nonexistent → корректная страница 404 | Позитивный | P1 | UI | — |
| LAND-012 | Блог /blog → список статей, фильтры по типу | Позитивный | P2 | UI | — |
| LAND-013 | B2B форма (ConnectModal) → name, email, phone, company → отправка в Bitrix24 | Позитивный | P2 | UI | — |
| LAND-014 | Адаптивность: 375px (mobile) → элементы не обрезаны, навигация работает | Позитивный | P1 | UI | 🔸 `tests/ui/test_responsive_public.py::test_public_page_responsive[chromium-/-mobile-viewport0]`, `tests/ui/test_responsive_public.py::test_login_form_usable_on_mobile[chromium]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-mobile-viewport0]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-tablet-viewport1]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-desktop-viewport2]` (mobile: HTTP 200, headings, no 5xx/console, no horizontal overflow) |
| LAND-015 | Адаптивность: 768px (tablet) → корректная раскладка | Позитивный | P1 | UI | 🔸 `tests/ui/test_responsive_public.py::test_public_page_responsive[chromium-/-mobile-viewport0]`, `tests/ui/test_responsive_public.py::test_login_form_usable_on_mobile[chromium]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-mobile-viewport0]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-tablet-viewport1]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-desktop-viewport2]` (tablet baseline) |
| LAND-016 | Адаптивность: 1920px (desktop) → полная раскладка | Позитивный | P2 | UI | 🔸 `tests/ui/test_responsive_public.py::test_public_page_responsive[chromium-/-mobile-viewport0]`, `tests/ui/test_responsive_public.py::test_login_form_usable_on_mobile[chromium]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-mobile-viewport0]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-tablet-viewport1]`, `tests/ui/test_responsive_public.py::test_homepage_has_h1[chromium-desktop-viewport2]` (desktop 1920×1080 baseline) |
| LAND-017 | Оплата /payment → форма, цена, промокод, чекбоксы оферт | Позитивный | P0 | UI | — |
| LAND-018 | Успешная оплата /payment/subscribed → страница подтверждения | Позитивный | P0 | UI | — |
| LAND-019 | Ошибка оплаты /payment/error → страница ошибки | Позитивный | P1 | UI | — |
| LAND-020 | Галерея презентаций /presentations → список, пагинация | Позитивный | P2 | UI | — |

---

## 20. Dashboard — UI

> **Cross-reference (2026-06-04):** дашборд — desktop only
> (1440×900), мобильные viewports НЕ поддерживаются. Targeted runtime
> `tests/ui/test_editor_smoke.py::test_dashboard_lists_presentations[chromium]`, `tests/ui/test_editor_smoke.py::test_editor_opens_by_direct_url[chromium]`, `tests/ui/test_editor_smoke.py::test_editor_toolbar_controls_visible[chromium]`, `tests/ui/test_editor_smoke.py::test_dashboard_sections_navigation_smoke[chromium]`, `tests/ui/test_editor_smoke.py::test_editor_safe_toolbar_actions_available[chromium]`, `tests/ui/test_editor_smoke.py::test_dashboard_card_click_opens_editor[chromium]` → 3 passed. Для `DASHUI-001` есть только
> baseline UI: HTTP 200, карточка презентации, `presentation_id`, no 5xx и no
> critical console errors. Infinite scroll, разделы, CRUD-меню, импорт PPTX,
> настройки, тема, уведомления, удаление аккаунта, отмена подписки и analytics
> UI остаются manual до устойчивых локаторов, sandbox-данных и cleanup
> strategy. Полный маппинг UI-NNN — `docs/ui/UI_Automation_Plan.md` раздел 4.

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| DASHUI-001 | /dashboard/presentations → список загружается, infinite scroll | Позитивный | P0 | UI | 🔸 `tests/ui/test_editor_smoke.py::test_dashboard_lists_presentations[chromium]` (baseline без infinite scroll) |
| DASHUI-002 | Переключение разделов: Презентации → Шаблоны → Команда → Настройки → Корзина | Позитивный | P0 | UI | — |
| DASHUI-003 | Кнопка "Создать" → выбор шаблона / пустая → переход в редактор | Позитивный | P0 | UI | — |
| DASHUI-004 | Контекстное меню (•••): Переименовать → ввод нового имени → Enter → обновлено | Позитивный | P0 | UI | — |
| DASHUI-005 | Контекстное меню: Дублировать → копия появляется в списке | Позитивный | P0 | UI | — |
| DASHUI-006 | Контекстное меню: Удалить → подтверждение → исчезает | Позитивный | P0 | UI | — |
| DASHUI-007 | Настройки /dashboard/settings → изменить имя → Сохранить → toast "Успешно" | Позитивный | P1 | UI | — |
| DASHUI-008 | Импорт PPTX → drag & drop → прогресс → появление на дашборде | Позитивный | P0 | UI | — |
| DASHUI-009 | Импорт PPTX > 60MB → ошибка "Файл слишком большой" | Негативный | P1 | UI | — |
| DASHUI-010 | Импорт PPTX > 200 слайдов → ошибка | Негативный | P1 | UI | — |
| DASHUI-011 | Тёмная/светлая тема → переключение → корректные цвета | Позитивный | P2 | UI | — |
| DASHUI-012 | Уведомления: колокольчик → список → клик → прочитано | Позитивный | P1 | UI | — |
| DASHUI-013 | Удаление аккаунта: диалог → подтверждение → редирект на /auth/login | Позитивный | P1 | UI | — |
| DASHUI-014 | Отмена подписки: 4-шаговый диалог → подтверждение | Позитивный | P1 | UI | — |
| DASHUI-015 | Аналитика /dashboard/presentations/{id}/analytics → графики, периоды | Позитивный | P1 | UI | — |

---

## 21. Редактор — UI

> **Cross-reference (2026-06-11):** active pytest-playwright coverage для
> редактора уже шире baseline: кроме UI-004/UI-005/UI-011/UI-012/UI-013
> добавлены content creation smoke, stable CSS/XPath/testid contracts,
> Dashboard/Editor AI UI contracts и real AI transport smoke. Эти тесты
> проверяют, что редактор не белеет, нет 5xx/critical console.error, доступны
> ключевые меню и базовые операции создания не ломают UI. Strict read-back
> canvas-операций, drag/resize/rotate, save/autosave/export и visual oracle
> остаются gaps без стабильных item-level локаторов/debug/API oracle.

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| EDIT-001 | Открытие презентации → слайды загружены, панели отображаются | Позитивный | P0 | UI | 🔸 `tests/ui/test_editor_smoke.py::test_dashboard_lists_presentations[chromium]`, `tests/ui/test_editor_smoke.py::test_editor_opens_by_direct_url[chromium]`, `tests/ui/test_editor_smoke.py::test_editor_toolbar_controls_visible[chromium]`, `tests/ui/test_editor_smoke.py::test_dashboard_sections_navigation_smoke[chromium]`, `tests/ui/test_editor_smoke.py::test_editor_safe_toolbar_actions_available[chromium]`, `tests/ui/test_editor_smoke.py::test_dashboard_card_click_opens_editor[chromium]` (baseline: HTTP 200, редактор смонтирован, нет 5xx/critical console; панели/слайды не проверяются строго) |
| EDIT-002 | Добавление текста: Header → Текст → клик → TextBox на слайде | Позитивный | P0 | UI | — |
| EDIT-003 | Редактирование текста: шрифт, размер, цвет, выравнивание через боковую панель | Позитивный | P0 | UI | — |
| EDIT-004 | Добавление изображения: загрузка локального файла → отображение на слайде | Позитивный | P0 | UI | Не автоматизировано полностью; нужен стабильный upload/read-back gate |
| EDIT-005 | Добавление изображения: из библиотеки (Unsplash, Giphy) | Позитивный | P1 | UI | — |
| EDIT-006 | Добавление фигуры: прямоугольник/круг/стрелка → изменение цвета/обводки | Позитивный | P0 | UI | — |
| EDIT-007 | Добавление таблицы: 3×3 → ввод данных в ячейки → стили | Позитивный | P1 | UI | 🔸 `tests/ui/test_html_table_paste.py::test_paste_html_table_into_editor[chromium]` (baseline: вставка HTML-таблицы не крашит редактор; структура 3×3 не проверяется) |
| EDIT-008 | Добавление диаграммы → данные → визуализация | Позитивный | P1 | UI | — |
| EDIT-009 | Добавление видео → URL → отображение | Позитивный | P2 | UI | — |
| EDIT-010 | Добавление 3D модели → загрузка/выбор → рендер | Позитивный | P2 | UI | — |
| EDIT-011 | Drag & drop элемента → перемещение на слайде → координаты обновлены | Позитивный | P0 | UI | Не автоматизировано полностью; нужен geometry read-back gate |
| EDIT-012 | Resize элемента → потянуть за угол → размер изменяется | Позитивный | P0 | UI | — |
| EDIT-013 | Поворот элемента → ручка поворота → угол обновлён | Позитивный | P1 | UI | — |
| EDIT-014 | Undo (Ctrl+Z) → отмена последнего действия | Позитивный | P0 | UI | — `tests/ui/test_editor_singletab.py::test_singletab_copy_paste_does_not_crash[chromium]`, `tests/ui/test_editor_singletab.py::test_singletab_group_does_not_crash[chromium]`, `tests/ui/test_editor_singletab.py::test_singletab_group_then_copy_paste_does_not_crash[chromium]` проверяет copy/paste baseline, но не нажимает Ctrl+Z |
| EDIT-015 | Redo (Ctrl+Y) → повтор отменённого действия | Позитивный | P0 | UI | — |
| EDIT-016 | Сохранение (Ctrl+S) → проверка reload → данные на месте | Позитивный | P0 | UI | — |
| EDIT-017 | Автосохранение → изменение → перезагрузка → данные сохранены | Позитивный | P0 | UI | — |
| EDIT-018 | Добавление слайда: кнопка "+" → новый пустой слайд | Позитивный | P0 | UI | — |
| EDIT-019 | Удаление слайда: ПКМ → "Удалить" → слайд удалён | Позитивный | P0 | UI | — |
| EDIT-020 | Дублирование слайда: ПКМ → "Дублировать" → копия | Позитивный | P0 | UI | — |
| EDIT-021 | Перемещение слайда: drag & drop в списке → порядок изменяется | Позитивный | P1 | UI | — |
| EDIT-022 | Превью: кнопка Preview → полноэкранный просмотр, навигация | Позитивный | P0 | UI | — |
| EDIT-023 | Экспорт PDF (Pro+): кнопка Download → PDF → файл скачивается | Позитивный | P0 | UI | — |
| EDIT-024 | Экспорт PPTX (Pro+): → файл скачивается | Позитивный | P0 | UI | — |
| EDIT-025 | Экспорт PNG (Pro+): → изображение скачивается | Позитивный | P1 | UI | — |
| EDIT-026 | Free + NO_TEAM → export controls отсутствуют в Editor UI | Негативный | P2 | UI | — |
| EDIT-027 | Получение ссылки для шеринга → URL скопирован | Позитивный | P1 | UI | — |
| EDIT-028 | AI генерация: промпт → выбор заголовка → слайды сгенерированы | Позитивный | P0 | UI | — |
| EDIT-029 | AI генерация с загрузкой файла → анализ → контент | Позитивный | P1 | UI | — |
| EDIT-030 | Глобальные настройки: изменить палитру цветов → применить | Позитивный | P1 | UI | — |
| EDIT-031 | Глобальные настройки: изменить шрифты → применить | Позитивный | P1 | UI | — |
| EDIT-032 | Zoom: увеличение/уменьшение масштаба → элементы масштабируются | Позитивный | P1 | UI | — |
| EDIT-033 | Групповое выделение → перемещение/удаление группы | Позитивный | P1 | UI | 🔸 `tests/ui/test_editor_singletab.py::test_singletab_copy_paste_does_not_crash[chromium]`, `tests/ui/test_editor_singletab.py::test_singletab_group_does_not_crash[chromium]`, `tests/ui/test_editor_singletab.py::test_singletab_group_then_copy_paste_does_not_crash[chromium]` (baseline: Ctrl+A→Ctrl+G не крашит; перемещение/удаление группы не проверяются) |
| EDIT-034 | Выход из редактора → возврат на дашборд | Позитивный | P0 | UI | — |
| EDIT-035 | Изменение фона слайда: цвет/изображение/градиент и замена изображения через общий медиа-пикер | Позитивный | P1 | UI | ✅ [принятые кейсы замены фона](../test-cases/editor-slide-background-media-picker.md): `tests/ui/test_editor_slide_background_picker.py::test_local_background_history_and_reopen[chromium]`, `tests/ui/test_editor_slide_background_picker.py::test_catalog_background_is_rendered_and_saved[chromium-ai]`, `tests/ui/test_editor_slide_background_picker.py::test_export_contains_selected_slide_background[chromium]`; визуальная сверка — отдельный FACT с DESIGN_BASELINE_UNKNOWN |
| EDIT-036 | Заливка фигуры изображением: fill → фигура заполняется | Позитивный | P0 | UI | — manual/automation gap: active pytest не найден |
| EDIT-037 | Обрезка изображения в фигуре: crop → UI обрезки, сохранение | Позитивный | P0 | UI | — manual/automation gap: active pytest не найден |
| EDIT-038 | Переключение fill→crop→fill: размеры сохраняются после возврата | Позитивный | P0 | UI | — manual/automation gap: active pytest не найден |
| EDIT-039 | Заливка через верхнее меню: "Заливка" → "Изображение" → выбор файла | Позитивный | P1 | UI | — manual/automation gap: active pytest не найден |
| EDIT-040 | Обрезка: кнопка "Сохранить" → изображение применяется | Позитивный | P1 | UI | — EDITOR-015 остаётся UI smoke limitation без active pytest node id |
| EDIT-041 | Multi-action Undo: выделить 3 фигуры → изменить цвет → Ctrl+Z → все 3 откатились за одно нажатие | Позитивный | P0 | UI | — external unit reference `SideEditMenu.test.tsx::updateShapeColor...`, не active `slider-autotests` coverage |
| EDIT-042 | Multi-action Undo: выделить группу → opacity → Ctrl+Z → все элементы откатили opacity за раз | Позитивный | P0 | UI | — external unit reference `SideEditMenu.test.tsx::updateOpacity...`, не active `slider-autotests` coverage |
| EDIT-043 | Multi-action Undo: группа → shadow (type/value/opacity) → 3× Ctrl+Z → каждое свойство откатывается для всех | Позитивный | P0 | UI | — external unit reference `SideEditMenu.test.tsx::updateShadowType/Value/Opacity...`, не active `slider-autotests` coverage |
| EDIT-044 | Multi-action Undo: группа → stroke (width/color/mode) → 3× Ctrl+Z → каждое свойство откатывается для всех | Позитивный | P0 | UI | — external unit reference `SideEditMenu.test.tsx::updateStrokeWidth/Color/Mode...`, не active `slider-autotests` coverage |
| EDIT-045 | Multi-action Undo: группа → border opacity → Ctrl+Z → все элементы откатили за раз | Позитивный | P0 | UI | — external unit reference `SideEditMenu.test.tsx::updateBorderOpacity...`, не active `slider-autotests` coverage |
| EDIT-046 | Multi-action Undo таблиц: 2 таблицы → main color → Ctrl+Z → обе вернулись (updateTableMainColor + updateMultipleCellStyle) | Позитивный | P1 | UI | ⚠️ не покрыто unit, риск регрессии |
| EDIT-047 | Copy-paste вложенных msoGroup: вложенная группа сохраняет иерархию после Ctrl+C/Ctrl+V | Позитивный | P1 | UI | ⚠️ нужен regression gate `groupForEach` |
| EDIT-048 | Copy-paste между слайдами одной презентации: Ctrl+C → переход на слайд 2 → Ctrl+V → элемент вставлен | Позитивный | P0 | UI | — |
| EDIT-049 | Copy-paste между презентациями (cross-presentation): Ctrl+C из A → Ctrl+V в B | Позитивный | P1 | UI | 🔸 `tests/ui/test_bug004_crosstab.py::test_two_tabs_same_presentation_stable[chromium]`, `tests/ui/test_bug004_crosstab.py::test_crosstab_paste_without_grouping_does_not_crash[chromium]`, `tests/ui/test_bug004_crosstab.py::test_crosstab_paste_grouped_white_screen[chromium]` (baseline: 2 вкладки и cross-tab paste без группировки; grouped repro остаётся skip) |
| EDIT-050 | Ресайз cropped image: обрезать → resize углом/стороной → обрезка сохраняется | Позитивный | P1 | UI | ⚠️ нужен source/runtime gate `isCropped` в `useResize.jsx` |
| EDIT-051 | White screen fallback при React error: модалка "Непредвиденная ошибка" вместо белого экрана | Негативный | P1 | UI | defect metadata `BUG-t26922-CODE-003`; требуется свежая runtime-проверка статуса |
| EDIT-052 | Сохранение после multi-action undo: изменить → Ctrl+Z → сохранить → reload → состояние соответствует | Позитивный | P0 | API+UI | — (регресс getSaveObj перенесён в hook) |
| EDIT-053 | Internet check: редактор вызывает `GET /health` каждые 15 сек, `netcheck.gif` не вызывается | Позитивный | P0 | UI | — исторический UI smoke 2026-04-16, active pytest node id отсутствует |
| EDIT-054 | Offline modal: при обрыве сети появляется понятное предупреждение; действие «Продолжить офлайн» закрывает окно и сохраняет работоспособность редактора | Позитивный | P1 | UI | ✅ `tests/ui/test_editor_error_modal_behavior.py::test_editor_offline_connection_warning_allows_continuing_work[chromium]`; восстановление/синхронизация после online остаются отдельным gap |
| EDIT-055 | `/health` headers: ответ содержит `Cache-Control: no-cache` (нет кэширования браузером) | Негативный | P1 | API | defect metadata `BUG-fix-t_27184-CODE-001`; требуется свежая runtime-проверка статуса |
| EDIT-056 | Открытие презентации без белого экрана: редактор загружается, тулбар активен, нет console errors | Позитивный | P0 | UI | 🔸 `tests/ui/test_editor_smoke.py::test_editor_opens_by_direct_url[chromium]` (нет белого экрана/critical console; toolbar не проверяется строго) |
| EDIT-057 | Модал ошибки при недоступной презентации: локализованный заголовок, ID, кнопки действия | Позитивный | P1 | UI | TC-EDIT-031 |
| EDIT-058 | Форма поддержки: кнопка неактивна при пустых полях, отправка → 200 → WarningModal | Позитивный | P1 | API+UI | 🔸 `tests/test_dashboard.py::test_send_support_message` покрывает API-отправку; UI-модал и disabled state не проверяются |
| EDIT-059 | Автовосстановление из версий при повреждённой структуре презентации | Позитивный | P1 | UI | TC-EDIT-033 |
| EDIT-060 | Кнопка «Выход» в модале ошибки → немедленный редирект на дашборд | Позитивный | P2 | UI | TC-EDIT-034 |
| EDIT-061 | WarningModal кастомная кнопка «Хорошо» с cb → редирект на дашборд | Позитивный | P2 | UI | TC-EDIT-035 |
| EDIT-062 | `Tab`/`Shift+Tab` из edit-mode переводит соседнюю ячейку в selection-mode; редактирование начинается только после `Enter` | Позитивный | P1 | UI | ✅ `tests/ui/test_editor_tables_keyboard.py::test_editor_table_tab_selects_next_cell_until_enter_starts_editing[chromium]`, `tests/ui/test_editor_tables_keyboard.py::test_editor_table_shift_tab_selects_previous_cell_until_enter_starts_editing[chromium]` |
| EDIT-063 | `ArrowRight`/`ArrowLeft` внутри текста двигают caret, а на границе переходят в соседнюю ячейку без потери данных | Позитивный/Boundary | P1 | UI | ✅ `tests/ui/test_editor_tables_keyboard.py::test_editor_table_horizontal_arrows_move_between_cells_at_text_boundaries[chromium]` |
| EDIT-064 | `ArrowDown`/`ArrowUp` на вертикальной границе текста переходят в ячейку соседней строки без изменения формы таблицы | Позитивный/Boundary | P1 | UI | ✅ `tests/ui/test_editor_tables_keyboard.py::test_editor_table_vertical_arrows_move_between_rows_at_text_boundaries[chromium]` |
| EDIT-065 | Выбранное семейство шрифта применяется к тексту фигуры и сохраняется после autosave/reload | Позитивный/Persistence | P0 | UI+API read-back | ⚠️ условно принято; ожидается доработка persistence и новый ретест |
| EDIT-066 | Sidebar показывает фактически сохранённые `fontFamily` и `fontWeight` выбранной фигуры | Позитивный/Sync | P1 | UI+API read-back | ⚠️ условно принято; ожидается синхронизация sidebar с persisted item |
| EDIT-067 | Кнопка `…` группового toolbar сохраняет group selection и открывает панель «Фигура» | Позитивный | P0 | UI | ⚠️ условно принято; ожидается доработка группового контекста |
| EDIT-068 | Family/weight применяются ко всем выбранным фигурам; один Undo/Redo атомарно отменяет/возвращает действие | Позитивный/History | P0 | UI+API read-back | ⚠️ ретест после поступления доработки; текущий групповой flow не достигает font action |

---

## 22. Health Check (Smoke)

> **Проверка 2026-06-04:** health smoke переведён в strict gate: `404/501`
> больше не скипаются, response-time тесты также требуют `200`.

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| HLTH-001 | GET /health/ → 200, тело не пустое | Позитивный | P0 | API | ✅ `tests/test_health.py::test_health_check[basic]` |
| HLTH-002 | GET /health/status → 200 | Позитивный | P0 | API | ✅ `tests/test_health.py::test_health_check[status]` |
| HLTH-003 | GET /health/ready → 200 (Kubernetes readiness probe) | Позитивный | P0 | API | ✅ `tests/test_health.py::test_health_check[readiness]` |
| HLTH-004 | GET /health/live → 200 (Kubernetes liveness probe) | Позитивный | P0 | API | ✅ `tests/test_health.py::test_health_check[liveness]` |
| HLTH-005 | GET /health/info → 200 | Позитивный | P1 | API | ✅ `tests/test_health.py::test_health_check[info]` |
| HLTH-006 | GET /health/metrics → 200 | Позитивный | P1 | API | ✅ `tests/test_health.py::test_health_check[metrics]` |
| HLTH-007 | Health endpoints response time < 2000ms | Позитивный | P1 | API | ✅ `tests/test_health.py::test_health_response_time[info]` |

---

## 23. Blog API

> **Проверка 2026-06-04:** stage возвращает `404` для позитивных Blog API
> endpoints `BLOG-001..003`; тесты переведены в `xfail`, чтобы не скрывать
> недоступность сервиса через skip. `BLOG-004` проходит как strict `404`.

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| BLOG-001 | GET /blog-api/v1/blog/ → список статей | Позитивный | P1 | API | ⚠️ xfail: `tests/test_blog_news_misc.py::test_get_blog_articles` — stage возвращает `404` |
| BLOG-002 | GET /blog-api/v1/blog/types → типы статей | Позитивный | P1 | API | ⚠️ xfail: `tests/test_blog_news_misc.py::test_get_blog_types` — stage возвращает `404` |
| BLOG-003 | GET /blog-api/v1/blog/item/{id} → статья по ID | Позитивный | P1 | API | ⚠️ xfail: `tests/test_blog_news_misc.py::test_get_blog_article_by_id` — stage возвращает `404` |
| BLOG-004 | GET /blog-api/v1/blog/item/99999 → несуществующая → 404 | Негативный | P1 | API | ✅ `tests/test_blog_news_misc.py::test_get_blog_article_nonexistent` |

---

## 24. Новости (Monolith)

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| NEWS-001 | GET /api/v1/news/types → типы новостей | Позитивный | P2 | API | ✅ `tests/test_blog_news_misc.py::test_get_news_types` |
| NEWS-002 | GET /api/v1/news → список новостей | Позитивный | P2 | API | ✅ `tests/test_blog_news_misc.py::test_get_news_list` |

---

## 25. Опросы

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| SURV-001 | GET /api/v1/survey/{context} → опрос по контексту | Позитивный | P2 | API | ✅ `tests/test_blog_news_misc.py::test_get_survey` |

---

## 26. Уроки

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| LESSON-001 | GET /api/lesson → список уроков | Позитивный | P2 | API | ✅ `tests/test_blog_news_misc.py::test_get_lessons` |
| LESSON-002 | GET /api/lesson/user → прогресс пользователя | Позитивный | P2 | API | ✅ `tests/test_blog_news_misc.py::test_get_lesson_progress` |

---

## 28. Версии презентаций (VER)

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| VER-001 | GET /api/v1/presentation/versions → 200, структура data.versions, total, presentation_id | Позитивный | P1 | API | ✅ `tests/test_presentation_versions.py::test_versions_list_empty` |
| VER-002 | GET /versions?limit=5&offset=0 → пагинация работает, versions.length <= limit | Позитивный | P2 | API | ✅ `tests/test_presentation_versions.py::test_versions_list_with_pagination` |
| VER-003 | GET /versions — версии содержат поля version, email, slides_count, created | Позитивный | P1 | API | ✅ `tests/test_presentation_versions.py::test_versions_list_with_versions` |
| VER-004 | GET /versions без авторизации → 401 | Негативный | P1 | API | ✅ `tests/test_presentation_versions.py::test_versions_list_unauthorized` |
| VER-005 | GET /versions без presentation_id → 422 | Негативный | P2 | API | ✅ `tests/test_presentation_versions.py::test_versions_list_missing_param` |
| VER-006 | GET /version/detail — успешно: data_json присутствует, поля корректны | Позитивный | P1 | API | ✅ `tests/test_presentation_versions.py::test_version_detail_success` |
| VER-007 | GET /version/detail — несуществующая версия → success:false, error не пустой | Негативный | P1 | API | ✅ `tests/test_presentation_versions.py::test_version_detail_not_found` |
| VER-008 | GET /version/detail — несуществующая презентация → success:false | Негативный | P2 | API | ✅ `tests/test_presentation_versions.py::test_version_detail_presentation_not_found` |
| VER-009 | GET /version/detail без авторизации → 401 | Негативный | P1 | API | ✅ `tests/test_presentation_versions.py::test_version_detail_unauthorized` |
| VER-010 | POST /version/restore — несуществующая версия → success:false, error не пустой | Негативный | P1 | API | ✅ `tests/test_presentation_versions.py::test_version_restore_not_found` |
| VER-011 | POST /version/restore — пустой body → 422 | Негативный | P2 | API | ✅ `tests/test_presentation_versions.py::test_version_restore_empty_body` |
| VER-012 | POST /version/restore — нет поля version → 422 | Негативный | P2 | API | ✅ `tests/test_presentation_versions.py::test_version_restore_missing_version` |
| VER-013 | POST /version/restore без авторизации → 401 | Негативный | P1 | API | ✅ `tests/test_presentation_versions.py::test_version_restore_unauthorized` |
| VER-014 | POST /version/restore — успешно: new_version > version, presentation_id совпадает | Позитивный | P1 | API | ✅ `tests/test_presentation_versions.py::test_version_restore_success` |

---

## 27. E2E сквозные сценарии

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| E2E-001 | Регистрация → вход → создание из шаблона → редактирование → сохранение → экспорт PDF | Позитивный | P0 | E2E | — |
| E2E-002 | Вход → импорт PPTX → конвертация → открытие в редакторе → редактирование → сохранение | Позитивный | P0 | E2E | — |
| E2E-003 | Вход → выбор шаблона на landing → создание → шеринг по ссылке → просмотр по ссылке | Позитивный | P0 | E2E | — |
| E2E-004 | Вход → AI генерация презентации → редактирование → экспорт PPTX | Позитивный | P0 | E2E | — |
| E2E-005 | Вход → настройки → изменение имени → проверка обновления в профиле | Позитивный | P1 | E2E | — |
| E2E-006 | Вход → создание → дублирование → переименование → удаление → корзина → восстановление | Позитивный | P1 | E2E | — |
| E2E-007 | Вход → команда → приглашение → отправка презентации → проверка у участника | Позитивный | P1 | E2E | — |
| E2E-008 | Free + NO_TEAM → export controls отсутствуют; Business-team membership и upgrade journey проверяются отдельными ветками | Позитивный | P2 | E2E | — |

---

## 29. Текстовые блоки Редактора

| Checklist ID | Manual ID | Проверка | Приоритет | Автоматизация |
| --- | --- | --- | --- | --- |
| `CHK-EDITOR-TEXT-UNDO-HEADER-001` | `MAN-EDITOR-TEXT-UNDO-HEADER-001` | Изменить заголовок, завершить редактирование, выполнить Undo и Redo кнопками в шапке. | P0 | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_header_undo_redo_after_blur_restores_text_content[chromium-title]` |
| `CHK-EDITOR-TEXT-UNDO-KEYBOARD-001` | `MAN-EDITOR-TEXT-UNDO-KEYBOARD-001` | Изменить заголовок, завершить редактирование и выполнить Undo с клавиатуры. | P0 | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_keyboard_undo_redo_after_blur_restores_text_content[chromium-title]` |
| `CHK-EDITOR-TEXT-EDIT-PERSISTENCE-001` | `MAN-EDITOR-TEXT-EDIT-PERSISTENCE-001` | Ввести текст, кликнуть вне блока и повторно открыть блок для редактирования. | P0 | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_keeps_text_content[chromium-title]` |
| `CHK-EDITOR-TEXT-RELOAD-PERSISTENCE-001` | `MAN-EDITOR-TEXT-RELOAD-PERSISTENCE-001` | Сохранить текст, перезагрузить Редактор и проверить содержимое блока. | P0 | `tests/ui/test_editor_text_blocks.py::test_editor_text_blocks_blur_save_and_reload_keep_text_content[chromium-title]` |

## Статистика покрытия автотестами

> Единственный принятый числовой inventory хранится в
> [Baseline Renewal](../test-basis/editor-baseline-renewal.md#принятый-инвентарь-и-доказательства)
> и привязан к SHA `815fb96b11792a6d2636829fb9e2ef8e7216424c`.
> Коллекция из произвольной рабочей копии не обновляет accepted snapshot.
> Таблица ниже считает не pytest nodes, а функциональные проверки чек-листа,
> поэтому остаётся управленческой оценкой покрытия.

| Модуль | Всего проверок | ✅ Покрыто | ⚠️ xfail (баги) | 🔸 Частично | — Не покрыто |
|--------|---------------|-----------|----------------|------------|-------------|
| Авторизация и регистрация | 41 | 30 | 0 | 0 | 11 |
| Профиль пользователя | 10 | 10 | 0 | 0 | 0 |
| Dashboard — Презентации | 40 | 36 | 2 | 0 | 2 |
| Шаблоны | 10 | 8 | 0 | 0 | 2 |
| PPTX конвертация | 18 | 18 | 0 | 0 | 0 |
| Экспорт | 12 | 3 | 0 | 7 | 2 |
| Шеринг | 11 | 1 | 0 | 10 | 0 |
| Управление слайдами | 11 | 1 | 0 | 10 | 0 |
| Команды | 11 | 1 | 0 | 8 | 2 |
| Платежи и подписки | 12 | 2 | 0 | 4 | 6 |
| AI интеграции | 16 | 5 | 0 | 9 | 2 |
| Уведомления | 4 | 4 | 0 | 0 | 0 |
| Роли и права | 5 | 2 | 0 | 0 | 3 |
| Шрифты | 10 | 10 | 0 | 0 | 0 |
| История и аудит | 3 | 0 | 1 | 2 | 0 |
| Аналитика | 6 | 1 | 1 | 4 | 0 |
| Поддержка | 3 | 2 | 1 | 0 | 0 |
| Безопасность (вкл. IDOR) | 14 | 9 | 1 | 3 | 1 |
| Landing UI | 20 | 3 | 0 | 4 | 13 |
| Dashboard UI | 15 | 0 | 0 | 4 | 11 |
| Редактор UI | 61 | 0 | 0 | 23 | 38 |
| E2E сценарии | 8 | 0 | 0 | 0 | 8 |
| Health Check | 7 | 7 | 0 | 0 | 0 |
| Blog API | 4 | 1 | 3 | 0 | 0 |
| Новости | 2 | 2 | 0 | 0 | 0 |
| Опросы | 1 | 1 | 0 | 0 | 0 |
| Уроки | 2 | 2 | 0 | 0 | 0 |
| **ИТОГО** | **~365** | **~196** | **7** | **53** | **~109** |

**Покрытие автотестами: ~196 из 365 (53.7%) полностью + 53 (14.5%) частично = 68.2% общее покрытие.**

### SDET inventory snapshot

Числовые счётчики не дублируются: используйте единый принятый снимок
[Baseline Renewal](../test-basis/editor-baseline-renewal.md#принятый-инвентарь-и-доказательства).

### Изменения по сравнению с 2026-04-02:
- BUG-002 **ИСПРАВЛЕН** — 4 xfail → ✅ (DASH-020, DASH-021, DASH-022 + object)
- Команды: 2 → **9** покрыто (+7), обнаружен BUG-006
- Шрифты: 1 → **10** покрыто (+9), расширен чеклист
- Безопасность: 12 → **14** покрыто (+2, IDOR-тесты)
- Авторизация: 28 → **30** (+2, граничные email)

---

## Известные баги (подтверждены тестами 2026-04-02)

### BUG-001: Редактор не валидирует длину имени > 50 символов

- **Статус:** ❌ НЕ ИСПРАВЛЕН
- **Тест-кейсы:** DASH-025 (xfail)
- **Эндпоинт:** `POST /api/rest_presentation` (mode=set)
- **Ожидаемый:** 422 при title > 50 символов
- **Фактический:** 200 (имя обрезается до 46 + `...`)
- **Исходный код:** `include_func.py:4236` — `lambda value: value if len(value) < 50 else f'{value[:46]}...'`
- **Причина:** Lambda обрезает, но не возвращает ошибку валидации. Дашборд валидирует через Pydantic (422), редактор — нет.

### ~~BUG-002: Non-string title в rename → 502 вместо 422~~ ИСПРАВЛЕН

- **Статус:** ✅ ИСПРАВЛЕН (подтверждено 2026-04-03)
- **Тест-кейсы:** DASH-020, DASH-021, DASH-022 — теперь PASSED
- **Эндпоинт:** `POST /api/v1/presentation/rename`
- **Описание:** Сервер теперь корректно возвращает 422 при title=null/number/array/object (ранее 502).

### BUG-006: POST /api/v1/team/add → 500 на невалидный email

- **Статус:** ❌ НЕ ИСПРАВЛЕН (обнаружен 2026-04-03)
- **Тест-кейсы:** TEAM-003 (xfail: spaces, too-long)
- **Эндпоинт:** `POST /api/v1/team/add`
- **Ожидаемый:** 400/422 при email с пробелами или >300 символов
- **Фактический:** 500 Internal Server Error
- **Причина:** Отсутствует серверная валидация email перед обработкой

### BUG-007..022: принятые defect metadata

Краткая сводка ожидаемых контрактов и известных отклонений:

| BUG | Severity | Endpoint / Симптом | Статус | Тест/маркер |
|-----|----------|---------------------|--------|--------------|
| BUG-007 | Critical | `/api/cron/delete` без auth → удаление презентаций | ОТКРЫТ | — |
| BUG-008 | Critical | `/api/v1/redis/check?key=ALL` без auth → дамп Redis | ОТКРЫТ | — |
| BUG-009 | Critical | `/api/v1/tracking/new-user` не реализован, landing вызывает | ОТКРЫТ | ⚠️ skip `tests/test_critical14_audit.py::test_tracking_new_user_not_implemented` |
| BUG-010 | High | WebSearch v2 без JWT, CORS `*` → денежная атака на Yandex Cloud | ОТКРЫТ | — (зафиксировано в AI-022) |
| BUG-011 | High | `/ai/v4/gigachat` не списывает токены | ОТКРЫТ | — |
| BUG-012 | High | `/api/v1/error` без auth/rate-limit → DoS | ОТКРЫТ | — |
| BUG-013 | High | `/api/v1/cancel/payment` без JWT | ОТКРЫТ | — |
| BUG-014 | High | `jwt_is_admin` хардкодит `admin@example.com`, в БД `is_admin=0` | ОТКРЫТ | ⚠️ xfail `tests/test_db_smoke.py::test_db_admin_has_is_admin_flag` |
| BUG-015 | Medium | XSS в email-уведомлениях block/unblock | ОТКРЫТ | — |
| BUG-016 | Medium | XSS в `/api/v1/admin/create-fix-page` | ОТКРЫТ | — |
| BUG-017 | Medium | LIKE wildcard injection в `/api/v1/survey/{context}` | ОТКРЫТ | — |
| BUG-018 | Medium | `dashboard/presentation/duplicate` передаёт `None` в id_pres | ОТКРЫТ | — |
| BUG-019 | Medium | N+1 commit в submit_answers | ОТКРЫТ | — |
| BUG-020 | Low | `/api/gigachat_get_token` stub `"snail on a hippopotamus"` | ОТКРЫТ | ⚠️ `tests/test_critical14_audit.py::test_deprecated_gigachat_get_token_stub` |
| BUG-021 | Low | `/api/v1/convertor` поле `data` всегда `null` | ОТКРЫТ | — |
| BUG-022 | Low | `/api/gigachat` deprecated → 403 "API outdated" | ОТКРЫТ | ⚠️ `tests/test_critical14_audit.py::test_deprecated_gigachat_returns_403` |

---

## 23. БД-верификация (DB)

> Продуктовые проверки реального состояния данных через read-only `DBClient` требуют настроенного подключения к БД (см. `docs/dev_guide/database_verification.md`). Исключение — DB-002..DB-006: это самопроверки клиентской защиты без соединения, рабочего `.env` и аккаунтов. Их PASS не подтверждает права сервера БД.

| ID | Описание проверки | Тип | Приоритет | Метод | Автотест |
|----|-------------------|-----|-----------|-------|----------|
| DB-001 | Подключение к STAGE/OLDDEV PostgreSQL: SELECT user/db/version → работает, user = `DB_USER`, БД = `t_slider_web_db`, версия PostgreSQL | Smoke | P0 | DB | ✅ `tests/test_db_smoke.py::test_db_connection` |
| DB-002 | Защита от write SQL: INSERT → PermissionError | Security | P0 | Самопроверка клиента, без БД | ✅ `framework_tests/test_db_write_guard.py::test_db_write_blocked[INSERT INTO users (id) VALUES (1)]` |
| DB-003 | Защита от write SQL: UPDATE → PermissionError | Security | P0 | Самопроверка клиента, без БД | ✅ `framework_tests/test_db_write_guard.py::test_db_write_blocked[UPDATE users SET account_type=1 WHERE id=1]` |
| DB-004 | Защита от write SQL: DELETE → PermissionError | Security | P0 | Самопроверка клиента, без БД | ✅ `framework_tests/test_db_write_guard.py::test_db_write_blocked[DELETE FROM users WHERE id=1]` |
| DB-005 | Защита от write SQL: DROP → PermissionError | Security | P0 | Самопроверка клиента, без БД | ✅ `framework_tests/test_db_write_guard.py::test_db_write_blocked[DROP TABLE users]` |
| DB-006 | Защита от write SQL: TRUNCATE → PermissionError | Security | P0 | Самопроверка клиента, без БД | ✅ `framework_tests/test_db_write_guard.py::test_db_write_blocked[TRUNCATE users]` |
| DB-007 | Существование основных таблиц: users, slider_presentation, action_user_presentation (=8 действий) | Smoke | P1 | DB | ✅ `tests/test_db_smoke.py::test_db_main_tables` |
| DB-008 | VALID_EMAIL и ADMIN_EMAIL присутствуют в users, не заблокированы | Smoke | P1 | DB | ✅ `tests/test_db_smoke.py::test_db_test_accounts_exist` |
| DB-009 | **BUG-014:** ADMIN_EMAIL имеет is_admin=0 в БД (xfail strict) | Verification | P0 | DB | ⚠️ `tests/test_db_smoke.py::test_db_admin_has_is_admin_flag` |
## Knowledge-ledger regression surfaces

- [ ] Resize общего выделения масштабирует линии вместе с рамкой: при изменении
      пропорций угол может меняться; геометрия сохраняется после reload (oracle v2).
- [ ] Slide-size fit/no-scale сохраняют утверждённую геометрию; для
      `1920×1080 → 756×756` проверяются `left=0`, `top>0`.
- [ ] ErrorModal остаётся верхним слоем, блокирует невалидный upload, возвращает
      исходный контекст и открывает форму поддержки.
- [ ] Открытие расширенного меню группового выделения не меняет индивидуальные
      градиенты фигур до явного действия пользователя.
- [ ] Новый шаблон и «Сохранить как шаблон» сохраняют template identity,
      корректный URL и reload-поведение.
- [ ] Offline drop после reconnect сохраняет объект и server src после reload;
      known issue проверяется минимум на 50- и 51-символьном имени.

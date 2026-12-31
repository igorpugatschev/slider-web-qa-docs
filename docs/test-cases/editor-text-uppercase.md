# Верхний регистр старого текстового блока

```yaml
freshness_status: accepted
freshness_provenance: ручная приёмка пользователя (полная приёмка) и целевые изолированные stage-прогоны; stage 52c3069981be890455e83618115f5f3975eef078 (build 01a0fbdb-b0d3-7b0c-8983-771e1f6099e1, backend 3c55e397, маркер Last hash 52c306998)
source: Bitrix-карточка и вложения задачи; независимый runtime readback
last_verified: 2026-10-02
acceptance_gate: accepted; ручная приёмка пользователя и изолированные целевые прогоны на stage
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor / текстовые блоки / верхний регистр старого блока
manual_gap: визуальное состояние включённой метки ON и генерация «весь текст» — кандидаты без ошибочных статус-кодов; инфра-гэпы cleanup-401 и connect-timeout к продукту не относятся
requirement_history:
  - source_task: "28438"
    version: 1
    expected: регистр применяется к выделенным символам и к блоку целиком; исходный текст сохраняется; старый блок без локального поля работает без предварительного открытия настроек стиля
  - source_task: "28438"
    version: 2
    expected: на stage 52c306998 подтверждены частичное выделение (PASS) и сохранение регистра (6/6 параметров), перенос строки и реальный буфер (PASS); генерация «весь текст» показывает OFF — кандидат; визуальная метка ON остаётся серой (rgba(26,26,27,0.6)) — кандидат; cleanup AI-презентаций даёт 401 (инфра)
```

- requirement_id: EDITOR-TEXT-UPPERCASE
- test_case_id: EDITOR-TEXT-UPPERCASE-LEGACY-SELECTION
- automation: slider-autotests/main, commit 86cf81a; файл `tests/ui/test_editor_text_uppercase.py` (имя функциональное, номер карточки — в `issue_id` слоя)

## Принятый контракт

Регистр применяется как к выделенным символам, так и к выбранному текстовому
блоку целиком. Для старого блока отсутствие локального поля isUppercase не
требует предварительного открытия настроек стиля. Исходный текст сохраняется;
меняется отображение. Внутренние элементы групп и смарт-групп вне этого scope.

## Целевой регрессионный сценарий

Предусловие: одноразовая копия шаблона, основной текст «Продажи Sales ёж №1»,
локальное поле isUppercase отсутствует, глобальная настройка выключена.

1. Открыть копию, не посещая настройки стиля.
2. Выбрать рамку блока без режима редактирования. В отдельной копии повторить
   сценарий с выделением всех символов.
3. В боковой панели включить верхний регистр.
4. Проверить отображение всех символов, неизменность исходного текста и
   глобальной настройки. Независимо прочитать сохранённый документ с сервера.
5. Повторно открыть документ и проверить сохранённое отображение.
6. Удалить только одноразовую копию; исходный шаблон не изменять.

Ожидается: оба способа выбора работают, настройка сохранена и восстановлена.

## Границы подтверждения

Stage 52c3069981be890455e83618115f5f3975eef078, backend
3c55e397, runtime-маркер `Last hash: 52c306998` (build
01a0fbdb-b0d3-7b0c-8983-771e1f6099e1):

- `tests/ui/test_editor_text_uppercase.py::test_text_uppercase_toggle_persists_in_item[chromium-cyrillic]`, `tests/ui/test_editor_text_uppercase.py::test_text_uppercase_toggle_persists_in_item[chromium-latin]`, `tests/ui/test_editor_text_uppercase.py::test_text_uppercase_toggle_persists_in_item[chromium-mixed]`, `tests/ui/test_editor_text_uppercase.py::test_text_uppercase_toggle_persists_in_item[chromium-single-letter-boundary]`, `tests/ui/test_editor_text_uppercase.py::test_text_uppercase_toggle_persists_in_item[chromium-already-uppercase]`, `tests/ui/test_editor_text_uppercase.py::test_text_uppercase_toggle_persists_in_item[chromium-noncase-negative]` — **6 passed in 199.59 s** (все
  параметризации, включая latin; падение `[chromium-latin]` в общем прогоне было
  каскадом cleanup-401, а не продукт-дефектом);
- `tests/ui/test_editor_text_uppercase.py::test_generation_uppercase_contract[chromium-whole]`, `tests/ui/test_editor_text_uppercase.py::test_generation_uppercase_contract[chromium-partial]` — **partial PASS**, **whole FAIL**
  (в сгенерированной презентации состояние регистра OFF) → кандидат (ошибочного
  статус-кода нет);
- `tests/ui/test_editor_text_uppercase.py::test_uppercase_newline_and_real_clipboard[chromium]` — **1 passed in 38.34 s**;
- `tests/ui/test_editor_text_uppercase.py::test_uppercase_visual_states[chromium-editor]`, `tests/ui/test_editor_text_uppercase.py::test_uppercase_visual_states[chromium-global]` — **2 failed** (editor/global), типизированный
  `UppercaseOnLabelDefect`: метка ON имеет color `rgba(26,26,27,0.6)`, Manrope
  14px/16.8px → кандидат;
- `tests/ui/test_editor_text_uppercase.py::test_chart_annotation_uppercase_observation[chromium-levelLine]`, `tests/ui/test_editor_text_uppercase.py::test_chart_annotation_uppercase_observation[chromium-diffArrow]` — **2 failed** по
  `httpx.ConnectTimeout` (инфраструктурный сетевой флейк, не продукт);
- полный файл одним прогоном: **7 failed / 17 passed / 1 skipped / 24 errors**;
  массовые ошибки — каскад `CleanupFailure` (401 `Access is denied`, host
  TIMEWEB) при удалении AI-сгенерированных презентаций (инфра/оснастка).

Полный автоматический PASS не заявлен: подтверждены принятые требования
(частичное выделение и сохранение регистра), остальное — кандидаты и инфра-гэпы.
Приёмка основана на ручной проверке владельца («ручная проверка показала полную
приёмку»).

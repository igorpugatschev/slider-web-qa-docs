# Сохранение и перенос пользовательского шрифта

```yaml
freshness_status: accepted
freshness_provenance: пользовательская приёмка после целевого ретеста и stage smoke; stage a542b6cbaba45bfdc22cbb5fe030e0468dc85a31
source: требования и комментарии Bitrix; runtime olddev; приёмка пользователя
last_verified: 2026-10-09
acceptance_gate: принято пользователем 2026-10-09
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor / текст / пользовательские шрифты / сохранение и перенос
manual_gap: визуальное открытие PPTX в настольных PowerPoint и Р-7 не выполнено
requirement_history:
  - source_task: "28746"
    version: 1
    expected: сохранение выбранного семейства, публичный просмотр, экспорт, импорт и предпросмотр
```

## Принятый контракт и покрытие

Автотесты: slider-autotests/main, commit e22e58cc86354701ed62932ce8dbef5363f1bd05. Требования и выбор регрессии связаны с requirements.json и coverage-ledger.json в ../knowledge.

| Requirement / Test case | Действия пользователя | Ожидаемый результат | Автоматизация |
| --- | --- | --- | --- |
| REQ-EDITOR-TEXT-FONT-SAVE-REOPEN-001 / TC-EDITOR-TEXT-FONT-SAVE-REOPEN-001 | Выбрать Lato боковой панелью → дождаться autosave → read-back → reload. | Выбор пользовательского семейства для текстового блока сохраняется в presentation JSON и после повторного открытия; фактически загружается соответствующий FontFace. | `tests/ui/test_editor_font_save_flow.py::test_sidebar_font_save_reopen_and_public[chromium-Lato]` |
| REQ-EDITOR-TEXT-FONT-PUBLIC-001 / TC-EDITOR-TEXT-FONT-PUBLIC-001 | Открыть ссылку в обычной сессии → открыть в новом browser context без storage state. | Публичный просмотр сохраняет выбранное семейство и загружает его FontFace как в обычной, так и в чистой сессии без авторизации. | `tests/ui/test_editor_font_save_flow.py::test_sidebar_font_save_reopen_and_public[chromium-Lato]` |
| REQ-EDITOR-TEXT-FONT-OUTPUTS-001 / TC-EDITOR-TEXT-FONT-OUTPUTS-001 | Экспорт PDF → проверить текст и встроенное семейство; PPTX → проверить семейство и импортировать; открыть preview. | Пользовательский шрифт сохраняется в векторном PDF, PPTX и после повторного импорта PPTX в Slider; предпросмотр загружает нужное семейство. | `tests/ui/test_editor_font_save_flow.py::test_sidebar_font_save_reopen_and_public[chromium-Lato]` |
| REQ-EDITOR-TEXT-FONT-HISTORY-001 / TC-EDITOR-TEXT-FONT-HISTORY-001 | Выбрать Arial Black → Undo → Ctrl/Cmd+Y → read-back → reload → public. | Изменение семейства текстового блока отменяется Undo, восстанавливается Redo и сохраняется после reload и в публичном просмотре. | `tests/ui/test_editor_font_save_flow.py::test_sidebar_font_save_reopen_and_public[chromium-Arial Black]` |
| REQ-EDITOR-TEXT-FONT-INVALID-FILE-001 / TC-EDITOR-TEXT-FONT-INVALID-FILE-001 | Загрузить invalid.ttf с содержимым not a font → сравнить ID каталога до и после. | Повреждённый TTF отклоняется с понятным сообщением; каталог шрифтов не меняется. | `tests/ui/test_editor_font_save_flow.py::test_sidebar_font_save_reopen_and_public[chromium-Lato]` |

Положительный цикл использует одноразовую копию презентации и контрастный текст. Фикстура удаляет созданную презентацию и только новые файлы шрифтов; ранее существовавшие семейства аккаунта сохраняются. Смена family проверяется независимым read-back presentation JSON, а после открытия — CSS и наличием загруженного FontFace. Одно CSS-имя не доказывает отсутствие fallback.

## Проверенные версии и результаты

- Целевой ретест: frontend 0e8625cf6dfb0eb31db1d5aaf53afcc4fdf64b65; пять уникальных итоговых pytest nodes, 11 проверок с PASS. Включает PDF, PPTX roundtrip, preview, повреждённый TTF, Arial Black history, API-каталог и ограниченный legacy bold smoke.
- Stage smoke: a542b6cbaba45bfdc22cbb5fe030e0468dc85a31; build 01a11f4d-bf0a-7f7b-a13d-35e37ef8430d; backend 3c55e397509bb8e6678c1666b44fd71b72eb8c81. Один сокращённый Lato flow, три сценария: сохранение/reload и два вида публичной сессии. PASS, 187,19 с. Экспорт/импорт повторно на stage не запускались.
- Приёмка: прямое сообщение пользователя «задача принята» после отчёта о stage smoke, 2026-10-09. Приёмка относится к описанному scope, не ко всему релизу.

## Границы и наблюдения

Chromium; Lato Regular и Arial Black. Загрузка Lato повторная для существующего семейства (id=303): создание совершенно нового семейства не доказано. Другие браузеры, все начертания/variable weights, групповой выбор и визуальный roundtrip PowerPoint/Р-7 не проверялись. Legacy bold smoke подтверждает непустое допустимое значение и сохранение, а не точное численное соответствие.

Холодная загрузка большого каталога может задерживать появление семейства. Это наблюдение производительности без установленного SLA. Публичный viewer может регистрировать FontFace после появления текста; проверка должна ждать готовности конкретного семейства.

[Историческое состояние пикера](editor-font-picker-sections.md) не является актуальным запретом пользовательских семейств в проверенном здесь текстовом потоке. Контракты шрифтов фигур и групп этой приёмкой не изменяются.

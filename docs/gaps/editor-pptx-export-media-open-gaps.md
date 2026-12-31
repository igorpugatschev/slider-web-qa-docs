# Экспорт PPTX: открытые GAP медиа-проверки

```yaml
freshness_status: current
freshness_provenance: "Bitrix 29330, MR 830, stage 7777fc1c / build 01a25f05 / backend 1665eccb; приёмка пользователя 2026-12-10 с GAP"
normative_oracle: false
owner_role: QA/SDET Feature Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
source: "Bitrix 29330; MR 830; slider-autotests main 538d9840ecece068850d087e4544f83da769b96b"
last_verified: 2026-12-10
editor_stage_sha: 7777fc1c266f8b03268412fbb9220c17a308d363
converter_or_backend_sha: 1665eccbf76d73e50d17e89d1e4861afde224290
slider_autotests_merge_sha: 538d9840ecece068850d087e4544f83da769b96b
product_verdict: NOT_PASS
task_status: ACCEPTED_WITH_GAPS_BY_USER
automation_integration: merged
runtime_gate: TARGET_SET_PASS_WITH_OPEN_GAPS
```

Задача 29330 принята пользователем с GAP. Целевой медиа-набор прошёл, но
общий продуктовый PASS не заявлен: непроверенные сценарии нельзя публиковать
как принятое поведение.

## Что подтверждено

- Целостность медиа-пакета, повторяемость экспорта, 4 непустые webp-части,
  смешанные png/svg/webp, крупная и малая непустые части.
- Открытие экспортированного PPTX в PowerPoint в обычном режиме, без repair и
  режима чтения на уровне доступных AX-поверхностей.

## Открытые GAP

| GAP | Что не проверено | Владелец и trigger |
| --- | --- | --- |
| MOV через пользовательский UI | Вставка MOV в редактор и проверка видео-части после экспорта | QA native-desktop automation; trigger: подключённый авторизованный браузерный канал или разрешённый одноразовый probe |
| Постраничный обход PowerPoint | Все 17 слайдов на placeholder «неопознанного объекта» | QA native-desktop automation; trigger: headed-сессия с подтверждённым фокусом |
| Негатив битого/отсутствующего медиа | Порча/удаление медиа пользовательским путём | QA test design; trigger: штатная UI-фикстура с воспроизводимым битым медиа |
| Верхняя граница размера | Контролируемое крупное медиа сверх наблюдаемых 1 939 145 bytes | QA test data; trigger: согласованная фикстура с контролируемым размером |

Эти пункты остаются findings/gaps. Они не меняют принятый позитивный контракт
и не являются продукт-дефектами без независимого воспроизведения.

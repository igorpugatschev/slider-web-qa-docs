# Дашборд: отправка презентаций и шаблонов в команду

```yaml
freshness_status: accepted
freshness_provenance: приёмка пользователем 2026-11-26; Дашборд stage 93be21600d577db0acec5d2843af2173e96550e7; GitLab pipeline 1984, deploy:stage 6738
source: карточка Bitrix 29284 и решение пользователя об объёме приёмки
last_verified: 2026-11-26
owner_role: QA Documentation Owner
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
acceptance_gate: PASS по согласованному объёму; приёмка пользователем состоялась
test_surface: UI/E2E, личные и командные презентации и шаблоны
manual_gap: поиск и фильтры недоступны в проверенных командных списках; автоматическое обновление второй вкладки зависит от решения о применимости AC8
```

[Карточка задачи](https://tracker.example.internal/workgroups/group/16/tasks/task/view/29284/) ·
[Принятый контракт](../test-basis/product-test-basis.md#отправка-презентаций-и-шаблонов-в-команду)

Использовать тестовый аккаунт с командой и одноразовые копии. Перед отправкой
открыть нужный список команды и вернуться в личный раздел штатными переходами
дашборда. После отправки перейти в команду тем же способом и сверить карточку
по уникальному имени. Для проверки без перезагрузки тесты сверяют идентификатор
текущего документа и счётчик навигации. Очистка касается только созданных копий.

## TC-DASH-TEAM-SEND-PRESENTATION

- AC1 и AC6. Отправленная презентация видна при первом переходе в открывавшийся ранее командный список без перезагрузки. Остальные личные презентации остаются на месте.
- Автоматизация: `tests/ui/test_dashboard_team_send_visibility.py::test_send_presentation_visible_in_team_without_reload[chromium]`.

## TC-DASH-TEAM-SEND-TEMPLATE

- AC2 и AC6. Отправленный шаблон виден при первом переходе в командные шаблоны без перезагрузки. Прочие личные шаблоны остаются на месте.
- Автоматизация: `tests/ui/test_dashboard_team_send_visibility.py::test_send_template_visible_in_team_without_reload[chromium]`.

## TC-DASH-TEAM-SEND-SEVERAL

- AC3. Отправить два шаблона подряд. Обе карточки присутствуют в командном списке при первом переходе, каждая в одном экземпляре.
- Автоматизация: `tests/ui/test_dashboard_team_send_visibility.py::test_multiple_sequential_sends_all_visible_in_team[chromium]`.

## TC-DASH-TEAM-SEND-RECOVERY

- AC4. При отказе отправки видно уведомление об ошибке. Копия остаётся в личном списке и отсутствует в команде. Повторная успешная отправка показывает одну командную карточку.
- Автоматизация: `tests/ui/test_dashboard_team_send_visibility.py::test_send_failure_restores_item_then_retry[chromium]`.

## TC-DASH-TEAM-SEND-SLOW

- AC5. При искусственной задержке отправки виден признак ожидания. После успешного ответа показывается уведомление, а карточка доступна при переходе в команду.
- Автоматизация: `tests/ui/test_dashboard_team_send_visibility.py::test_pending_indicator_under_latency[chromium]`, `tests/ui/test_dashboard_team_send_visibility.py::test_slow_network_send_characterization[chromium]`.

## TC-DASH-TEAM-SEND-DELETE

- AC7. Удаление доступной пользователю презентации через меню остаётся рабочим.
- Автоматизация: `tests/ui/test_dashboard_team_send_visibility.py::test_presentation_delete_still_works_after_send_change[chromium]`.

## TC-DASH-TEAM-SEND-ACCESS

- AC7. Участник видит разрешённый командный объект и не может удалить его без прав. Клавиатурная навигация по меню и возврат фокуса работают.
- Автоматизация: `tests/ui/test_dashboard_team_send_visibility.py::test_team_access_and_keyboard_focus_after_send[chromium]`.

## TC-DASH-TEAM-SEND-TIMING

- Скорость и консистентность. При первом переходе карточка появилась менее чем за 100 мс в контрольном прогоне. После появления карточка не исчезала, дублей не было.
- Автоматизация: `tests/ui/test_dashboard_team_send_visibility.py::test_nfr_visibility_timing_and_flicker[chromium]`.

## Границы

- Основные сценарии и адресные проверки задержки и времени отрисовки выполнены на olddev в Chrome и Яндекс Браузере. Часть смежных проверок запускалась адресно.
- Поиск и фильтры в проверенных командных списках недоступны. Перемещение проверено через отправку в команду.
- AC8 условный. Уже открытая вкладка получила новую карточку после перезагрузки. Тест `tests/ui/test_dashboard_team_send_visibility.py::test_second_tab_visibility_characterization[chromium]` фиксирует наблюдаемое поведение. Требование к автоматической синхронизации вкладок требует продуктового решения.
- Пользователь исключил из приёмки проверку перехода с параметром `error` при подставленном HTTP 500. Проверка общего поведения при отказе отправки остаётся в покрытии.

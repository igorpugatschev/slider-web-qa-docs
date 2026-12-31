# Фон исторических слайдов

```yaml
freshness_status: accepted
freshness_provenance: целевая проверка на stage и прямая приёмка пользователя
source: требования Bitrix; исходные презентации; runtime olddev; приёмка пользователя
last_verified: 2026-10-16
acceptance_gate: основной объём принят 2026-10-14; дополнительные проверки приняты 2026-10-16
owner_role: QA/SDET
reviewer_role: QA Lead
review_due: NEEDS_OWNER_DECISION
test_surface: editor / фон слайда / добавление / сохранение / повторное открытие
manual_gap: отсутствует в принятом объёме; локальные исходные данные нужны для повторного запуска
requirement_history:
  - source_task: "28732"
    version: 1
    expected: видимый фон согласован с меню; одноцветный режим не показывает старый градиент; добавленные цветные и градиентные слайды сохраняют фон
```

## Принятые проверки

Смежная принятая область — [замена фона слайда через общий медиа-пикер](editor-slide-background-media-picker.md): локальная загрузка изображения, источники, история и PPTX. Настоящая страница не переписывается.

Постоянная автоматизация: `tests/ui/test_editor_slide_lifecycle_regression.py::test_legacy_new_slide_background_matches_edit_menu[chromium-763071]` в slider-autotests/main. Параметры ниже соответствуют пяти уникальным случаям; каждый создаёт собственную копию и удаляет её после проверки.

| ID проверки | Исходные данные и действия | Ожидаемый и полученный результат |
| --- | --- | --- |
| TC-EDITOR-BACKGROUND-LEGACY-FIRST | Презентация 763071: добавить слайд, сравнить фон с меню, изменить цвет, сохранить и открыть заново | Цвет меню соответствует видимому фону; изменение сохраняется. PASS |
| TC-EDITOR-BACKGROUND-LEGACY-SECOND | Презентация 768996: тот же цикл добавления и изменения цвета | Цвет меню соответствует видимому фону; изменение сохраняется. PASS |
| TC-EDITOR-BACKGROUND-LEGACY-SOLID | Презентация 767427, слайд 27: открыть и повторно открыть | При одноцветном режиме старые параметры градиента не отображаются; фон RGB(0, 14, 59). PASS |
| TC-EDITOR-BACKGROUND-ADD-SOLID | Презентация 767427, макет 8: добавить слайд, изменить цвет, сохранить и открыть заново | Одноцветный фон без градиента; меню, серверные данные и повторное открытие согласованы. PASS |
| TC-EDITOR-BACKGROUND-ADD-GRADIENT | Презентация 767427, макет 9: добавить слайд, сохранить и открыть заново | Радиальный градиент виден; режим и параметры сохранены, после открытия фон не меняется. PASS |

## Подтверждение и границы

Stage frontend: `ae965ee61be0616e00a2d61e99515e04d6d42b6f`; backend: `1a3d5301874efdc4a1db44b09719d457ffd73a55`. Успешная сборка: `01a13913-b6d4-7cad-ae1d-eddc7d6fbfa6`. Маркер версии работающего редактора совпал со stage.

Итог: пять уникальных проверок — пять PASS. Это сводка адресных прогонов: первая проверка использует ранее полученный результат на этой же сборке, две основные завершены за 103,43 с, две дополнительные — за 176,02 с. Единого повторного прогона всех пяти не было. Ранние ошибки подготовки устранены ожиданием завершения загрузки JS редактора, удалением лишнего reload при входе и прокруткой виртуализированного списка после открытия.

Подтверждённых дефектов фона не осталось. Другие типы градиентов и Undo/Redo проверены отдельным дополнительным объёмом ниже; доступность старых медиа этим объёмом не проверялась. Ответы 404 старых ресурсов не являются автоматически доказанным дефектом фона.

## Повторный запуск и приватные данные

Инструкция: `slider-autotests/docs/ui/editor-slide-background-testing.md`. Нужны QA-lock, подтверждённая версия стенда и разрешённые исходные JSON. Значения токенов и содержимое презентаций не включаются в Git.

На рабочем ПК slider исходные файлы хранятся как действующие входные данные в ignored-каталоге `slider-autotests/.reports/fixtures/legacy-slide-background`, с правами 600; владелец — slider. Для запуска `SLIDER_QA_EVIDENCE_DIR` указывает этот каталог. При переносе на другой ПК данные необходимо отдельно получить из разрешённого источника; чистый клон их не содержит. Каталог используется только для этих проверок и удаляется после замены данных или снятия покрытия. Это входные фикстуры, а не архив отчётов.

Точные узлы остальных проверок:

- `tests/ui/test_editor_slide_lifecycle_regression.py::test_legacy_new_slide_background_matches_edit_menu[chromium-768996]`
- `tests/ui/test_editor_slide_lifecycle_regression.py::test_legacy_new_slide_background_matches_edit_menu[chromium-767427]`
- `tests/ui/test_editor_slide_lifecycle_regression.py::test_legacy_new_slide_background_matches_edit_menu[chromium-767427-add-color]`
- `tests/ui/test_editor_slide_lifecycle_regression.py::test_legacy_new_slide_background_matches_edit_menu[chromium-767427-add-gradient]`

Коммит доставки автотестов в main: `e6790edad6e8a636586387266c72e73267b7ffd6`.

## Дополнительные типы градиента и Undo/Redo

Дополнительный объём принят пользователем 16 октября 2026 года. Выполнены
**8 проверок: 8 PASS**, четыре вида градиента в Chrome и Яндекс Браузере.
Прогоны выполнены на stage `349ff40dc6d78d5782d73f046e92c1dccd9c7637`,
backend `1a3d5301874efdc4a1db44b09719d457ffd73a55`. Это отдельные результаты
после первоначальной приёмки; повторный прогон при доставке не выполнялся.

| ID | Вид градиента | Подтверждённый результат в обоих браузерах |
|---|---|---|
| TC-EDITOR-GRADIENT-LINEAR | Линейный | PASS |
| TC-EDITOR-GRADIENT-RADIAL | Радиальный | PASS |
| TC-EDITOR-GRADIENT-ANGULAR | Угловой | PASS |
| TC-EDITOR-GRADIENT-DIAMOND | Алмазный | PASS, включая загрузку SVG фона |

В каждом случае: сменить тип через меню слайда; сверить видимый CSS и
сохранённые тип/точки; Undo восстанавливает исходный градиент; Redo возвращает
выбранный; после повторного открытия CSS и данные совпадают. Затем включить
одноцветный режим: данные прежнего градиента удалены, `background-image: none`
сохраняется после нового открытия. Исходные типы выбираются разными с целевыми,
чтобы Undo действительно проверял переход.

Тест создаёт собственную копию снимка 767427, слайд 27; исходные объекты
удаляются только в копии для независимой проверки фона. После проверки вкладка
переходит на `about:blank`, копия удаляется. Оригинал не меняется.

Постоянная автоматизация в `tests/ui/test_editor_slide_lifecycle_regression.py`:

- `tests/ui/test_editor_slide_lifecycle_regression.py::test_slide_gradient_type_history_and_persistence[chromium-linear]`
- `tests/ui/test_editor_slide_lifecycle_regression.py::test_slide_gradient_type_history_and_persistence[chromium-radial]`
- `tests/ui/test_editor_slide_lifecycle_regression.py::test_slide_gradient_type_history_and_persistence[chromium-angular]`
- `tests/ui/test_editor_slide_lifecycle_regression.py::test_slide_gradient_type_history_and_persistence[chromium-diamond]`

Запуск — по технической инструкции в slider-autotests. Для этого дополнительного
набора каталог со снимком задаёт `SLIDER_QA_LEGACY_SOURCE_DIR`, а отдельный
`SLIDER_QA_EVIDENCE_DIR` принимает результаты каждого браузера. Без каталога
исходных данных — явный skip `TEST_DATA_UNAVAILABLE`, не продуктовый PASS.
Файл, отсутствующий в явно указанном каталоге, остаётся ошибкой данных.

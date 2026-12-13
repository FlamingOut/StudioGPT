# StudioGPT 1.0

**English** · [Русский](#ru) · [Test plan](TESTING.md) · [MIT license](LICENSE)

StudioGPT brings Codex into Roblox Studio through a local Windows bridge. Chat about a design, review a place, or approve edits and Play Tests from the plugin. English is the default. Switch to Russian in **Settings → Language** at any time.

> **From the author · 100% vibe-coded.** I built StudioGPT using AI-assisted coding throughout. You are welcome to fork it, change it, make your own version, share it or sell it. Keep the copyright and permission notice from [LICENSE](LICENSE) in all copies or substantial portions. Third-party services and assets have their own terms.

## What is StudioGPT?

StudioGPT is an open-source plugin for Roblox Studio that lets you work with Codex in a panel next to your game. You can ask a question about Luau, trace a bug through several scripts, or review a proposed change before it runs. The panel stays open beside Explorer, so you can compare the answer with the objects, properties and scripts in your place.

**Imagine a door that opens twice when a player steps on a switch.** You know what the player sees, but you don't know which script is responsible. Here's how you could work through it in StudioGPT.

1. In **Chat**, ask “What could make a touch event fire twice?” Use this mode to explore possible causes without giving Codex any Studio tools.
2. Switch to **Review** and ask “Find the scripts that listen for touches on the switch. Show their paths and explain which ones can open the door.” Compare the objects in the reply with Explorer.
3. In **Debug**, ask “Reproduce the double opening in Play Test. Show me the evidence, then suggest the smallest fix.” Read the proposed Luau and tool arguments before allowing an edit. Ask for a second test with the same steps.
4. Once the bug is fixed, use **Build** to add a small indicator light that turns green while the door is unlocked. Check the result in the viewport and decide what to save.

### What you can work on

- **Scripts and game logic.** Follow references across scripts, inspect an error in Output, or ask for a change to a Script, LocalScript or ModuleScript. Ask for the full object path and a read-back of the edited code.
- **Scenes and lighting.** Describe an arrangement of parts, materials, colors and lights. For visual work, request a viewport screenshot before and after the change. The available tools depend on your version of Studio and its MCP server.
- **Play Tests.** Set an iteration limit, ask Codex to run a test and compare the reported result with what you see. The Log tab shows tool calls, approval requests and errors. A completed reply alone does not prove that the game works.
- **Your working preferences.** Choose a model and reasoning level from your Codex account, attach a skill to the next message, or save preferences in About me. Optional project memory carries short excerpts from recent conversations into a new session.

### What happens when you click Send?

The plugin sends your request to a bridge running on your Windows computer. The bridge connects to Codex through the official CLI and to Roblox Studio through its built-in Model Context Protocol (MCP) server. It checks which Studio window you connected and offers tools for the selected mode. Codex runs in the cloud. The local bridge needs an internet connection and does not make the assistant offline.

By default, you can inspect a proposed edit and choose **Allow**, **Decline** or **Stop**. If you enable automatic changes, review what each setting permits first. Work on a copy when experimenting, keep secrets out of prompts and scripts, and check the result in Studio before you save or publish.

[Install StudioGPT](#install-on-windows) · [Choose a language](#language-and-controls) · [Review the test plan](TESTING.md)

## Install on Windows

You need Roblox Studio, an internet connection and a ChatGPT account with Codex access. No separate API key is required. Requests and selected Studio data, including script text, console output and requested screenshots, can be sent to Codex. Start with a test place that contains no secrets.

1. **Download the project.** On GitHub, click **Code → Download ZIP**. Extract the whole ZIP. Open the folder containing `Install.cmd`, `Login.cmd`, `Start.cmd` and `StudioGPT.rbxmx`. Keep the folders together. The model alone does not include the bridge.
2. **Install the plugin.** Save your work, close Roblox Studio and run `Install.cmd`. It copies the model to `%LOCALAPPDATA%\Roblox\Plugins`. If needed, it installs Node.js LTS via winget and the official `@openai/codex` CLI globally via npm. If Node was just installed, reopen the folder and run `Install.cmd` again. Use a fully patched [Node.js LTS](https://nodejs.org/en/download) (minimum runtime 24.12).
3. **Sign in once.** Run `Login.cmd`, choose ChatGPT and finish signing in through the browser. The bridge uses a separate Codex profile. Never paste passwords or API keys into the plugin.
4. **Enable Roblox MCP.** Reopen Studio and open a test place in Edit mode. Go to **Assistant → … → Manage MCP Servers** and turn on **Enable Studio as MCP server**. See [Roblox's MCP guide](https://create.roblox.com/docs/studio/mcp).
5. **Start the bridge.** Run `Start.cmd`. Keep its window open and copy only the connection code. The bridge listens on `http://127.0.0.1:38471`. A new code is generated every time you restart the bridge.
6. **Connect.** Open **Plugins → StudioGPT**. Paste the code into the field at the top and click **Connect**. If prompted, allow the plugin to contact that local address. Wait for **Codex · Roblox MCP**.
7. **Verify the connection.** Click the mode button until it reads **Review**. Send “List three objects in Workspace without changing anything.” Compare the response with Explorer and check the **Log** tab.

### Next time

Open the place, run `Start.cmd`, paste the new code and click **Connect**. Run `Login.cmd` again only if asked to sign in. To stop, finish any active Play Test, disconnect in Settings and close the bridge window.

### Language and controls

Click **Settings → Language · English → Русский** to switch to Russian. To switch back, choose **Настройки → Язык · Русский → English**. No bridge connection is needed. The plugin remembers the choice, and new replies use the selected language by default. Previous messages, code and external tool output stay in their original language.

| Mode | What it can do |
| --- | --- |
| Chat | Discuss a question without Studio tools. |
| Review | Read objects, scripts and output or request a screenshot. |
| Build | Create and edit objects and scripts, then test changes. |
| Debug | Investigate errors and test fixes. |

Keep **Skip Studio approvals** and **Auto-edit scene** off until you understand the proposed changes. Read the arguments before clicking **Allow**. Approved Luau can run with Studio tool permissions. Save a separate local copy before large edits. **Stop** cannot undo an operation already sent to Studio.

### Troubleshooting and privacy

- **No plugin button?** Open Studio's Plugins Folder, copy `StudioGPT.rbxmx` there and restart Studio. You still need Node.js and Codex CLI for the bridge.
- **No bridge connection?** Check that only one bridge is open, the port is free and the code comes from the current window. Keep this code private.
- **Studio window not found?** Check MCP in the correct place, exit Play mode and reconnect. If you have multiple windows, try with only the test place open.
- **No model access?** Check your ChatGPT plan, sign-in and Codex limits. The CLI and Studio MCP are external dependencies that may change.
- **Local data.** The bridge stores its profile, memory and operation log under `%LOCALAPPDATA%\StudioGPT`. Saved preferences and recent conversation excerpts are plain text. Use **Settings → About me & memory** to turn history off or clear it for a project. Never publish that directory.
- **Build from source.** Run `.\scripts\Build.ps1` from the project root in PowerShell, then `node --test tests/*.test.ts`. See [TESTING.md](TESTING.md) for what has been verified.

---

<a id="ru"></a>

## StudioGPT на русском

Плагин соединяет Roblox Studio с Codex через локальный мост для Windows. Вы можете обсуждать идеи, изучать проект, подтверждать изменения и запускать Play Test. Нужны интернет и аккаунт ChatGPT с доступом к Codex. Отдельный ключ API не нужен. Запросы, прочитанный код, данные Output и запрошенные снимки могут передаваться в Codex.

> **От автора · 100% вайбкод.** Я создавал StudioGPT с помощью ИИ на всех этапах разработки. Разрешаю делать форки, менять проект под себя, распространять и продавать свои версии. По условиям [MIT](LICENSE) сохраняйте уведомление об авторских правах и текст разрешения во всех копиях или существенных частях программы. Для сторонних сервисов и ассетов действуют их собственные условия.

### Что такое StudioGPT?

StudioGPT — плагин с открытым исходным кодом, который добавляет панель Codex прямо в Roblox Studio. Пока игра открыта, можно разобраться в чужом или давно написанном скрипте, найти источник ошибки и проверить предложенную правку. Панель располагается рядом с Explorer, поэтому названия объектов, свойства и строки кода из ответа можно сразу сверить с проектом.

**Представьте, что дверь открывается дважды, когда игрок наступает на кнопку.** Вы видите проблему в игре, но пока не знаете, какой скрипт за неё отвечает. Вот как можно разобрать этот случай в StudioGPT.

1. В режиме **«Обсудить»** спросите «Почему событие касания может срабатывать дважды?». Здесь можно рассмотреть возможные причины без доступа к инструментам Studio.
2. Переключитесь на **«Осмотреть»** и попросите «Найди скрипты, которые реагируют на касание кнопки. Покажи их пути и объясни, какие из них могут открыть дверь». Сверьте ответ с Explorer.
3. В режиме **«Отладить»** попросите «Воспроизведи двойное открытие в Play Test. Покажи, что удалось выяснить, и предложи минимальную правку». Прочитайте код и аргументы операции перед подтверждением. После исправления попросите повторить тест в тех же условиях.
4. Когда дверь заработает правильно, выберите **«Создать»** и попросите добавить над ней лампочку, которая загорается зелёным при разблокировке. Проверьте результат в окне игры и решите, какие изменения сохранить.

### С чем помогает плагин

- **Скрипты и логика игры.** Можно проследить связь между несколькими скриптами, разобрать ошибку из Output и предложить правку для Script, LocalScript или ModuleScript. Попросите показать полный путь объекта и перечитать изменённый код.
- **Сцены и освещение.** Опишите, где разместить детали, какие выбрать материалы, цвета и источники света. Чтобы сравнить результат, попросите сделать снимки до и после правки. Доступность инструментов зависит от версии Roblox Studio и её сервера MCP.
- **Тестирование.** Задайте предел итераций и попросите провести Play Test. Во вкладке «Журнал» видны вызовы инструментов, запросы на подтверждение и ошибки. После ответа проверьте, как ведёт себя игра.
- **Личные настройки.** Выбирайте доступную модель и уровень рассуждения, подключайте навык к следующему сообщению и задавайте предпочтения в разделе «Обо мне». Если включена память проекта, в новый диалог попадут короткие выдержки из недавних обсуждений.

### Что происходит после нажатия «Отправить»?

Плагин передаёт сообщение локальному мосту на вашем компьютере. Мост подключается к Codex через официальный клиент командной строки и к Roblox Studio через встроенный сервер MCP. Он сверяет выбранное окно Studio и предоставляет инструменты для текущего режима. Модель работает в облаке, поэтому для ответов нужен интернет.

При стандартных настройках перед правкой можно изучить запрос и нажать «Разрешить», «Отклонить» или «Остановить». Перед включением автоматических изменений проверьте разрешения каждого режима. Экспериментируйте на копии, уберите секреты из запросов и скриптов и проверяйте результат в Studio перед сохранением или публикацией.

### Как выбрать язык

По умолчанию выбран английский. Откройте **Plugins → StudioGPT → Settings** и нажмите **Language · English → Русский**. Вернуться к английскому можно через **Настройки → Язык · Русский → English**. Подключать мост для смены языка не требуется. Плагин запомнит выбор. Новые ответы будут на выбранном языке, старая переписка, код и вывод внешних инструментов останутся в исходном виде.

## Установка в Windows

1. На странице GitHub нажмите **Code → Download ZIP**. Распакуйте весь архив, откройте папку с `Install.cmd`, `Login.cmd`, `Start.cmd` и `StudioGPT.rbxmx`. Сохраните работу и закройте Studio. Одна модель плагина не содержит мост.
2. Запустите **Install.cmd**. Технический минимум — Node.js 24.12. Используйте актуальный патч поддерживаемой ветки LTS с [обновлениями безопасности](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases), для веток 24 и 26 как минимум 24.24.0 и 26.15.0 соответственно. При отсутствии Node скрипт предложит установку LTS через winget. После неё откройте Install.cmd снова. Если winget недоступен, установите [Node.js](https://nodejs.org/en/download) вручную. Если Codex отсутствует, установщик ставит официальный пакет `@openai/codex` глобально через npm. Версия пакета не закреплена. При наличии подходящих программ установщик их не обновляет.
3. Установщик копирует `StudioGPT.rbxmx` в `%LOCALAPPDATA%\Roblox\Plugins`. Для нестандартной папки плагинов откройте Plugins Folder из Studio и скопируйте модель туда. Перезапустите Studio и откройте тестовый place.
4. Запустите **Login.cmd**, выберите вход через ChatGPT и завершите вход в официальном окне. Используйте аккаунт с доступом к Codex. У StudioGPT отдельный профиль в `%LOCALAPPDATA%\StudioGPT\codex-profile`. Вход в настольное приложение Codex может потребовать повторного подтверждения в этом профиле.
5. В Roblox Studio откройте **Assistant → … → Manage MCP Servers → Enable Studio as MCP server**. Мост использует поставляемый Roblox `StudioMCP.exe` или резервный запуск через `%LOCALAPPDATA%\Roblox\mcp.bat`. Дополнительное расширение Roblox для Codex устанавливать не требуется.
6. Запустите **Start.cmd** и оставьте его окно открытым. В Studio откройте **Plugins → StudioGPT**, вставьте код из окна моста и нажмите **Connect** («Подключить»). Разрешите плагину доступ к `http://127.0.0.1:38471`, если Studio покажет запрос. Код скрывается после выхода из поля и действует до перезапуска моста. После отключения вставьте его снова. Не показывайте окно моста в записях экрана.
7. При статусе **Codex · Roblox MCP** нажимайте кнопку режима до **Review** («Осмотреть») и напишите «Покажи имена трёх существующих объектов в Workspace». Сверьте ответ с Explorer и проверьте вызов чтения в журнале.

При следующих запусках откройте плейс, запустите `Start.cmd` и подключитесь с новым кодом. Вход через `Login.cmd` повторяйте, только если он потребуется. После работы остановите Play Test, отключитесь через настройки и закройте окно моста.

## Работа

Вкладка «Ответы ИИ» показывает переписку и ошибки. «Журнал» показывает все операции и отчёты. Ответ поступает постепенно. Режим «Обсудить» предназначен для текстовых вопросов, «Осмотреть» читает проект, «Создать» и «Отладить» могут его изменять. Для музыки попросите найти бесплатное аудио Creator Store и настроить воспроизведение. Агент использует search_asset и создаёт Sound через Luau. Доступ к конкретному аудио проверяется в игре.

В настройках есть переключатель **Автоправки сцены**. Изначально он выключен. Со следующего задания в Build или Debug включённый переключатель позволяет автоматически создавать и обновлять детали, точки появления, модели, папки и источники света внутри Workspace. Мост передаёт Roblox только поддерживаемые свойства и фиксирует такие изменения в истории. Для всех инструментов Build/Debug, включая Script, LocalScript, ModuleScript, Luau и Play Test, включите «Без запросов в Studio». Режим начинает действовать со следующего задания. Для работы за одно задание в нескольких плейсах откройте их в Studio и включите MCP в каждом. Мост проверяет совпадение GameId и выбирает окна по PlaceId. Сохранение и публикация выполняются в Studio. После задания блок «Отчёт Studio» показывает ответы инструментов и ошибки по окнам. Длинное сообщение в поле ввода можно прокручивать колёсиком или вертикальной полосой справа.

| Режим | Доступ |
| --- | --- |
| Chat | Текстовое обсуждение без инструментов Studio |
| Review | Инспекция дерева, скриптов, Output и снимков |
| Build | Чтение, создание и изменение объектов и скриптов, тестирование |
| Debug | Диагностика, исправление и повторная проверка в Play Test |

Выбор инструментов зависит от того, что фактически объявил MCP. Чтение доступно автоматически. Когда «Без запросов в Studio» выключено, для Luau, редактирования скриптов, запуска/остановки Play и симуляции ввода плагин показывает имя инструмента и точные аргументы. Прочитайте весь запрос, прокрутив текст. Нажмите «Разрешить», «Отклонить» или «Остановить». Код из запроса исполняется с правами инструмента Roblox, поэтому проверяйте в том числе вложенный Luau.

После подключения откройте «Настройки → Модель». Поиск находит модели по названию и ID. Список загружается из Codex целиком, включая записи вне стандартного меню. Возможность запустить конкретную модель зависит от аккаунта и версии Codex. «Рассуждение» показывает уровни (effort), которые Codex объявляет для выбранной модели. В режиме «Авто» эти уровни относятся к модели Codex по умолчанию. Выбор сохраняется в плагине и применяется к следующему сообщению. Чтобы обновить каталог, подключитесь к мосту заново.

Настройки также содержат лимит итераций от 1 до 10, автотестирование и подробность журнала. Автотестирование передаёт агенту указание провести Play Test. Его фактическое выполнение зависит от доступных инструментов и разрешений. Предел на задачу — указанное число стартов Play и до 16 вызовов инструментов на итерацию. «Ответ завершён» обозначает окончание хода модели. Проверяйте вывод, фактические вызовы и результаты тестов.

## Аккаунт, память и навыки

При первом входе вставьте код из Start.cmd и нажмите «Настройки → Войти через ChatGPT». Завершите вход в официальном окне браузера и нажмите «Подключить» в Studio. Если окно входа не появилось, запустите Login.cmd. StudioGPT использует отдельный профиль Codex. Вход не импортирует историю, память или персональные настройки ChatGPT.

В «Обо мне и память» сохраните сведения, которые нужны помощнику во всех ваших проектах. Там же можно отключить пополнение истории или очистить сохранённую память текущего проекта. StudioGPT хранит локально выдержки из последних восьми успешно завершённых обменов и добавляет их в начало новой сессии Codex. Для опубликованного плейса память привязана к PlaceId и аккаунту. Для локального проекта сохраните имя памяти и вводите то же имя после перезапуска. Данные лежат в `%LOCALAPPDATA%\StudioGPT\personal`. Они отправляются в Codex как контекст нового сеанса StudioGPT.

В «Настройки → Навык» выберите навык для следующего сообщения. Мост показывает включённые навыки, которые возвращает локальный Codex App Server, включая найденные в пользовательских папках навыков. Для обновления списка переподключитесь. Навык использует инструменты, включённые для текущего режима StudioGPT. Подключение приложений и выполнение команд оболочки отключены.

Уточнения после ответа сохраняют контекст текущего режима и модели. Смена режима или модели начинает новую сессию с соответствующим набором инструментов. История на экране доступна до выгрузки плагина. Нажатие «Остановить» прерывает ход и снимает ожидающее подтверждение. Уже переданный Studio вызов может завершиться. Если после отмены остался активный Play Test, остановите его штатной кнопкой Studio.

## Контрольная копия и история

Перед большим изменением сохраните **актуальное** состояние проекта в отдельный локальный файл через меню File в Studio. Для облачного place сначала сохраните локальную копию. Сделать проверенную копию сохранённого файла можно из PowerShell в каталоге распаковки:

```powershell
.\scripts\Checkpoint.ps1 -Place '.\Demo.rbxl'
```

Команда выводит путь к копии и сверяет SHA-256. Для восстановления передайте этот путь с параметром `-Restore`. Скрипт запишет соседний файл с новым именем. Откройте полученный файл через File → Open. Текущая открытая сцена и несохранённые изменения в резервный файл автоматически не попадают.

Вкладка «Журнал» показывает подробности операций, включая аргументы. В файл `%LOCALAPPDATA%\StudioGPT\history.jsonl` мост записывает время UTC, случайный идентификатор операции, имя инструмента и этап выполнения. Один идентификатор связывает запрос, решение и результат. В старых журналах могут оставаться исходники игры и идентификаторы окон. Обновление их не удаляет.

Одобрение операции не гарантирует её завершения. Проверяйте результат в Studio. Плагин не создаёт записей ChangeHistoryService для внешних вызовов MCP.

## Конфиденциальность

- Мост принимает POST с JSON только на `127.0.0.1:38471`, проверяет Host и код, отклоняет запросы с заголовком Origin. Локальный HTTP работает без шифрования. Любая программа на компьютере, получившая код, может обратиться к мосту. Закрывайте его после работы.
- Профиль, история и учётные данные входа находятся вне репозитория. Текст «Обо мне» и выдержки переписки хранятся в локальных JSON без шифрования. Отключение истории не стирает прежние записи и не отключает «Обо мне». Для удаления используйте очистку памяти и сохраните пустое описание.
- При отключении моста чат остаётся на экране до выгрузки плагина. Перед сменой пользователя закройте Studio. Не публикуйте локальный профиль, снимки, журналы, тестовые плейсы и коды подключения. Перед отправкой отчётов проверьте текст ошибок и пути.
- Перед включением автоматических правок проверьте выбранный навык и создайте копию проекта. В режиме «Без запросов в Studio» агент может исполнять Luau без отдельного подтверждения.

## Диагностика

- **Ошибка HTTP или код подключения.** Проверьте, что Start.cmd открыт, порт 38471 свободен, код вставлен полностью, а плагину разрешены локальные HTTP-запросы. Закройте прежний мост перед новым запуском.
- **Codex не найден.** Повторите Install.cmd. При нестандартной установке добавьте папку с официальным codex.exe в PATH. Для проверки выполните `codex --version`.
- **Требуется вход.** Закройте активную задачу, выполните Login.cmd, затем снова нажмите «Подключить».
- **Окно не найдено.** Проверьте настройку MCP и наличие открытого place в режиме редактирования. Плагин печатает одноразовый маркер в Output. Мост сверяет его через MCP, чтобы связаться именно с этим окном. При быстром заполнении Output повторите подключение. Один мост обслуживает одно окно. После аварийного отключения окно освобождается по тайм-ауту.
- **Модель недоступна или исчерпан лимит.** Выберите доступную модель, проверьте доступ к Codex и лимиты в аккаунте. Мост не переключается на оплату по API.
- **Агент не отвечает.** По истечении трёх минут без событий мост запрашивает прерывание. Время ожидания ручного решения исключено. При ошибке связи проверьте Output и журнал перед повтором операции.
- **Проблема протокола.** StudioGPT использует экспериментальные dynamic tools официального App Server. При изменении схемы обновите совместимую версию клиента или адаптер.

## Устройство и сборка

`plugin/Main.server.luau` создаёт DockWidget, обрабатывает ввод, подтверждения и асинхронный HTTP polling. `bridge/src/server.ts` принимает JSON на IPv4 loopback, проверяет Host, bearer-код и владельца окна. `codex.ts` запускает отдельный App Server. `studio.ts` открывает официальный stdio-транспорт Roblox, запрашивает список инструментов, закрепляет целевое окно и преобразует MCP image content в inputImage. `session.ts` ограничивает действия, передаёт запросы и события, ведёт историю. Проект использует встроенную поддержку TypeScript в Node.js, runtime-зависимостей npm у моста нет.

Профиль Codex и пустой рабочий каталог выделены для StudioGPT. Для потока задан режим файловой системы read-only, отключены shell и веб-поиск. Непредусмотренные запросы от App Server отклоняются. Сохранение, публикация, покупка ассетов и сторонние MCP-серверы в набор инструментов StudioGPT не включены. Программа не определяет семантику произвольного Luau и не гарантирует защиту от кода, который пользователь сам одобрил.

```powershell
.\scripts\Build.ps1
node --test .\tests\*.test.ts
```

Для удаления закройте Start.cmd и удалите StudioGPT.rbxmx из локальной папки плагинов. Локальный профиль и журнал находятся в `%LOCALAPPDATA%\StudioGPT`.

## Лицензия и зависимости

StudioGPT распространяется по [лицензии MIT](LICENSE). Используются встроенные модули Node.js. Для запуска моста и тестов не требуется устанавливать пакеты в проект. `tsconfig.json` указывает типы Node.js для редактора. Отдельная статическая проверка через TypeScript требует внешних TypeScript и `@types/node`.

[Node.js](https://github.com/nodejs/node/blob/main/LICENSE), [Codex CLI](https://github.com/openai/codex/blob/main/LICENSE) и Roblox Studio с MCP устанавливаются отдельно и сохраняют собственные лицензии и условия. Значок кнопки загружается из встроенных ресурсов Studio.

## Официальная документация

- [Roblox Studio MCP, настройка и инструменты](https://create.roblox.com/docs/studio/mcp)
- [Roblox Studio Plugins](https://create.roblox.com/docs/studio/plugins)
- [Codex App Server, события и dynamic tools](https://developers.openai.com/codex/app-server)
- [Официальная интеграция Roblox для ИИ-клиентов](https://github.com/Roblox/roblox-studio-agent-plugin)

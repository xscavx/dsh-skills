---
name: advanced-terminal
description: An interactive bridge between the chat and the sidebar terminals — the agent hands out commands (code block ▶), they run in the active terminal, and the output flows back into the agent's reasoning, seamlessly and by common sense. One-time bootstrap (pwsh shell, agent read access, Play button); in Creator mode, fixes use runtime inspection (cordis_inspect) instead of guessing.
whenToUse: The user wants the terminal set up, or refers to it by newspeak ("чек вывод", "чек терминал", "дай команду/блок", "настрой из коробки", "почини кнопку", "алиасы").
---

# Advanced terminal — мост «чат ↔ терминал»

Терминал правой панели — продолжение чата. Агент и человек работают в одном потоке: команда из чата
→ активный терминал → вывод обратно в рассуждения агента. **Бесшовно, по common sense, без жёстких
ритуалов.**

> `user_terminal_*` и `terminal_*` доступны только корневому агенту (субагенту запрещены).

## Механика (мост)

- **Чат → терминал.** Агент даёт код-блок, человек жмёт **▶** (или печатает в терминале). ▶ шлёт
  команду в **активную** вкладку. Агент также может открыть **свой** терминал
  (`terminal_open` + `terminal_send`) — он появляется в правой панели, и человек его видит.
- **Терминал → чат.** После запуска агент читает вывод и учитывает его в рассуждениях — это часть
  работы, а не отдельный шаг. Вкладки человека — `user_terminal_read`, свой терминал — `terminal_read`.

## Common sense (главное)

- Читать **активную** вкладку, если её хватает; все вкладки — только когда нужен полный снимок.
- Печатать вывод, только когда он реально нужен человеку («выведи»/«покажи») — иначе держать в контексте.
- Человек недоволен («а где вывод?», «ты не видишь») → показать **хвосты всех** терминалов и проговорить, что видно.

## Входы (новояз)

«чек вывод» / «чек терминал» — прочитать активную вкладку · «дай команду» / «дай блок» — блок под ▶ ·
«настрой» / «из коробки» — установка · «почини кнопку» — `dev/README.md` · «алиасы» — этот список.
Интент неясен → меню (`ask_user_question`, один вопрос).

## Установка (один раз)

Профиль: `%USERPROFILE%\.dsh\profiles\<profile>\` (у автора — `desktop`).

1. **Шелл → pwsh.** В `profiles/<profile>/cordis.patch.yml` — патч `terminal-controller` с полным путём
   к `pwsh.exe` (`Get-AppxPackage Microsoft.PowerShell`; `path: "pwsh"` не работает — WindowsApps alias).
2. **Доступ агента.** В `profiles/<profile>/package.json` → `dsh.profile.bundles`:
   `"@deepseek-ai/dsh-experimental-terminal-bundle"` → `user_terminal_*` + `terminal_*`.
3. **Кнопка ▶.** Скопировать `resources/` в `%USERPROFILE%\.dsh\mcp\terminal-play-bundle\`,
   `plugin_manager install_bundle` (target = путь). Руками в `package.json` не добавлять.
4. **Перезапуск и проверка.** Перезапустить DSH, дать блок
   `"play-test $(Get-Date -Format 'HH:mm:ss')"`, спросить «ровно ли рисуется?». Ровно → готово.
   Иначе → `dev/README.md`. Откат: `.bak` + `remove_bundle` + перезапуск.

## Режим Creator

В режиме Creator доступны read-only инспекции (`cordis_inspect_list` / `cordis_inspect_query`), которые
заменяют подбор «на глаз»: слот `conversation.chat.markdown.fence` (кто занял, какие пропсы), токены
темы (`Theme`), конфиги и сервисы. Сломалась кнопка → `dev/README.md` (чинится инспекцией, не
headless-Chrome). Документация по плагинам — скилл `dsh-doc`.

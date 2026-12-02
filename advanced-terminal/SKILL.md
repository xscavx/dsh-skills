---
name: advanced-terminal
description: An interactive bridge between the chat and the sidebar terminals — the agent hands out commands (code-block ▶), they run in the active terminal, and the output flows back into the agent's reasoning, seamlessly and by common sense. One-time bootstrap (pwsh shell, agent read access, Play button), plus a nested dev folder opened only when rendering breaks.
whenToUse: The user wants the terminal set up, or refers to it by newspeak ("чек вывод", "чек терминал", "дай команду/блок", "настрой из коробки", "почини кнопку", "алиасы").
---

# Advanced terminal — мост «чат ↔ терминал»

Терминал правой панели — продолжение чата. Агент и человек работают в одном потоке: команда из
чата → активный терминал → вывод обратно в рассуждения агента. **Бесшовно, по common sense, без
жёстких ритуалов.**

> `user_terminal_*` и `terminal_open` доступны только корневому агенту (субагенту запрещены).

## Механика (мост)

- **Чат → терминал.** Агент даёт код-блок, человек жмёт **▶** (или кто-то печатает в терминале).
  ▶ шлёт команду в **активную** вкладку.
- **Терминал → чат.** После запуска агент читает активную вкладку (`user_terminal_read`) и учитывает
  вывод в рассуждениях — это часть работы, а не отдельная команда.
- **Common sense, не правила:**
  - читать **активную** вкладку, если её хватает; все вкладки — только когда нужен полный снимок;
  - печатать вывод, только когда он реально нужен человеку (просит «выведи»/«покажи») — иначе
    просто держать в контексте;
  - человек недоволен («а где вывод?», «ты не видишь») → вывести **хвосты всех** терминалов и
    проговорить, что именно видно.

## Входы (новояз)

«чек вывод»/«чек терминал» — прочитать активную вкладку в контекст · «дай команду/блок» — дать блок
под ▶ · «настрой/из коробки» — установка · «почини кнопку» — `dev/README.md` · «алиасы» — этот список.
Интент неясен → меню виджетом (`ask_user_question`, один вопрос).

## Установка (один раз)

Профиль: `%USERPROFILE%\.dsh\profiles\<profile>\` (у автора — `desktop`).

1. **Шелл → pwsh.** В `profiles/<profile>/cordis.patch.yml`:

```yaml
- id: terminal-controller
  name: "@deepseek-ai/dsh-api-terminal-controller"
  config:
    shell:
      path: '<полный путь к pwsh.exe>'
      name: "pwsh"
```

Путь — из Appx (`Get-AppxPackage Microsoft.PowerShell` → `InstallLocation\pwsh.exe`). Камень:
`path: "pwsh"` не работает (WindowsApps alias — 0-байтовый reparse point). `config` заменяется
целиком; бэкап `.bak`. Другой шелл — спросить у человека (`wsl2-bash` → `name: "wsl-bash"`,
`args: ["bash","-l"]`).

2. **Доступ агента.** В `profiles/<profile>/package.json` → `dsh.profile.bundles`:
   `"@deepseek-ai/dsh-experimental-terminal-bundle"` → `user_terminal_list`/`user_terminal_read` + 6 `terminal_*`.

3. **Play-кнопка ▶.** Скопировать `resources/` в `%USERPROFILE%\.dsh\mcp\terminal-play-bundle\`,
   затем `plugin_manager install_bundle` (target = путь). Руками в `package.json` не добавлять.

4. **Перезапуск и проверка.** Перезапустить DSH, дать блок:

```powershell
"play-test $(Get-Date -Format 'HH:mm:ss')"
```

Спросить «ровно ли рисуется?» Ровно → готово. Неровно / кнопки нет / не туда → `dev/README.md`
(слот, размеры, стенд headless-Chrome, грабли). Откат: `.bak` + `remove_bundle` + перезапуск.

---
name: advanced-terminal
description: One mechanic — the DSH sidebar terminal as a live extension of the agent's context, with a code-block Play button that runs commands there. One-time bootstrap (pwsh shell, agent read access, Play button), then a day-to-day loop (run → read the active terminal → reason over its output). A nested dev folder is opened only when the button renders wrong.
whenToUse: The user wants the terminal set up, or refers to it by newspeak ("чек вывод", "чек терминал", "дай команду/блок", "настрой из коробки", "почини кнопку", "алиасы").
---

# Advanced terminal

Терминал правой панели — живое продолжение контекста агента. Готовые файлы Play-бандла — в
`resources/`; папка `dev/` — только если кнопка рисуется криво.

> `user_terminal_*` и `terminal_open` доступны только корневому агенту (субагенту запрещены).

## Механика (цель)

Один цикл:

1. **Запуск.** Человек жмёт **▶** на код-блоке (или печатает в терминале сам). ▶ шлёт команду в
   **активную** вкладку терминала.
2. **Чтение.** После любого запуска агент **сам читает активную вкладку** (`user_terminal_read`)
   и учитывает вывод в рассуждениях — это часть работы, не отдельная команда. **По умолчанию ничего
   не печатать и не переписывать**; вывод просто идёт в контекст.
3. **Печать.** Печатать только когда человек просит «выведи»/«покажи» — тогда
   «Терминал N: последнее — …».
4. **Недоволен** («а где вывод?», «ты не видишь») → вывести **хвосты всех** терминалов и
   проговорить, что именно видишь.

### Новояз — входы в тот же цикл

| Фраза | Действие |
|---|---|
| «чек вывод», «чек терминал», «что в терминале» | шаг 2: прочитать активную вкладку, учесть в рассуждениях |
| «дай команду», «дай блок», «дай кнопку» | дать powershell-блок под ▶ |
| «настрой», «бутстрап», «из коробки» | Установка (ниже) |
| «почини кнопку», «кнопка кривая», «▶ не там» | `dev/README.md` |
| «что умеешь», «алиасы» | показать этот список |

Интент неясен → меню виджетом (`ask_user_question`, один вопрос, multi_select: false):
«Прочитать активный терминал» / «Дай команду» / «Настроить с нуля» / «Починить кнопку» / «Показать алиасы».

## Установка (один раз)

Профиль: `%USERPROFILE%\.dsh\profiles\<profile>\` (у автора — `desktop`).

### 1. Шелл боковой панели → pwsh

Слой `profiles/<profile>/cordis.patch.yml`:

```yaml
- id: terminal-controller
  name: "@deepseek-ai/dsh-api-terminal-controller"
  config:
    shell:
      path: '<полный путь к pwsh.exe>'
      name: "pwsh"
```

Полный путь из Appx (`Get-AppxPackage Microsoft.PowerShell` → `InstallLocation\pwsh.exe`).
**Камень:** `path: "pwsh"` не работает (PATH-лукап не резолвит WindowsApps App Execution Alias —
0-байтовый reparse point). `config` заменяется целиком. Бэкап: `Copy-Item cordis.patch.yml cordis.patch.yml.bak`.
Другие шеллы — спросить у человека (pwsh 7 / PowerShell 5.1 / cmd / `wsl2-bash` → `name: "wsl-bash"`,
`args: ["bash","-l"]`).

### 2. Доступ агента к терминалам

В `profiles/<profile>/package.json` → `dsh.profile.bundles`:

```json
"@deepseek-ai/dsh-experimental-terminal-bundle"
```

Даёт `user_terminal_list` / `user_terminal_read` (чужие) и 6 `terminal_*` (свои).

### 3. Play-кнопка ▶

Скопировать `resources/` (`client.js`, `index.js`, `package.json`, `cordis.patch.yml`, `locale/`) в
`%USERPROFILE%\.dsh\mcp\terminal-play-bundle\`, затем `plugin_manager install_bundle`
(target = абсолютный путь). `install_bundle` сам правит `bundles`/`dependencies` — руками
`@local/terminal-play` в `package.json` не добавлять.

### 4. Перезапуск и проверка

**Перезапусти DSH** из трея. Затем дай человеку блок и спроси «ровно ли рисуется?»:

```powershell
"play-test $(Get-Date -Format 'HH:mm:ss')"
```

- Ровно (▶ рядом с Copy/wrap, команда уходит в активную вкладку) → готово, dev/ не трогаем.
- Неровно / кнопки нет / не туда → `dev/README.md` (слот, размеры, стенд headless-Chrome, грабли).

Откат: `cordis.patch.yml` из `.bak`; бандл — `remove_bundle`; перезапуск.

---
name: advanced-terminal
description: The DSH advanced terminal and its Play button, with newspeak triggers and an options menu. Bootstraps the flow out of the box (pwsh sidebar, agent access to the person's terminals, code-block Play button), reads terminals on "чек терминал", hands out runnable command blocks, and opens the nested dev folder only when the button renders wrong.
whenToUse: The user says "чек терминал", "прочитай терминалы", "дай команду/блок/кнопку", "настрой терминал из коробки", "почини кнопку", "алиасы", or otherwise wants the terminal set up, read, or the ▶ Play button fixed.
---

# Advanced terminal (DSH)

Бутстрап терминала + кнопка ▶ + быстрые действия по новоязу.
Готовые файлы Play-бандла — в `resources/`; папка `dev/` — только при проблемах с отрисовкой (§П2.2).

Профиль по умолчанию: `%USERPROFILE%\.dsh\profiles\<profile>\` (у автора — `desktop`).

> `user_terminal_*` и `terminal_open` доступны **только корневому агенту**; субагенту запрещены.

---

## §0. Триггеры (новояз) и меню

Алиасы → действие:

| Фраза человека | Действие |
|---|---|
| «чек терминал», «прочитай терминалы», «что в терминале» | §A — прочитать все терминалы |
| «дай команду», «дай блок», «дай кнопку для запуска» | §B — выдать powershell-блок |
| «настрой терминал», «бутстрап», «из коробки» | Part 1 |
| «почини кнопку», «кнопка кривая», «▶ не там» | `dev/README.md` |
| «что умеешь», «алиасы», «команды скилла» | показать этот список |

Когда интент неясен или это первое обращение — **покажи меню виджетом** через `ask_user_question`
(кнопки в чате). Вопрос: «Что сделать с терминалом?». Варианты:

1. `Прочитать терминалы (чек)` — §A
2. `Дай команду для запуска` — §B
3. `Настроить с нуля (бутстрап)` — Part 1
4. `Починить кнопку ▶` — dev/
5. `Показать алиасы` — этот список

Один вопрос, multi_select: false. Дальше — по выбранному.

### Деплой-опросник (когда «настроить» / «бутстрап»)

**Не спрашивай «что деплоить»** — все компоненты (pwsh-конфиг, доступ агента, Play-кнопка)
ставятся по дефолту, они обязательные. **Первый (и единственный) вопрос — какой шелл** для
боковой панели (single-select, `ask_user_question`):

- `pwsh 7 (PowerShell 7.x) (Рекомендуется)` — Store/MSI, путь из `Get-AppxPackage`
- `Windows PowerShell 5.1` — `powershell.exe`
- `cmd.exe` — дефолт Windows
- `wsl2-bash (WSL)` — `wsl.exe`, отображать как `wsl-bash`

Дальше — Part 1 целиком под выбранный шелл (для WSL: `path` = полный путь `wsl.exe`,
`name: "wsl-bash"` (или `"wsl2-bash"`), `args: ["bash", "-l"]`; нужен установленный дистрибутив).

---

## §A. Прочитать терминал (чек)

Кодовые слова — из опроса ниже (дефолт: «чек», «чек вывод», «что в терминале»).

1. `user_terminal_list` → список id.
2. `user_terminal_read` нужных вкладок (lines ~100). **Если для задачи хватает только активной
   вкладки** (куда только что ушла команда ▶ или куда сейчас смотрит человек) — **читай только её**,
   а не все. Все вкладки — только когда нужен полный снимок.
3. **Дефолт — учти вывод в рассуждениях**: что реально выполнялось, какие значения/ошибки,
   как это влияет на текущую задачу. **Ничего не переписывай**, только используй как контекст.
4. Только если человек явно просит «выведи» — печатай «Терминал N: последнее — …».
5. **Если человек недоволен, будто ты что-то не видишь** («а где вывод?», «ты не видишь») —
   выведи **хвосты всех** терминалов («Терминал N: последнее — …») и проговори, что именно видишь.

Нет терминалов → «открой терминал в правой панели».

### Опрос «чтение терминала» (один раз)

Спроси виджетом (`ask_user_question`) и запомни ответы:
1. «Какими словами звать чтение терминала?» — дефолт: «чек», «чек вывод».
2. «Что при этом выводить?» — варианты: «ничего — только учесть в рассуждениях» (дефолт) /
   «последнюю строку каждого» / «весь вывод».

## §B. Дай команду для запуска

Выдай блок (человек жмёт ▶):

```powershell
"play-test $(Get-Date -Format 'HH:mm:ss')"
```

По запросу — любой нужный блок (powershell). Если ▶ ещё не настроена — сначала Part 1.

---

# Part 1 — Bootstrap

## 1.1. Сайдбар-терминал → pwsh

Корень: `@deepseek-ai/dsh-api-terminal-controller` (patchId `terminal-controller`).
Слой профиля: `profiles/<profile>/cordis.patch.yml`.

```yaml
- id: terminal-controller
  name: "@deepseek-ai/dsh-api-terminal-controller"
  config:
    shell:
      path: '<полный путь к pwsh.exe>'
      name: "pwsh"
```

Полный путь — из Appx:

```powershell
$loc = (Get-AppxPackage Microsoft.PowerShell | Select-Object -First 1).InstallLocation
$pwsh = Join-Path $loc 'pwsh.exe'
Test-Path $pwsh   # True
```

**Подводные камни (сразу):** `path: "pwsh"` НЕ работает — PATH-лукап не резолвит WindowsApps
App Execution Alias (0-байтовый reparse point), нужен полный путь. `config` заменяется целиком
(не deep-merge). Бэкап: `Copy-Item cordis.patch.yml cordis.patch.yml.bak`.

## 1.2. Доступ агента к терминалам человека

В `profiles/<profile>/package.json` → `dsh.profile.bundles`:

```json
"@deepseek-ai/dsh-experimental-terminal-bundle"
```

Даёт 6 `terminal_*` + `user_terminal_list` / `user_terminal_read`.

## 1.3. Play-кнопка (установка)

Скопируй `resources/` (`client.js`, `index.js`, `package.json`, `cordis.patch.yml`, `locale/`) в
`%USERPROFILE%\.dsh\mcp\terminal-play-bundle\`, затем `plugin_manager install_bundle`
(target = абсолютный путь к каталогу). `install_bundle` сам правит `bundles`/`dependencies`;
**руками `@local/terminal-play` в `package.json` не добавляй** (будет дубль).

## 1.4. Перезапуск

**Перезапусти DSH** из трея — профиль и `bundles` читаются при старте.

---

# Part 2 — Проверка и решение

## 2.1. Дай человеку блок

```powershell
"play-test $(Get-Date -Format 'HH:mm:ss')"
```

Скажи: «жми ▶ на этом блоке и скажи — **ровно ли всё рисуется?**» (кнопка рядом с Copy/wrap,
выровнена, команда уходит в активную вкладку, вывод `play-test HH:mm:ss`).

## 2.2. Решение

- **Ровно** → готово, dev-часть не трогаем.
- **Неровно / кнопки нет / не туда** → открой `dev/README.md` этого скилла и иди по нему
  (слот, размеры, стенд headless-Chrome, грабли, отладка).

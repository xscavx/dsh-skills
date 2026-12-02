# Кнопка ▶ — починка через инспекцию (режим Creator)

Открывать ТОЛЬКО если проверка из «Установка» основного скилла ответила «неровно / нет / не туда».
Здесь — как проверить и починить ▶, не рисуя «на глаз». Бандл `@local/terminal-play` (client-only),
рабочие файлы — `../resources/`.

## 1. Слой жив? (Slots)

`cordis_inspect_query` → platform `client`, provider `Slots`, method `listSubTree`,
input `{"root": "conversation.chat.markdown.fence"}`.

В `selected.occupants` искать `id: "@local/terminal-play"` с `active: true`. Нет — бандл не активирован:
`plugin_manager` → `set_bundle` `enabled=true` (или `install_bundle`). Есть — слой живой, смотреть дальше.

## 2. Контракт слота (пропсы)

В `selected.catalog`:

- `ownerProps` = `{ lang, code, streaming, meta? }` — код-блок.
- `sessionId` — **стандартный** проп (`standardProps`), не ownerProp.
- `slotInject: ""` — `inject` у слота нет; компонент объявлять внутри `apply(ctx)` (замыкание на `ctx`).
- `keyDomain` — слой без `key` ловит все fence; уже заняты `diff`, `math`, `patch`. Поэтому `lang`
  проверять внутри (`LANGS.indexOf(lang)`, иначе `return children`).

## 3. Токены темы (Theme)

`cordis_inspect_query` → provider `Theme`, method `listTokens` → точные `--dsw-alias-*`
(`label-secondary`, `bg-layer-1`, …). Красить кнопку ими, а не литералами. В списке Theme только
цветовые токены; радиус и отступы брать из CSS код-блока, не выдумывать.

## 4. Рендер и отправка

**Рендер — обычный поток, не absolute.** Кнопка — строка `▶ Запустить` под код-блоком: обёртка
`display:flex; flex-direction:column` (блок сверху, строка по правому краю снизу). Никаких `top/right`
и `position:absolute` — позиция не зависит от шапки владельца (copy/wrap) и от хешированных классов
`index-*.css`. Это и есть «надёжная привязка»: слота под шапку нет, а absolute ломается при любом
изменении геометрии владельца.

**Отправка.** Цель — `ctx.sidebarRight.active()`; `sidebarRight` и `webTerminals` в каталог `Service` не
входят (`Service.listService` их не вернёт), поэтому их контракт сверять по исходникам бандлов
`ui-sidebar-right` / терминала, а не по инспекции. Логика: активная вкладка → navigation → `view`;
`writable` → `view.write(text + '\r')`.

## 5. ГРАБЛИ (сверены с живым слотом)

1. У слота нет `inject` (`slotInject: ""`).
2. Wildcard-слой (без `key`, `order: 100`) ловит все fence — `lang` фильтровать внутри.
3. `children` не затирать (`replaceRisk: wraps-owner-content`) — иначе «заменит всё остальное».
4. Размер SVG — inline `style`, не атрибуты `width/height` (иконочный CSS перебивает).
5. Иконки DSH — `viewBox="0 0 16 16"`.
6. Цель — `ctx.sidebarRight.active()`, не «последняя вкладка».
7. Перезагрузка плагина: `plugin_manager set_bundle enabled=false` → `true` (HMR-свап только с
   dev-вотчером, иначе F5).

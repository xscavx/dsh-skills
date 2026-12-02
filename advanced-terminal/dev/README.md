# Play-кнопка (▶) — флоу рендеринга и починки

Открывать ТОЛЬКО если §2.2 основного скилла ответил «неровно / нет / не туда».
Здесь — как проверить и починить отрисовку ▶.

Бандл `@local/terminal-play` (client-only). Рабочие файлы — `../resources/`.

## 1. Точка расширения

Слот `conversation.chat.markdown.fence`: `kind: 'hoc'`, `scope: 'session'`.

```js
renderSlot('conversation.chat.markdown.fence', fence, { entryKey: fence.lang, children: <FenceCodeBlock .../> })
```

Слой-HOC получает `{ lang, code, streaming, children, sessionId }`; `children` — дефолтный код-блок.
Регистрация: `ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
  name: 'conversation.chat.markdown.fence', id: '@local/terminal-play', order: 100 }, FencePlay))`.

## 2. Targeting терминала

```js
let tab = null;
try { const a = ctx.sidebarRight.active(); if (a && a.kind === 'terminal') tab = a; } catch (e) {}
if (tab === null) {
  const tabs = ctx.sidebarRight.tabsIn(sessionId).filter(t => t.kind === 'terminal');
  if (!tabs.length) return 'no-terminal';
  tab = tabs[tabs.length - 1];
}
let terminalId;
try {
  const nav = ctx.sidebarRight.tabDomain.occurrence(sessionId, { id: tab.id }).navigation.getSnapshot();
  if (nav.params && 'terminalId' in nav.params) terminalId = nav.params.terminalId;
} catch (e) {}
const view = ctx.webTerminals.view(sessionId, tab.id, tab.contentId, terminalId);
if (!view.state.getSnapshot().writable) return 'not-ready';
view.write(text + '\r');
```

## 3. Размеры и иконка (точные, из бандла `_1mqf1_`)

- шапка: `padding: 10px 18px 8px 22px`; `.actions`: `gap: 4px`.
- кнопка: `24×24`, `border-radius: var(--dsw-radius-sm)`, `color: var(--dsw-alias-label-secondary)`,
  `background: transparent`.
- **сток-иконки — `size: 14`** (`viewBox="0 0 16 16"`, `stroke 1.33`); **наш ▶ — 16×16 inline style**.
- позиция ▶: `top: 10; right: 74` = `18+24+4+24+4` (левее wrap; порядок [▶][wrap][copy]).
- иконка — скруглённый треугольник:
  `M5.5 5.5L5.5 10.5Q5.5 12.5 7.21 11.47L11.29 9.03Q13 8 11.29 6.97L7.21 4.53Q5.5 3.5 5.5 5.5Z`
- обязательна обёртка `div{position:relative}` вокруг `children`, иначе `right: 74` уедет.

## 4. Стенд рендера (не рисовать «на глаз»)

- `%USERPROFILE%\.dsh\mcp\test-render.html` — макет код-блока с реальным CSS `_1mqf1_` + иконками.
- `%USERPROFILE%\.dsh\mcp\render.ps1 -Html <file>` — headless-Chrome → PNG.
- Цикл: правка HTML → `render.ps1` → `read_image` → сверка с реальным экраном.

CSS код-блока (`index-CSAdOBx6.css`): шапка `padding:10px 18px 8px 22px`, `.actions{gap:4px}`,
`.action{width:24;height:24;border-radius:var(--dsw-radius-sm);color:var(--dsw-alias-label-secondary)}`.

## 5. ГРАБЛИ

1. У слота **нет `inject`** (`slotInject: ''`): `sessionId` — обычный проп; компонент объявлять
   внутри `apply(ctx)` (замыкание на `ctx`).
2. **Wildcard-слой** (без `key`, `order:100`) ловит все fence; `lang` проверять внутри
   (`LANGS.indexOf(lang)`, иначе `return children`).
3. `children` не затирать — иначе «заменит всё остальное».
4. Размер SVG — **inline `style`**, не атрибуты `width/height` (иконочный CSS перебивает).
5. Иконки DSH — `viewBox="0 0 16 16"`; не рисовать «на глаз».
6. Цель — `ctx.sidebarRight.active()`, не «последняя вкладка».
7. Перезагрузка плагина: `plugin_manager set_bundle enabled=false` → `enabled=true` (HMR-свап
   только с dev-вотчером, иначе F5).

## 6. Отладка

Консоль браузера: `[terminal-play] factory evaluated / apply start / apply done /
registering wildcard fence layer / render fence layer lang=… isCmd=…`.
- `apply done` есть, `registering` нет → слот не объявлен.
- `render … isCmd=true` есть, кнопки нет → размер/позиция/клиппинг.

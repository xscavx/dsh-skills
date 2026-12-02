window.__ModuleLoader__.load({
  id: '@local/terminal-play',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const LANGS = ['powershell', 'pwsh', 'sh', 'bash', 'cmd', 'console', 'text', 'shell', 'ps1', 'bat'];

    try { console.log('[terminal-play] factory evaluated'); } catch (e) {}

    return {
      inject: ['slots', 'sidebarRight', 'webTerminals'],
      apply(ctx) {
        try { console.log('[terminal-play] apply start'); } catch (e) {}

        function sendToTerminal(sessionId, text) {
          try {
            if (!sessionId) return 'no-session';
            let tab = null;
            try {
              const active = ctx.sidebarRight.active();
              if (active && active.kind === 'terminal') tab = active;
            } catch (e) { /* active() may be unavailable */ }
            if (tab === null) {
              const tabs = ctx.sidebarRight.tabsIn(sessionId).filter(t => t.kind === 'terminal');
              if (tabs.length === 0) return 'no-terminal';
              tab = tabs[tabs.length - 1];
            }
            let terminalId;
            try {
              const nav = ctx.sidebarRight.tabDomain.occurrence(sessionId, { id: tab.id }).navigation.getSnapshot();
              if (nav.params && 'terminalId' in nav.params) terminalId = nav.params.terminalId;
            } catch (e) { /* navigation not ready */ }
            const view = ctx.webTerminals.view(sessionId, tab.id, tab.contentId, terminalId);
            if (!view.state.getSnapshot().writable) return 'not-ready';
            view.write(text + '\r');
            return 'sent';
          } catch (e) {
            try { console.log('[terminal-play] send error', e); } catch (e2) {}
            return 'error';
          }
        }

        function FencePlay({ lang, code, children, sessionId }) {
          const isCmd = LANGS.indexOf(String(lang).toLowerCase()) !== -1;
          const [status, setStatus] = React.useState('');
          const run = () => {
            const r = sendToTerminal(sessionId, typeof code === 'string' ? code : '');
            setStatus(r === 'sent' ? '✓' : r === 'no-terminal' ? 'нет терминала' : r === 'not-ready' ? 'не готов' : r === 'no-session' ? 'нет сессии' : 'ошибка');
            setTimeout(() => setStatus(''), 1500);
          };
          if (!isCmd) return children;

          // Normal flow, no absolute positioning: the run bar sits under the block
          // and never depends on the owner's header (copy/wrap) geometry.
          return h('div', { style: { display: 'flex', flexDirection: 'column' } },
            children,
            h('div', { style: { display: 'flex', justifyContent: 'flex-end', paddingTop: 2 } },
              h('button', {
                type: 'button',
                onClick: run,
                title: 'Выполнить в терминале правой панели',
                style: {
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  height: 20, padding: '0 6px', border: 0, margin: 0,
                  borderRadius: 'var(--dsw-radius-sm, 4px)',
                  color: 'var(--dsw-alias-label-secondary)',
                  background: 'transparent', cursor: 'pointer',
                  fontSize: 11, lineHeight: 1, fontFamily: 'inherit',
                },
              },
                h('svg', {
                  viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
                  strokeWidth: 1.33, strokeLinejoin: 'round', strokeLinecap: 'round',
                  'aria-hidden': true, style: { width: 12, height: 12, display: 'block' },
                }, h('path', { d: 'M5.5 5.5L5.5 10.5Q5.5 12.5 7.21 11.47L11.29 9.03Q13 8 11.29 6.97L7.21 4.53Q5.5 3.5 5.5 5.5Z' })),
                h('span', null, status !== '' ? status : 'Запустить'),
              ),
            ),
          );
        }

        ctx.slots.inject('conversation.chat.markdown.fence', () => {
          try { console.log('[terminal-play] registering wildcard fence layer'); } catch (e) {}
          return ctx.slots.register({
            name: 'conversation.chat.markdown.fence',
            id: '@local/terminal-play',
            order: 100,
          }, FencePlay);
        });
        try { console.log('[terminal-play] apply done'); } catch (e) {}
      },
    };
  },
});

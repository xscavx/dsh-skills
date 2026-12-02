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
          return h('div', { style: { position: 'relative' } },
            children,
            h('button', {
              type: 'button',
              onClick: run,
              title: 'Выполнить в терминале правой панели',
              style: {
                position: 'absolute', top: 10, right: 74, zIndex: 10,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 24, height: 24, padding: 0, border: 0, margin: 0,
                borderRadius: 'var(--dsw-radius-sm, 4px)',
                color: 'var(--dsw-alias-label-secondary, inherit)',
                background: 'transparent', cursor: 'pointer',
                fontSize: 11, lineHeight: 1, fontFamily: 'inherit',
              },
            }, status !== '' ? status : h('svg', {
              viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
              strokeWidth: 1.33, strokeLinejoin: 'round', strokeLinecap: 'round', 'aria-hidden': true,
              style: { width: 16, height: 16, display: 'block' },
            }, h('path', { d: 'M5.5 5.5L5.5 10.5Q5.5 12.5 7.21 11.47L11.29 9.03Q13 8 11.29 6.97L7.21 4.53Q5.5 3.5 5.5 5.5Z' }))),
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

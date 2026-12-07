import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { apps } from './apps';
import { colors, fonts } from './theme';

const LAST_APP_KEY = 'pocket:lastApp';

function initialAppId(): string {
  const saved = localStorage.getItem(LAST_APP_KEY);
  return apps.some((a) => a.id === saved) ? (saved as string) : apps[0].id;
}

export default function App() {
  const [activeId, setActiveId] = useState(initialAppId);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(LAST_APP_KEY, activeId);
  }, [activeId]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const active = apps.find((a) => a.id === activeId) ?? apps[0];
  const ActiveComponent = active.Component;

  const openApp = (id: string) => {
    setActiveId(id);
    setDrawerOpen(false);
  };

  return (
    <div style={styles.page}>
      <style>{globalCss}</style>
      <div style={styles.shell}>
        <header style={styles.header}>
          <button
            style={styles.menuBtn}
            onClick={() => setDrawerOpen(true)}
            aria-label="Open apps menu"
            aria-expanded={drawerOpen}
          >
            <MenuIcon />
          </button>
          <h1 style={styles.title}>{active.name}</h1>
        </header>

        <main style={styles.content}>
          <ActiveComponent key={active.id} />
        </main>
      </div>

      {drawerOpen && (
        <div style={styles.scrim} onClick={() => setDrawerOpen(false)} aria-hidden="true" />
      )}
      <nav
        style={{ ...styles.drawer, transform: drawerOpen ? 'none' : 'translateX(-100%)' }}
        aria-label="Apps"
        aria-hidden={!drawerOpen}
        inert={!drawerOpen}
      >
        <div style={styles.drawerTitle}>Pocket</div>
        {apps.map((app) => {
          const isActive = app.id === active.id;
          return (
            <button
              key={app.id}
              onClick={() => openApp(app.id)}
              aria-current={isActive ? 'page' : undefined}
              style={{
                ...styles.drawerItem,
                background: isActive ? colors.selectedBg : 'transparent',
                fontWeight: isActive ? 600 : 500,
              }}
            >
              <span style={styles.drawerIcon} aria-hidden="true">
                {app.icon}
              </span>
              {app.name}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const globalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Inter:wght@400;500;600&display=swap');
  * { box-sizing: border-box; }
  button:focus-visible, input:focus-visible, textarea:focus-visible, a:focus-visible {
    outline: 2px solid ${colors.primary}; outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
`;

const styles: Record<string, CSSProperties> = {
  page: {
    height: '100dvh',
    background: `linear-gradient(180deg, ${colors.pageGradientTop} 0%, ${colors.pageGradientBottom} 240px)`,
    fontFamily: fonts.body,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    overflow: 'hidden',
  },
  shell: {
    width: '100%',
    maxWidth: 560,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
    padding: '16px 16px 0',
  },
  header: { flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 },
  menuBtn: {
    border: 'none',
    background: 'none',
    padding: 6,
    margin: '0 0 0 -6px',
    cursor: 'pointer',
    color: colors.ink,
    display: 'flex',
    borderRadius: 8,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 26,
    fontWeight: 700,
    color: colors.ink,
    margin: 0,
  },
  content: { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' },
  scrim: { position: 'fixed', inset: 0, background: colors.scrim, zIndex: 10 },
  drawer: {
    position: 'fixed',
    top: 0,
    bottom: 0,
    left: 0,
    width: 'min(78vw, 300px)',
    background: colors.cardBg,
    boxShadow: '2px 0 12px rgba(28,37,48,0.12)',
    padding: '22px 12px',
    zIndex: 11,
    transition: 'transform 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  drawerTitle: {
    fontFamily: fonts.heading,
    fontSize: 22,
    fontWeight: 700,
    color: colors.ink,
    padding: '0 12px 14px',
  },
  drawerItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    border: 'none',
    borderRadius: 10,
    padding: '11px 12px',
    fontSize: 15,
    fontFamily: fonts.body,
    color: colors.inkSoft,
    textAlign: 'left',
    cursor: 'pointer',
  },
  drawerIcon: { width: 22, textAlign: 'center', fontSize: 17 },
};

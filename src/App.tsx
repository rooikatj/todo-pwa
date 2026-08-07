import { useEffect, useRef, useState } from 'react';
import type { AppData, Item, SubKey } from './types';
import { loadState, saveState } from './storage';
import { migrate, getCurrentCycle, nextCycle, formatCycleRange, addDays } from './cycle';
import type { StoredHolidays } from './holidayStore';
import { loadStoredHolidays, refreshHolidaysIfStale, makeHolidayChecker } from './holidayStore';
import TaskSection from './TaskSection';
import CycleTab from './CycleTab';
import { colors, fonts } from './theme';

type TabKey = 'home' | 'weekday' | 'weekend';

function withMigration(data: AppData): AppData {
  return migrate(data, new Date());
}

function buildTabs(
  isHoliday: (date: Date) => boolean,
): { key: TabKey; label: string; accentColor: string }[] {
  const current = getCurrentCycle(new Date());
  const weekdayCycle = current.phase === 'weekday' ? current : nextCycle(current);
  const weekendCycle = current.phase === 'weekend' ? current : nextCycle(current);

  const mondayAfter = addDays(weekendCycle.anchor, 2);
  const weekendLabelEnd = isHoliday(mondayAfter) ? mondayAfter : undefined;

  const weekdayTab = {
    key: 'weekday' as const,
    label: formatCycleRange(weekdayCycle),
    accentColor: colors.weekday,
  };
  const weekendTab = {
    key: 'weekend' as const,
    label: formatCycleRange(weekendCycle, weekendLabelEnd),
    accentColor: colors.weekend,
  };
  const homeTab = { key: 'home' as const, label: 'Home', accentColor: colors.home };

  return current.phase === 'weekday'
    ? [weekdayTab, weekendTab, homeTab]
    : [weekendTab, weekdayTab, homeTab];
}

function defaultTab(): TabKey {
  return getCurrentCycle(new Date()).phase;
}

export default function App() {
  const [data, setData] = useState<AppData>(() => withMigration(loadState()));
  const [activeTab, setActiveTab] = useState<TabKey>(defaultTab);
  const [holidayStore, setHolidayStore] = useState<StoredHolidays | null>(
    () => loadStoredHolidays(),
  );
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    saveState(data);
  }, [data]);

  useEffect(() => {
    refreshHolidaysIfStale(new Date()).then((stored) => {
      setHolidayStore(stored);
    });
  }, []);

  useEffect(() => {
    const recheck = () => {
      const migrated = withMigration(dataRef.current);
      if (migrated !== dataRef.current) setData(migrated);
    };
    document.addEventListener('visibilitychange', recheck);
    window.addEventListener('focus', recheck);
    const interval = setInterval(recheck, 5 * 60 * 1000);
    return () => {
      document.removeEventListener('visibilitychange', recheck);
      window.removeEventListener('focus', recheck);
      clearInterval(interval);
    };
  }, []);

  const updateHome = (updater: (items: Item[]) => Item[]) =>
    setData((prev) => ({ ...prev, home: updater(prev.home) }));

  const updateCycle = (
    phase: 'weekday' | 'weekend',
    sub: SubKey,
    updater: (items: Item[]) => Item[],
  ) =>
    setData((prev) => ({
      ...prev,
      [phase]: { ...prev[phase], [sub]: updater(prev[phase][sub]) },
    }));

  const moveHomeItem = (id: string, direction: -1 | 1) => {
    updateHome((items) => {
      const index = items.findIndex((it) => it.id === id);
      const target = index + direction;
      if (index === -1 || target < 0 || target >= items.length) return items;
      const next = [...items];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const tabs = buildTabs(makeHolidayChecker(holidayStore));

  return (
    <div style={styles.page}>
      <style>{globalCss}</style>
      <div style={styles.shell}>
        <header style={styles.header}>
          <h1 style={styles.title}>To-Do</h1>
        </header>

        <nav style={styles.tabBar}>
          {tabs.map((tab) => {
            const isActive = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                aria-current={isActive}
                style={{
                  ...styles.tabBtn,
                  color: isActive ? colors.ink : colors.textMuted,
                  borderColor: isActive ? tab.accentColor : 'transparent',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <main style={styles.content}>
          {activeTab === 'home' ? (
            <TaskSection
              key="home"
              title="Home"
              accentColor={colors.home}
              items={data.home}
              onToggle={(id) =>
                updateHome((it) => it.map((x) => (x.id === id ? { ...x, done: !x.done } : x)))
              }
              onAdd={(text) =>
                updateHome((it) => [
                  ...it,
                  { id: crypto.randomUUID(), text, note: '', done: false },
                ])
              }
              onUpdateItem={(id, patch) =>
                updateHome((it) => it.map((x) => (x.id === id ? { ...x, ...patch } : x)))
              }
              onRemove={(id) => updateHome((it) => it.filter((x) => x.id !== id))}
              reorder={{
                onMoveUp: (id) => moveHomeItem(id, -1),
                onMoveDown: (id) => moveHomeItem(id, 1),
              }}
            />
          ) : (
            <CycleTab
              key={activeTab}
              phase={activeTab}
              items={data[activeTab]}
              onUpdateSub={(sub, updater) => updateCycle(activeTab, sub, updater)}
            />
          )}
        </main>
      </div>
    </div>
  );
}

const globalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Inter:wght@400;500&display=swap');
  * { box-sizing: border-box; }
  button:focus-visible, input:focus-visible, textarea:focus-visible {
    outline: 2px solid ${colors.primary}; outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
`;

const styles = {
  page: {
    height: '100dvh',
    background: `linear-gradient(180deg, ${colors.pageGradientTop} 0%, ${colors.pageGradientBottom} 240px)`,
    fontFamily: fonts.body,
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    overflow: 'hidden',
  },
  shell: {
    width: '100%',
    maxWidth: 560,
    height: '100%',
    display: 'flex',
    flexDirection: 'column' as const,
    minHeight: 0,
    padding: '20px 16px 0',
  },
  header: { flexShrink: 0, marginBottom: 12 },
  title: {
    fontFamily: fonts.heading,
    fontSize: 28,
    fontWeight: 700,
    color: colors.ink,
    margin: 0,
  },
  tabBar: {
    display: 'flex',
    gap: 4,
    flexShrink: 0,
    borderBottom: `1px solid ${colors.borderFaint}`,
  },
  tabBtn: {
    flex: 1,
    background: 'none',
    borderWidth: '0 0 3px 0',
    borderStyle: 'none none solid none',
    padding: '10px 4px',
    fontSize: 14,
    fontWeight: 600,
    fontFamily: fonts.body,
    cursor: 'pointer',
  },
  content: {
    flex: 1,
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column' as const,
    padding: '14px 0 0',
  },
};

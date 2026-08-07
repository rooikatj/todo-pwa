import type { CSSProperties } from 'react';
import type { CycleItems, CyclePhase, Item, SubKey } from './types';
import TaskSection from './TaskSection';
import { colors } from './theme';

const ALL_SECTIONS: Record<SubKey, { title: string; color: string }> = {
  work: { title: 'Work', color: colors.work },
  me:   { title: 'Me',   color: colors.me },
  home: { title: 'Home', color: colors.cycleHome },
};

const WEEKDAY_ORDER: SubKey[] = ['work', 'me', 'home'];
const WEEKEND_ORDER: SubKey[] = ['me', 'home', 'work'];

interface CycleTabProps {
  phase: CyclePhase;
  items: CycleItems;
  onUpdateSub: (sub: SubKey, updater: (items: Item[]) => Item[]) => void;
}

export default function CycleTab({ phase, items, onUpdateSub }: CycleTabProps) {
  const order = phase === 'weekday' ? WEEKDAY_ORDER : WEEKEND_ORDER;
  return (
    <div style={styles.wrapper}>
      {order.map((sub) => {
        const { title, color } = ALL_SECTIONS[sub];
        return (
        <TaskSection
          key={sub}
          title={title}
          accentColor={color}
          items={items[sub]}
          scrollable={false}
          onToggle={(id) =>
            onUpdateSub(sub, (it) => it.map((x) => (x.id === id ? { ...x, done: !x.done } : x)))
          }
          onAdd={(text) =>
            onUpdateSub(sub, (it) => [
              ...it,
              { id: crypto.randomUUID(), text, note: '', done: false },
            ])
          }
          onUpdateItem={(id, patch) =>
            onUpdateSub(sub, (it) => it.map((x) => (x.id === id ? { ...x, ...patch } : x)))
          }
          onRemove={(id) => onUpdateSub(sub, (it) => it.filter((x) => x.id !== id))}
        />
        );
      })}
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  wrapper: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    paddingBottom: 16,
  },
};

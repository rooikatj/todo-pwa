import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Category, Filter, TodoData, TodoItem } from './types';
import { loadFilter, loadTodos, saveFilter, saveTodos } from './storage';
import ItemRow from './ItemRow';
import { colors, fonts } from '../../theme';
import { todayStr } from '../../dates';

type Tab = 'todo' | 'done';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'work', label: 'Work' },
  { key: 'personal', label: 'Personal' },
];

// To do: soonest due first (so overdue sits on top), then undated in the
// order they were added. Done: most recently completed first.
function sortTodo(a: TodoItem, b: TodoItem): number {
  if (a.due && b.due) return a.due < b.due ? -1 : a.due > b.due ? 1 : a.createdAt - b.createdAt;
  if (a.due) return -1;
  if (b.due) return 1;
  return a.createdAt - b.createdAt;
}

function sortDone(a: TodoItem, b: TodoItem): number {
  return (b.completedAt ?? 0) - (a.completedAt ?? 0);
}

export default function TodoApp() {
  const [data, setData] = useState<TodoData>(loadTodos);
  const [filter, setFilter] = useState<Filter>(loadFilter);
  const [tab, setTab] = useState<Tab>('todo');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [newText, setNewText] = useState('');

  useEffect(() => saveTodos(data), [data]);
  useEffect(() => saveFilter(filter), [filter]);

  const today = todayStr();
  const matches = (it: TodoItem) => filter === 'all' || it.category === filter;
  const todoItems = data.items.filter((it) => !it.done && matches(it)).sort(sortTodo);
  const doneItems = data.items.filter((it) => it.done && matches(it)).sort(sortDone);
  const visible = tab === 'todo' ? todoItems : doneItems;

  const updateItems = (fn: (items: TodoItem[]) => TodoItem[]) =>
    setData((prev) => ({ ...prev, items: fn(prev.items) }));

  const patchItem = (id: string, patch: Partial<TodoItem>) =>
    updateItems((items) => items.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  const toggleDone = (id: string) => {
    updateItems((items) =>
      items.map((it) =>
        it.id === id
          ? { ...it, done: !it.done, completedAt: it.done ? null : Date.now() }
          : it,
      ),
    );
    setExpanded(null);
  };

  const removeItem = (id: string) => {
    updateItems((items) => items.filter((it) => it.id !== id));
    setExpanded(null);
  };

  const changeCategory = (id: string, category: Category) => {
    patchItem(id, { category });
    // An item switched out of the current filter would vanish while open.
    if (filter !== 'all' && filter !== category) setExpanded(null);
  };

  // New items default to Work, except under the Personal filter, where a
  // Work item would disappear the moment it was added.
  const newCategory: Category = filter === 'personal' ? 'personal' : 'work';

  const handleAdd = () => {
    const text = newText.trim();
    if (!text) return;
    const item: TodoItem = {
      id: crypto.randomUUID(),
      text,
      note: '',
      done: false,
      due: '',
      category: newCategory,
      createdAt: Date.now(),
      completedAt: null,
    };
    updateItems((items) => [...items, item]);
    setNewText('');
  };

  const switchTab = (t: Tab) => {
    setTab(t);
    setExpanded(null);
  };

  return (
    <div style={styles.wrap}>
      <nav style={styles.tabBar}>
        {(['todo', 'done'] as const).map((t) => {
          const isActive = t === tab;
          const count = t === 'todo' ? todoItems.length : doneItems.length;
          return (
            <button
              key={t}
              onClick={() => switchTab(t)}
              aria-current={isActive}
              style={{
                ...styles.tabBtn,
                color: isActive ? colors.ink : colors.textMuted,
                borderColor: isActive ? colors.primary : 'transparent',
              }}
            >
              {t === 'todo' ? 'To do' : 'Done'} ({count})
            </button>
          );
        })}
      </nav>

      <div style={styles.filterRow} role="group" aria-label="Filter by category">
        {FILTERS.map((f) => {
          const isActive = f.key === filter;
          const accent =
            f.key === 'work' ? colors.work : f.key === 'personal' ? colors.personal : colors.primary;
          return (
            <button
              key={f.key}
              onClick={() => {
                setFilter(f.key);
                setExpanded(null);
              }}
              aria-pressed={isActive}
              style={{
                ...styles.filterChip,
                background: isActive ? accent : '#fff',
                borderColor: isActive ? accent : colors.border,
                color: isActive ? '#fff' : colors.textMuted,
              }}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <section style={styles.card}>
        <ul style={styles.list}>
          {visible.map((it) => (
            <ItemRow
              key={it.id}
              item={it}
              overdue={tab === 'todo' && !!it.due && it.due < today}
              open={expanded === it.id}
              onToggleOpen={() => setExpanded(expanded === it.id ? null : it.id)}
              onToggleDone={() => toggleDone(it.id)}
              onPatch={(patch) => patchItem(it.id, patch)}
              onCategory={(c) => changeCategory(it.id, c)}
              onRemove={() => removeItem(it.id)}
            />
          ))}
          {visible.length === 0 && (
            <li style={styles.empty}>
              {tab === 'todo'
                ? filter === 'all'
                  ? 'Add your first item below.'
                  : `No open ${filter} items.`
                : 'Ticked items show up here.'}
            </li>
          )}
        </ul>

        {tab === 'todo' && (
          <div style={styles.addRow}>
            <input
              style={styles.addInput}
              placeholder={`Add a ${newCategory} item…`}
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              aria-label="New item"
            />
            <button style={styles.addBtn} onClick={handleAdd}>
              Add
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  wrap: { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' },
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
  filterRow: { display: 'flex', gap: 6, padding: '12px 0 10px', flexShrink: 0 },
  filterChip: {
    border: '1px solid',
    borderRadius: 99,
    padding: '5px 12px',
    fontSize: 13,
    fontWeight: 500,
    fontFamily: fonts.body,
    cursor: 'pointer',
  },
  card: {
    background: colors.cardBg,
    borderRadius: 14,
    padding: '6px 16px 14px',
    boxShadow: colors.cardShadow,
    flex: 1,
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
    marginBottom: 16,
  },
  list: { listStyle: 'none', margin: 0, padding: 0, flex: 1, overflowY: 'auto', minHeight: 0 },
  empty: { padding: '18px 0', color: colors.textFaint, fontSize: 14 },
  addRow: { display: 'flex', gap: 8, marginTop: 10, flexShrink: 0 },
  addInput: {
    flex: 1,
    border: `1px solid ${colors.border}`,
    borderRadius: 10,
    padding: '8px 12px',
    fontSize: 14,
    fontFamily: 'inherit',
    minWidth: 0,
  },
  addBtn: {
    border: 'none',
    background: colors.primary,
    color: '#fff',
    borderRadius: 10,
    padding: '8px 16px',
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
  },
};

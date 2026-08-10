import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { Item } from './types';
import { colors, fonts } from './theme';

interface Reorder {
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
}

interface TaskSectionProps {
  title: string;
  accentColor: string;
  items: Item[];
  onToggle: (id: string) => void;
  onAdd: (text: string) => void;
  onUpdateItem: (id: string, patch: Partial<Pick<Item, 'text' | 'note'>>) => void;
  onRemove: (id: string) => void;
  reorder?: Reorder;
  // false = natural height, no internal list scroll (used when stacked inside CycleTab)
  scrollable?: boolean;
}

export default function TaskSection({
  title,
  accentColor,
  items,
  onToggle,
  onAdd,
  onUpdateItem,
  onRemove,
  reorder,
  scrollable = true,
}: TaskSectionProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [newText, setNewText] = useState('');

  const doneCount = items.filter((i) => i.done).length;

  const handleAdd = () => {
    const text = newText.trim();
    if (!text) return;
    onAdd(text);
    setNewText('');
  };

  const cardStyle: CSSProperties = scrollable
    ? styles.card
    : { ...styles.card, height: 'auto', minHeight: 'unset', flexShrink: 0 };
  const listStyle: CSSProperties = scrollable
    ? styles.list
    : { ...styles.list, flex: 'none', overflowY: 'visible' };

  return (
    <section style={cardStyle}>
      <div style={styles.cardHead}>
        <span style={{ ...styles.dot, background: accentColor }} />
        <h2 style={styles.cardTitle}>{title}</h2>
        <span style={styles.cardCount}>
          {doneCount}/{items.length}
        </span>
      </div>

      <ul style={listStyle}>
        {items.map((it, index) => {
          const open = expanded === it.id;
          return (
            <li key={it.id} style={styles.itemWrap}>
              <div style={styles.itemRow}>
                {reorder && (
                  <div style={styles.moveCol}>
                    <button
                      style={styles.moveBtn}
                      onClick={() => reorder.onMoveUp(it.id)}
                      disabled={index === 0}
                      aria-label="Move up"
                    >
                      ▲
                    </button>
                    <button
                      style={styles.moveBtn}
                      onClick={() => reorder.onMoveDown(it.id)}
                      disabled={index === items.length - 1}
                      aria-label="Move down"
                    >
                      ▼
                    </button>
                  </div>
                )}
                <button
                  onClick={() => onToggle(it.id)}
                  aria-pressed={it.done}
                  style={{
                    ...styles.checkBtn,
                    borderColor: it.done ? accentColor : colors.border,
                    background: it.done ? accentColor : 'transparent',
                  }}
                >
                  {it.done && <span style={styles.checkMark}>✓</span>}
                </button>
                <button
                  style={styles.itemTextBtn}
                  onClick={() => setExpanded(open ? null : it.id)}
                >
                  <span
                    style={{
                      ...styles.itemText,
                      textDecoration: it.done ? 'line-through' : 'none',
                      color: it.done ? colors.textDone : colors.inkSoft,
                    }}
                  >
                    {it.text}
                  </span>
                  {it.note && !open && <span style={styles.noteHint}>📝</span>}
                </button>
              </div>

              {open && (
                <div style={styles.detail}>
                  <input
                    style={styles.detailInput}
                    value={it.text}
                    onChange={(e) => onUpdateItem(it.id, { text: e.target.value })}
                    aria-label="Edit item text"
                  />
                  <textarea
                    style={styles.noteArea}
                    placeholder="Add a note…"
                    value={it.note}
                    onChange={(e) => onUpdateItem(it.id, { note: e.target.value })}
                    rows={2}
                  />
                  <div style={styles.detailActions}>
                    <button style={styles.removeBtn} onClick={() => onRemove(it.id)}>
                      Remove item
                    </button>
                    <button style={styles.closeBtn} onClick={() => setExpanded(null)}>
                      Close
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div style={styles.addRow}>
        <input
          style={styles.addInput}
          placeholder="Add an item…"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <button style={styles.addBtn} onClick={handleAdd}>
          Add
        </button>
      </div>
    </section>
  );
}

const styles: Record<string, CSSProperties> = {
  card: {
    background: colors.cardBg,
    borderRadius: 14,
    padding: '16px 16px 14px',
    boxShadow: colors.cardShadow,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 0,
  },
  cardHead: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexShrink: 0 },
  dot: { width: 10, height: 10, borderRadius: 99, flexShrink: 0 },
  cardTitle: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: 600,
    color: colors.inkSoft,
    margin: 0,
    flex: 1,
  },
  cardCount: { fontSize: 12, color: colors.textFaint, fontWeight: 500 },
  list: { listStyle: 'none', margin: 0, padding: 0, flex: 1, overflowY: 'auto', minHeight: 0 },
  itemWrap: { borderBottom: `1px solid ${colors.borderFaint}` },
  itemRow: { display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0' },
  moveCol: { display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 },
  moveBtn: {
    border: `1px solid ${colors.border}`,
    background: '#fff',
    borderRadius: 5,
    width: 20,
    height: 16,
    fontSize: 9,
    lineHeight: 1,
    padding: 0,
    cursor: 'pointer',
    color: colors.textMuted,
  },
  checkBtn: {
    width: 24,
    height: 24,
    borderRadius: 8,
    border: '2px solid',
    cursor: 'pointer',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
  },
  checkMark: { color: '#fff', fontSize: 13, fontWeight: 700, lineHeight: 1 },
  itemTextBtn: {
    flex: 1,
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    textAlign: 'left',
  },
  itemText: { fontSize: 15, lineHeight: 1.35, fontFamily: fonts.body },
  noteHint: { fontSize: 12, flexShrink: 0 },
  detail: {
    background: colors.detailBg,
    borderRadius: 10,
    padding: 12,
    margin: '0 0 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  detailInput: {
    border: `1px solid ${colors.border}`,
    borderRadius: 8,
    padding: '8px 10px',
    fontSize: 14,
    fontFamily: 'inherit',
  },
  noteArea: {
    border: `1px solid ${colors.border}`,
    borderRadius: 8,
    padding: '8px 10px',
    fontSize: 14,
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  detailActions: { display: 'flex', justifyContent: 'space-between' },
  removeBtn: {
    border: 'none',
    background: colors.dangerBg,
    color: colors.dangerText,
    borderRadius: 8,
    padding: '6px 12px',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  },
  closeBtn: {
    border: `1px solid ${colors.border}`,
    background: '#fff',
    color: '#3A4554',
    borderRadius: 8,
    padding: '6px 12px',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  },
  addRow: { display: 'flex', gap: 8, marginTop: 10, flexShrink: 0 },
  addInput: {
    flex: 1,
    border: `1px solid ${colors.border}`,
    borderRadius: 10,
    padding: '8px 12px',
    fontSize: 14,
    fontFamily: 'inherit',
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

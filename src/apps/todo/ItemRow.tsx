import type { CSSProperties } from 'react';
import type { Category, TodoItem } from './types';
import { colors, fonts } from '../../theme';
import { formatShort } from '../../dates';

interface ItemRowProps {
  item: TodoItem;
  overdue: boolean;
  open: boolean;
  onToggleOpen: () => void;
  onToggleDone: () => void;
  onPatch: (patch: Partial<Pick<TodoItem, 'text' | 'note' | 'due'>>) => void;
  onCategory: (c: Category) => void;
  onRemove: () => void;
}

const LABEL: Record<Category, string> = { work: 'Work', personal: 'Personal' };

export default function ItemRow({
  item,
  overdue,
  open,
  onToggleOpen,
  onToggleDone,
  onPatch,
  onCategory,
  onRemove,
}: ItemRowProps) {
  const accent = colors[item.category];

  return (
    <li style={styles.itemWrap}>
      <div style={{ ...styles.itemRow, borderLeftColor: accent }}>
        <button
          onClick={onToggleDone}
          aria-pressed={item.done}
          aria-label={item.done ? 'Mark as not done' : 'Mark as done'}
          style={{
            ...styles.checkBtn,
            borderColor: item.done ? accent : colors.border,
            background: item.done ? accent : 'transparent',
          }}
        >
          {item.done && <span style={styles.checkMark}>✓</span>}
        </button>
        <button style={styles.itemTextBtn} onClick={onToggleOpen} aria-expanded={open}>
          <span
            style={{
              ...styles.itemText,
              textDecoration: item.done ? 'line-through' : 'none',
              color: item.done ? colors.textDone : colors.inkSoft,
            }}
          >
            {item.text}
          </span>
          <span style={styles.meta}>
            <span style={{ color: accent, fontWeight: 500 }}>{LABEL[item.category]}</span>
            {item.due && (
              <span style={overdue ? styles.overdue : undefined}>
                {overdue ? 'Overdue · ' : 'Due '}
                {formatShort(item.due)}
              </span>
            )}
            {item.note && <span>📝 note</span>}
          </span>
        </button>
      </div>

      {open && (
        <div style={styles.detail}>
          <input
            style={styles.input}
            value={item.text}
            onChange={(e) => onPatch({ text: e.target.value })}
            aria-label="Edit item text"
          />
          <textarea
            style={{ ...styles.input, resize: 'vertical' }}
            placeholder="Add a note…"
            value={item.note}
            onChange={(e) => onPatch({ note: e.target.value })}
            rows={2}
            aria-label="Note"
          />
          <label style={styles.fieldLabel} htmlFor={`due-${item.id}`}>
            Due date (optional)
          </label>
          <div style={styles.dueRow}>
            <input
              id={`due-${item.id}`}
              type="date"
              style={{ ...styles.input, flex: 1 }}
              value={item.due}
              onChange={(e) => onPatch({ due: e.target.value })}
            />
            {item.due && (
              <button style={styles.secondaryBtn} onClick={() => onPatch({ due: '' })}>
                Clear
              </button>
            )}
          </div>
          <div style={styles.segRow} role="group" aria-label="Category">
            {(['work', 'personal'] as const).map((c) => {
              const isActive = item.category === c;
              return (
                <button
                  key={c}
                  onClick={() => onCategory(c)}
                  aria-pressed={isActive}
                  style={{
                    ...styles.segBtn,
                    background: isActive ? colors[c] : '#fff',
                    borderColor: isActive ? colors[c] : colors.border,
                    color: isActive ? '#fff' : colors.textMuted,
                  }}
                >
                  {LABEL[c]}
                </button>
              );
            })}
          </div>
          <div style={styles.actions}>
            <button style={styles.removeBtn} onClick={onRemove}>
              Remove item
            </button>
            <button style={styles.secondaryBtn} onClick={onToggleOpen}>
              Close
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

const styles: Record<string, CSSProperties> = {
  itemWrap: { borderBottom: `1px solid ${colors.borderFaint}` },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '9px 0 9px 10px',
    borderLeft: '4px solid',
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
    minWidth: 0,
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    textAlign: 'left',
  },
  itemText: { fontSize: 15, lineHeight: 1.35, fontFamily: fonts.body, overflowWrap: 'anywhere' },
  meta: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 10,
    fontSize: 12,
    color: colors.textFaint,
    fontFamily: fonts.body,
  },
  overdue: { color: colors.dangerText, fontWeight: 600 },
  detail: {
    background: colors.detailBg,
    borderRadius: 10,
    padding: 12,
    margin: '0 0 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  input: {
    border: `1px solid ${colors.border}`,
    borderRadius: 8,
    padding: '8px 10px',
    fontSize: 14,
    fontFamily: 'inherit',
    background: '#fff',
    minWidth: 0,
  },
  fieldLabel: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  dueRow: { display: 'flex', gap: 8 },
  segRow: { display: 'flex', gap: 6 },
  segBtn: {
    flex: 1,
    border: '1px solid',
    borderRadius: 8,
    padding: '7px 0',
    fontSize: 13,
    fontWeight: 500,
    fontFamily: fonts.body,
    cursor: 'pointer',
  },
  actions: { display: 'flex', justifyContent: 'space-between' },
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
  secondaryBtn: {
    border: `1px solid ${colors.border}`,
    background: '#fff',
    color: '#3A4554',
    borderRadius: 8,
    padding: '6px 12px',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  },
};

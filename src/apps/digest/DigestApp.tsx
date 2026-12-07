import { useCallback, useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { DigestEdition, DigestFile, DigestTopic } from './types';
import { colors, fonts } from '../../theme';
import { formatDay, formatShort } from '../../dates';

// Public repo, so raw.githubusercontent.com serves this with CORS and no token.
// The service worker caches it (NetworkFirst) so the last edition opens offline.
export const DIGEST_URL =
  'https://raw.githubusercontent.com/rooikatj/todo-pwa/digest-data/digest.json';

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; editions: DigestEdition[] };

function isDigestFile(x: unknown): x is DigestFile {
  if (!x || typeof x !== 'object') return false;
  const d = x as Record<string, unknown>;
  return d.version === 1 && Array.isArray(d.editions);
}

function formatGenerated(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `Generated ${hh}:${mm}`;
}

export default function DigestApp() {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [selected, setSelected] = useState(0);

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const res = await fetch(DIGEST_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error(String(res.status));
      const json: unknown = await res.json();
      if (!isDigestFile(json)) throw new Error('bad shape');
      const editions = [...json.editions].sort((a, b) => (a.date < b.date ? 1 : -1));
      setState({ status: 'ready', editions });
      setSelected(0);
    } catch {
      setState({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (state.status === 'loading') {
    return <p style={styles.message}>Loading today's digest…</p>;
  }

  if (state.status === 'error' || state.editions.length === 0) {
    return (
      <div style={styles.message}>
        <p style={{ margin: '0 0 10px' }}>
          {state.status === 'error'
            ? "Couldn't load the digest. Check your connection and try again."
            : 'No editions yet. The first one arrives at 06:00.'}
        </p>
        <button style={styles.retryBtn} onClick={() => void load()}>
          Try again
        </button>
      </div>
    );
  }

  const edition = state.editions[Math.min(selected, state.editions.length - 1)];

  return (
    <div style={styles.wrap}>
      <div style={styles.dayRow} role="group" aria-label="Edition">
        {state.editions.map((ed, i) => {
          const isActive = i === selected;
          return (
            <button
              key={ed.date}
              onClick={() => setSelected(i)}
              aria-pressed={isActive}
              style={{
                ...styles.dayChip,
                background: isActive ? colors.primary : '#fff',
                borderColor: isActive ? colors.primary : colors.border,
                color: isActive ? '#fff' : colors.textMuted,
              }}
            >
              {formatDay(ed.date)}
            </button>
          );
        })}
      </div>
      <p style={styles.generated}>{formatGenerated(edition.generatedAt)}</p>

      <div style={styles.scroll}>
        {edition.topics.map((topic) => (
          <TopicCard key={topic.id} topic={topic} />
        ))}
      </div>
    </div>
  );
}

function TopicCard({ topic }: { topic: DigestTopic }) {
  return (
    <section style={styles.card}>
      <h2 style={styles.topicTitle}>{topic.title}</h2>
      {topic.items.length === 0 ? (
        <p style={styles.quiet}>
          No new developments
          {topic.quietSince ? ` since ${formatDay(topic.quietSince)}` : ''}.
        </p>
      ) : (
        <ul style={styles.list}>
          {topic.items.map((it) => (
            <li key={it.url + it.headline} style={styles.item}>
              <a href={it.url} target="_blank" rel="noopener noreferrer" style={styles.headline}>
                {it.headline} ↗
              </a>
              <p style={styles.takeaway}>{it.takeaway}</p>
              <p style={styles.source}>
                {it.source}
                {it.published ? ` · ${formatShort(it.published)}` : ''}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const styles: Record<string, CSSProperties> = {
  wrap: { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' },
  message: { color: colors.textMuted, fontSize: 14, padding: '24px 0' },
  retryBtn: {
    border: `1px solid ${colors.border}`,
    background: '#fff',
    borderRadius: 8,
    padding: '6px 12px',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  },
  dayRow: { display: 'flex', gap: 6, overflowX: 'auto', flexShrink: 0, paddingBottom: 4 },
  dayChip: {
    border: '1px solid',
    borderRadius: 99,
    padding: '5px 12px',
    fontSize: 13,
    fontWeight: 500,
    fontFamily: fonts.body,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
  },
  generated: { fontSize: 12, color: colors.textFaint, margin: '6px 0 10px', flexShrink: 0 },
  scroll: {
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    paddingBottom: 16,
  },
  card: {
    background: colors.cardBg,
    borderRadius: 14,
    padding: '14px 16px 6px',
    boxShadow: colors.cardShadow,
    flexShrink: 0,
  },
  topicTitle: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: 600,
    color: colors.inkSoft,
    margin: '0 0 4px',
  },
  quiet: { fontSize: 14, color: colors.textMuted, margin: '6px 0 10px' },
  list: { listStyle: 'none', margin: 0, padding: 0 },
  item: { padding: '9px 0', borderTop: `1px solid ${colors.borderFaint}` },
  headline: {
    fontSize: 15,
    fontWeight: 600,
    color: colors.ink,
    textDecoration: 'none',
    lineHeight: 1.35,
  },
  takeaway: { fontSize: 14, color: colors.textMuted, margin: '3px 0 0', lineHeight: 1.45 },
  source: { fontSize: 12, color: colors.textFaint, margin: '3px 0 0' },
};

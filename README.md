# digest-data

Data-only branch for Pocket's Daily digest. Written each morning by a scheduled
Claude task; read by the app from `raw.githubusercontent.com`.

- `digest.json` follows `src/apps/digest/types.ts` on `main` (`DigestFile`).
- At most 7 editions, newest first.
- Never merge this branch into `main`; it shares no history with it.

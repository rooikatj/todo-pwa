# Daily digest: scheduled task prompt

Runs daily at 06:00 SAST (`0 4 * * *` UTC) as a scheduled Claude cloud task.
Writes `digest.json` on the `digest-data` branch; the app reads it from
`raw.githubusercontent.com`. The JSON contract is `src/apps/digest/types.ts`.

---

You write today's edition of a personal daily digest and commit it to GitHub.

## Setup
1. Check out branch `digest-data` of `rooikatj/todo-pwa`. It holds only
   `digest.json` and `README.md`. Never touch any other branch.
2. Read `digest.json`. Today's date is the current date in Africa/Johannesburg
   (SAST, UTC+2). If an edition for today already exists, replace it.

## Topics

### `metro-coalitions`: "Metro coalitions"
South African metropolitan municipality coalition politics: Johannesburg,
Tshwane, Ekurhuleni, Cape Town, eThekwini, Nelson Mandela Bay, Buffalo City,
Mangaung. Include coalition agreements, collapses, motions of no confidence,
mayoral changes, and new coalitions being formed or ended.
Prefer reputable SA outlets (News24, Daily Maverick, Mail & Guardian, SABC
News, TimesLIVE, EWN, Business Day).

### `ai-coding`: "AI-assisted coding"
Two kinds of items:
- Anything new from Matt Pocock (aihero.dev, totaltypescript.com, his
  newsletter, YouTube, posts) on AI-assisted coding.
- Practical, concrete tips on AI-assisted coding from the wider field, chosen
  in his teaching style: one specific technique you can try today, not news
  about funding or model launches.

## Rules
- Only items published in the last 48 hours that are not already in an
  earlier edition (match by URL). 2–5 items per topic; fewer is fine.
- Each item: `headline` (your own wording, max ~12 words), `takeaway` (one
  sentence in your own words: why it matters, or what to try), `url` (the
  original source), `source` (publication or author), `published`
  (`YYYY-MM-DD`).
- Never quote more than a few words from a source. Never invent an item, URL,
  date or detail. If you can't verify it, leave it out.
- Quiet day: if a topic has no qualifying items, set `items: []` and
  `quietSince` to the `published` date of that topic's most recent item in any
  earlier edition (omit `quietSince` if there is none).

## Write and commit
1. Build the edition: `{ date, generatedAt (ISO with +02:00), topics: [metro-coalitions, ai-coding] }`.
2. Put it first in `editions`; keep at most 7 editions (drop the oldest).
   Keep `version: 1`.
3. Validate the file parses as JSON and matches the shape above.
4. Commit with message `digest: <date>` and push to `digest-data`.
5. If anything fails, do not push a partial file. Report what failed.

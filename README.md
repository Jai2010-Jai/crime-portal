# Digital Doomsday — Meta Forensics Bureau

Fictional progressive investigation portal for the Aditya Pokuri case.

## Run

```bash
npm install
npm run dev
```

Demo auth (no Firebase): set `VITE_USE_DEMO_AUTH=true` in `.env`. Team password: see `src/data/teams.ts`.

## Admin

Open `/admin` — password from `VITE_ADMIN_PASSWORD` (default `MFB-COMMAND`).

The admin console contains the **full answer key and investigation flow**, crisis triggers, evidence/CCTV unlocks, modular evidence ingest, and per-team controls.

Participant UI intentionally does **not** show answer examples in search placeholders.

## Architecture

| Path | Role |
| --- | --- |
| `src/data/investigation.ts` | Stages, search records, `ADMIN_ANSWER_KEY` |
| `src/lib/investigationEngine.ts` | Progression-aware search + decrypt + report scoring |
| `src/lib/investigationStore.ts` | Firestore or localStorage sync |
| `src/pages/Admin.tsx` | Command console + answer key |
| `src/pages/SearchTerminal.tsx` | Participant query desk (no spoilers) |

CCTV media can be added later; slots unlock from the final archive or Admin CCTV controls.

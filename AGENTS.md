# Project Guide

## Architecture

This is a Next.js 15 App Router PWA with a local-first game architecture. Pure business rules belong in `lib/game`; session orchestration belongs in `lib/store`; IndexedDB access belongs in `lib/db`; Netlify Postgres access belongs in `db` and server-only functions.

## Key Directories

- `app`: route, metadata, manifest, and global visual system
- `components/game`: gameplay-specific UI
- `components/ui`: reusable primitives
- `lib/game`: deterministic, framework-free business logic
- `lib/store`: Zustand game state and autosave
- `lib/db`: Dexie browser database
- `db`: Drizzle server database schema
- `netlify/functions`: optional online sync endpoints
- `tests`: Vitest unit tests and Playwright E2E tests
- `docs`: architecture and internal API documentation

## Conventions

Use strict TypeScript, semantic HTML, Indonesian user-facing copy, and accessible labels. Keep gameplay functional offline; network calls must be optional and failure-tolerant. Add pure rules to `lib/game` and cover them with unit tests. Never import server database modules into client components.

## Non-obvious Decisions

IndexedDB is the source of truth because installed PWAs must work fully offline. Netlify Database is an optional synchronization layer, not a runtime dependency for gameplay. The daily challenge uses a UTC date seed so every device receives the same board without contacting a server.
